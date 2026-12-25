import { useSensorStore } from '../../store/sensorStore';
import type { SensorError } from '../../types/sensor';
import { fieldMagnitude } from '../../utils/magneticCalculations';
import { DeviceMagnetometer } from './DeviceMagnetometer';
import type { MagnetometerSource, Sample } from './MagnetometerSource';
import { SampleRateMeter } from './SampleRateMeter';

const SAMPLE_INTERVAL_MS = 20;
/** Every sample is received, but digits that change faster than this can't be read. */
const DISPLAY_INTERVAL_MS = 100;
const STALL_TIMEOUT_MS = 1500;

/** Owns the magnetometer: starts and stops it, notices when it fails or goes quiet, and publishes readings. */
export class MagnetometerService {
  private source: MagnetometerSource = new DeviceMagnetometer();
  /** Changes whenever the sensor starts or stops, so late callbacks from an earlier run are ignored. */
  private run = 0;
  private watchdog?: ReturnType<typeof setInterval>;
  private lastArrivalAt = 0;
  private lastPublished = 0;
  private sampleCount = 0;
  private rate = new SampleRateMeter();

  start() {
    this.halt();
    const run = this.run;
    this.lastArrivalAt = performance.now();
    this.sampleCount = 0;
    this.rate = new SampleRateMeter();
    useSensorStore.setState({
      status: 'starting',
      error: null,
      reading: null,
      sampleRateHz: null,
      sampleCount: 0,
    });
    this.watchdog = setInterval(() => this.checkForStall(), STALL_TIMEOUT_MS / 3);
    this.source.start(SAMPLE_INTERVAL_MS, {
      onSample: (sample) => run === this.run && this.receive(sample),
      onError: (error) => run === this.run && this.fail(error),
    });
  }

  stop() {
    this.halt();
    useSensorStore.setState({ status: 'idle', error: null, reading: null, sampleRateHz: null });
  }

  /** For when the app leaves the foreground. */
  pause() {
    this.halt();
    useSensorStore.setState({ status: 'paused', error: null, reading: null, sampleRateHz: null });
  }

  /** Picks up after `pause`. Also retries a failed sensor, since the user may have just changed a setting. */
  resume() {
    if (useSensorStore.getState().status === 'paused') {
      this.start();
    }
  }

  /** Swaps the iPhone's sensor for invented readings, or back. Does nothing in production builds. */
  setSimulated(simulated: boolean) {
    // Metro drops this whole block from production bundles, and SimulatedMagnetometer with it.
    if (__DEV__) {
      const { SimulatedMagnetometer } =
        require('./SimulatedMagnetometer') as typeof import('./SimulatedMagnetometer');
      this.halt();
      this.source = simulated ? new SimulatedMagnetometer() : new DeviceMagnetometer();
      useSensorStore.setState({ source: simulated ? 'simulation' : 'device' });
      this.start();
    }
  }

  private halt() {
    this.run += 1;
    clearInterval(this.watchdog);
    this.source.stop();
  }

  private fail(error: SensorError) {
    this.halt();
    useSensorStore.setState({ status: 'failed', error, reading: null, sampleRateHz: null });
  }

  private receive({ x, y, z, timestamp }: Sample) {
    this.lastArrivalAt = performance.now();
    this.sampleCount += 1;
    this.rate.add(timestamp);

    const { status, source } = useSensorStore.getState();
    if (status === 'active' && timestamp - this.lastPublished < DISPLAY_INTERVAL_MS) {
      return;
    }
    this.lastPublished = timestamp;
    useSensorStore.setState({
      status: 'active',
      reading: { x, y, z, magnitude: fieldMagnitude({ x, y, z }), timestamp, source },
      sampleRateHz: this.rate.hz,
      sampleCount: this.sampleCount,
    });
  }

  /** A frozen number looks like a steady field, so a silent sensor clears the reading instead. */
  private checkForStall() {
    if (performance.now() - this.lastArrivalAt >= STALL_TIMEOUT_MS) {
      useSensorStore.setState({ status: 'stalled', reading: null, sampleRateHz: null });
    }
  }
}
