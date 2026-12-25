import CoreMotion
import ExpoModulesCore

/// Streams the iPhone's raw magnetometer (`CMMotionManager.magnetometerData`) to JavaScript.
///
/// The module only reports what Core Motion delivers: the field along the phone's own axes in
/// microtesla, the sensor's timestamp, and errors. When to run, how to recover and how to interpret
/// the numbers is decided in `src/services/MagnetometerService`.
public final class MagnifyMagnetometerModule: Module {
  // Core Motion wants a single manager per app. Lazy, so nothing touches the hardware until a scan starts.
  private lazy var motionManager = CMMotionManager()

  // Samples are handled off the main thread so a busy UI can't delay them, and one at a time so they stay in order.
  private lazy var sampleQueue: OperationQueue = {
    let queue = OperationQueue()
    queue.name = "magnify.magnetometer.samples"
    queue.qualityOfService = .userInitiated
    queue.maxConcurrentOperationCount = 1
    return queue
  }()

  public func definition() -> ModuleDefinition {
    Name("MagnifyMagnetometer")

    Events("onReading", "onError")

    AsyncFunction("startAsync") { [self] (intervalMs: Double) in
      guard motionManager.isMagnetometerAvailable else {
        throw MagnetometerUnavailableException()
      }
      // Core Motion takes seconds, and caps the rate at what the hardware supports.
      motionManager.magnetometerUpdateInterval = intervalMs / 1000
      motionManager.startMagnetometerUpdates(to: sampleQueue) { [weak self] data, error in
        if let error {
          self?.report(error as NSError)
        } else if let data {
          self?.report(data)
        }
      }
    }

    AsyncFunction("stopAsync") {
      motionManager.stopMagnetometerUpdates()
    }

    OnDestroy {
      motionManager.stopMagnetometerUpdates()
    }
  }

  private func report(_ data: CMMagnetometerData) {
    sendEvent("onReading", [
      "x": data.magneticField.x,
      "y": data.magneticField.y,
      "z": data.magneticField.z,
      "timestamp": data.timestamp
    ])
  }

  private func report(_ error: NSError) {
    let isDenied = error.domain == CMErrorDomain && [
      Int(CMErrorNotAuthorized.rawValue),
      Int(CMErrorMotionActivityNotAuthorized.rawValue)
    ].contains(error.code)

    sendEvent("onError", [
      "code": isDenied ? "ERR_MOTION_NOT_AUTHORIZED" : "ERR_CORE_MOTION",
      "message": error.localizedDescription
    ])
  }
}

/// Reaches JavaScript as a rejected promise with the code `ERR_MAGNETOMETER_UNAVAILABLE`.
internal final class MagnetometerUnavailableException: Exception, @unchecked Sendable {
  override var reason: String {
    "This device has no magnetometer"
  }
}
