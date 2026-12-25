import { useSensorStore } from '../../../store/sensorStore';
import { MagnetometerService } from '../MagnetometerService';

const mockIsRunningInExpoGo = jest.fn<boolean, []>();
jest.mock('expo', () => ({ isRunningInExpoGo: () => mockIsRunningInExpoGo() }));

// What `requireOptionalNativeModule` returns when the running app doesn't contain the module.
jest.mock('../../../../modules/magnify-magnetometer', () => ({ __esModule: true, default: null }));

it.each([
  ['in Expo Go', true, 'expo-go'],
  ['in a build without the module', false, 'module-missing'],
])('explains a missing native module instead of crashing, %s', (_, inExpoGo, code) => {
  mockIsRunningInExpoGo.mockReturnValue(inExpoGo);
  const service = new MagnetometerService();
  service.start();
  expect(useSensorStore.getState()).toMatchObject({ status: 'failed', reading: null, error: { code } });
  service.stop();
});
