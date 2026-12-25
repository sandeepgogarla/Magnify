import { useSensorStore } from '../../../store/sensorStore';
import { MagnetometerService } from '../MagnetometerService';

// Stands in for the Swift module: same methods, same events, driven by the test.
const mockListeners: Record<string, Set<(payload: object) => void>> = {
  onReading: new Set(),
  onError: new Set(),
};
const mockStart = jest.fn<Promise<void>, [number]>();
const mockStop = jest.fn<Promise<void>, []>();

jest.mock('../../../../modules/magnify-magnetometer', () => ({
  __esModule: true,
  default: {
    addListener: (event: string, listener: (payload: object) => void) => {
      mockListeners[event]!.add(listener);
      return { remove: () => mockListeners[event]!.delete(listener) };
    },
    startAsync: (intervalMs: number) => mockStart(intervalMs),
    stopAsync: () => mockStop(),
  },
}));

const state = () => useSensorStore.getState();
const initialState = useSensorStore.getInitialState();

/** Bypasses `remove()` on purpose: a real event can already be in flight when the listener is removed. */
function emit(event: string, payload: object, to = [...mockListeners[event]!]) {
  to.forEach((listener) => listener(payload));
}

/** Delivers samples the way the phone does: evenly spaced on the sensor's clock, which counts seconds. */
function deliver(count: number, { from = 1000, x = 2, y = 3, z = 6 } = {}) {
  for (let i = 0; i < count; i++) {
    emit('onReading', { x, y, z, timestamp: from + i * 0.02 });
    jest.advanceTimersByTime(20);
  }
}

let service: MagnetometerService;

beforeEach(() => {
  jest.useFakeTimers();
  Object.values(mockListeners).forEach((set) => set.clear());
  mockStart.mockReset().mockResolvedValue();
  mockStop.mockReset().mockResolvedValue();
  useSensorStore.setState(initialState, true);
  service = new MagnetometerService();
});

afterEach(() => {
  service.stop();
  jest.useRealTimers();
});

describe('reading the sensor', () => {
  it('shows nothing until the first real sample arrives', () => {
    service.start();
    expect(mockStart).toHaveBeenCalledWith(20);
    expect(state()).toMatchObject({ status: 'starting', reading: null });

    deliver(1);
    expect(state()).toMatchObject({
      status: 'active',
      reading: { x: 2, y: 3, z: 6, magnitude: 7, source: 'device' },
    });
  });

  it('receives every sample but refreshes the display at most ten times a second', () => {
    const refreshes = jest.fn();
    service.start();
    const unsubscribe = useSensorStore.subscribe(refreshes);
    deliver(101); // two seconds at 50 Hz
    unsubscribe();

    expect(state().sampleCount).toBe(101);
    expect(refreshes.mock.calls.length).toBeGreaterThanOrEqual(17);
    expect(refreshes.mock.calls.length).toBeLessThanOrEqual(21);
  });

  it('measures the rate from sensor timestamps, not from when callbacks happen to run', () => {
    const burst = (from: number, hz: number) => {
      for (let i = 1; i <= 2 * hz; i++) {
        emit('onReading', { x: 1, y: 1, z: 1, timestamp: from + i / hz });
      }
    };
    service.start();
    expect(state().sampleRateHz).toBeNull();
    burst(500, 40);
    expect(state().sampleRateHz).toBeCloseTo(40, 5);
    burst(502, 20);
    expect(state().sampleRateHz).toBeCloseTo(20, 5);
  });
});

