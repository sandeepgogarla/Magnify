Pod::Spec.new do |s|
  s.name           = 'MagnifyMagnetometer'
  s.version        = '1.0.0'
  s.summary        = 'Raw iPhone magnetometer readings for MAGNIFY'
  s.description    = 'Streams CMMotionManager magnetometer data to React Native in microtesla.'
  s.author         = ''
  s.homepage       = 'https://github.com/sandeepgogarla/Magnify'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'CoreMotion'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = '**/*.swift'
end
