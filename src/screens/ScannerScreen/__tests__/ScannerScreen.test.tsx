import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { magnetometer } from '../../../services/MagnetometerService';
import { useSensorStore } from '../../../store/sensorStore';
import { ScannerScreen } from '..';

const mockListeners: Record<string, Set<(payload: object) => void>> = {
  onReading: new Set(),
  onError: new Set(),
};
const mockStart = jest.fn(async () => {});
const mockStop = jest.fn(async () => {});

jest.mock('../../../../modules/magnify-magnetometer', () => ({
  __esModule: true,
  default: {
    addListener: (event: string, listener: (payload: object) => void) => {
      mockListeners[event]!.add(listener);
      return { remove: () => mockListeners[event]!.delete(listener) };
    },
    startAsync: () => mockStart(),
    stopAsync: () => mockStop(),
  },
}));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, bottom: 34, left: 0, right: 0 },
};

let setAppState: (state: AppStateStatus) => Promise<void>;

async function open() {
  const addEventListener = jest.spyOn(AppState, 'addEventListener');
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ScannerScreen />
    </SafeAreaProvider>
  );
  const listener = addEventListener.mock.calls.find(([event]) => event === 'change')![1];
  setAppState = (state) => act(async () => listener(state));
}

const emit = (event: string, payload: object) =>
  act(async () => mockListeners[event]!.forEach((listener) => listener(payload)));
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  mockStart.mockClear();
  mockStop.mockClear();
});

afterEach(async () => {
  await act(async () => {
    magnetometer.setSimulated(false);
    magnetometer.stop();
  });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('shows the total field and its components in µT', async () => {
  await open();
  await emit('onReading', { x: 17.2, y: -21.04, z: -39.4, timestamp: 1 });

  expect(screen.getByLabelText('Total magnetic field, 47.9 microtesla')).toBeOnTheScreen();
  expect(screen.getByLabelText('X axis, positive toward right edge: +17.2 microtesla')).toBeOnTheScreen();
  expect(screen.getByLabelText('Y axis, positive toward top edge: \u221221.0 microtesla')).toBeOnTheScreen();
  expect(screen.getByLabelText('Z axis, positive out of the screen: \u221239.4 microtesla')).toBeOnTheScreen();
  expect(screen.getByText('SENSOR ACTIVE')).toBeOnTheScreen();
  expect(screen.getByText('Core Motion')).toBeOnTheScreen();
  expect(screen.queryByText(/simulat/i)).toHaveTextContent('DEV: SIMULATE A FIELD');
});

it('labels simulated values everywhere they could pass for measurements', async () => {
  await open();
  await fireEvent.press(screen.getByText('DEV: SIMULATE A FIELD'));
  await wait(300);

  expect(useSensorStore.getState().reading).toMatchObject({ source: 'simulation' });
  expect(screen.getByText('SIMULATION: THESE ARE NOT MEASUREMENTS')).toBeOnTheScreen();
  expect(screen.getByText('SIMULATED')).toBeOnTheScreen();
  expect(screen.getByText('Simulated')).toBeOnTheScreen();
  expect(screen.getByText(/^Invented values/)).toBeOnTheScreen();
  expect(screen.queryByText('SENSOR ACTIVE')).toBeNull();
  expect(screen.queryByText(/Earth/)).toBeNull();
});

it('replaces the numbers with an explanation when the sensor fails, and can retry', async () => {
  await open();
  await emit('onReading', { x: 1, y: 2, z: 3, timestamp: 1 });
  await emit('onError', { code: 'ERR_CORE_MOTION', message: 'It broke' });
  expect(screen.getByText('It broke')).toBeOnTheScreen();
  expect(screen.queryByLabelText(/Total magnetic field/)).toBeNull();

  mockStart.mockClear();
  await fireEvent.press(screen.getByText('TRY AGAIN'));
  expect(mockStart).toHaveBeenCalledTimes(1);
  await emit('onReading', { x: 1, y: 2, z: 3, timestamp: 2 });
  expect(screen.getByLabelText('Total magnetic field, 3.7 microtesla')).toBeOnTheScreen();
});

it('measures only while the app is in the foreground', async () => {
  await open();
  await emit('onReading', { x: 1, y: 2, z: 3, timestamp: 1 });
  mockStart.mockClear();
  mockStop.mockClear();

  await setAppState('inactive');
  expect(mockStop).not.toHaveBeenCalled();
  await setAppState('background');
  expect(mockStop).toHaveBeenCalledTimes(1);
  expect(mockStart).not.toHaveBeenCalled();
  await setAppState('active');
  expect(mockStart).toHaveBeenCalledTimes(1);
});

it('switches the sensor off when the screen closes', async () => {
  await open();
  mockStop.mockClear();
  await screen.unmount();
  expect(mockStop).toHaveBeenCalled();
  expect(useSensorStore.getState()).toMatchObject({ status: 'idle', reading: null });
});