describe('when the sensor lets us down', () => {
  it.each([
    ['ERR_MAGNETOMETER_UNAVAILABLE', 'unavailable'],
    ['ERR_MOTION_NOT_AUTHORIZED', 'not-authorized'],
    ['ERR_SOMETHING_ELSE', 'unknown'],
  ])('reports a failed start (%s) as %s', async (code, expected) => {
    mockStart.mockRejectedValue(Object.assign(new Error('native message'), { code }));
    service.start();
    await Promise.resolve();
    expect(state()).toMatchObject({
      status: 'failed',
      reading: null,
      error: { code: expected, message: 'native message' },
    });
  });

  it('stops and clears the reading when an error interrupts a scan', () => {
    service.start();
    deliver(10);
    const inFlight = [...mockListeners.onReading!];
    mockStop.mockClear();

    emit('onError', { code: 'ERR_CORE_MOTION', message: 'boom' });
    expect(mockStop).toHaveBeenCalledTimes(1);
    expect(state()).toMatchObject({ status: 'failed', reading: null, error: { message: 'boom' } });

    emit('onReading', { x: 9, y: 9, z: 9, timestamp: 2000 }, inFlight);
    expect(state()).toMatchObject({ status: 'failed', reading: null });
  });

  it('clears a stale reading when samples stop, and recovers when they return', () => {
    service.start();
    deliver(5);
    jest.advanceTimersByTime(1000);
    expect(state().status).toBe('active');
    jest.advanceTimersByTime(1000);
    expect(state()).toMatchObject({ status: 'stalled', reading: null });

    deliver(1, { from: 1010 });
    expect(state()).toMatchObject({ status: 'active', reading: { magnitude: 7 } });
  });

  it('notices a sensor that starts but never delivers', () => {
    service.start();
    jest.advanceTimersByTime(2000);
    expect(state()).toMatchObject({ status: 'stalled', reading: null });
  });
});

describe('leaving and returning to the app', () => {
  it('switches the sensor off in the background and on again afterwards', () => {
    service.start();
    deliver(5);
    const inFlight = [...mockListeners.onReading!];
    mockStop.mockClear();
    mockStart.mockClear();

    service.pause();
    expect(mockStop).toHaveBeenCalledTimes(1);
    expect(state()).toMatchObject({ status: 'paused', reading: null });
    emit('onReading', { x: 9, y: 9, z: 9, timestamp: 1001 }, inFlight);
    jest.advanceTimersByTime(60_000);
    expect(state()).toMatchObject({ status: 'paused', reading: null });

    service.resume();
    expect(mockStart).toHaveBeenCalledTimes(1);
    expect(state().status).toBe('starting');
  });

  it('does not restart a sensor that was never paused', () => {
    service.start();
    deliver(1);
    mockStart.mockClear();
    service.resume();
    expect(mockStart).not.toHaveBeenCalled();
  });

  it('tries again after a failure, in case access was just granted in Settings', async () => {
    mockStart.mockRejectedValueOnce(Object.assign(new Error(), { code: 'ERR_MOTION_NOT_AUTHORIZED' }));
    service.start();
    await Promise.resolve();
    expect(state().status).toBe('failed');

    service.pause();
    service.resume();
    deliver(1);
    expect(state()).toMatchObject({ status: 'active', error: null });
  });

  it('ignores a failure that belongs to an earlier run', async () => {
    let rejectFirst!: (error: Error) => void;
    mockStart.mockReturnValueOnce(new Promise((_, reject) => (rejectFirst = reject)));
    service.start();
    service.pause();
    service.resume();
    deliver(1);

    rejectFirst(new Error('late'));
    await Promise.resolve();
    await Promise.resolve();
    expect(state()).toMatchObject({ status: 'active', error: null });
  });
});

describe('simulated readings', () => {
  it('are tagged as simulated, and never mix with the real sensor', () => {
    service.start();
    deliver(1);
    const inFlight = [...mockListeners.onReading!];

    service.setSimulated(true);
    expect(state()).toMatchObject({ source: 'simulation', status: 'starting', reading: null });
    emit('onReading', { x: 9, y: 9, z: 9, timestamp: 2000 }, inFlight);
    expect(state().reading).toBeNull();
    jest.advanceTimersByTime(500);
    expect(state()).toMatchObject({ status: 'active', reading: { source: 'simulation' } });

    service.setSimulated(false);
    jest.advanceTimersByTime(500);
    expect(state()).toMatchObject({ source: 'device', status: 'starting', reading: null });
    deliver(1, { from: 3000 });
    expect(state().reading).toMatchObject({ magnitude: 7, source: 'device' });
  });

  it('cannot be switched on in production', () => {
    const globals = globalThis as { __DEV__?: boolean };
    globals.__DEV__ = false;
    try {
      service.start();
      service.setSimulated(true);
      jest.advanceTimersByTime(500);
      expect(state()).toMatchObject({ source: 'device', status: 'starting', reading: null });
    } finally {
      globals.__DEV__ = true;
    }
  });
});
