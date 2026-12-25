import { useSensorStore } from '../../../store/sensorStore';
import { MagnetometerService } from '../MagnetometerService';

// What `requireOptionalNativeModule` returns in Expo Go or an outdated development build.
jest.mock('../../../../modules/magnify-magnetometer', () => ({ __esModule: true, default: null }));

it('explains that the build lacks the native module instead of crashing', () => {
  const service = new MagnetometerService();
  service.start();
  expect(useSensorStore.getState()).toMatchObject({
    status: 'failed',
    reading: null,
    error: { code: 'module-missing' },
  });
  service.stop();
});
