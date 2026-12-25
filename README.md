# MAGNIFY

An iPhone app that shows what the phone's magnetometer is measuring, live: the total magnetic field and its X, Y and Z components in microtesla (µT), read through Apple's Core Motion.

It is being built in five phases:

1. **Live sensor readings** (built, not yet checked on a real iPhone)
2. Animated field visualization
3. Baseline calibration and filtering
4. Recording samples
5. History and comparison

## Run it on an iPhone

You need an iPhone with iOS 16.4 or later and Node.js 22.13+, 24.3+ or 26+ (check with `node --version`). The app has to be installed as its own development build: Expo Go can't load its Swift module, and the iOS Simulator has no magnetometer.

The bundle identifier is `com.sandeepgogarla.magnify`. If you want a different one, change it in `app.json` before the first build.

### With a Mac

Install Xcode 26.4 or newer, or Xcode 27 if the phone runs iOS 27. Connect the phone and run:

```bash
npm install
```

```bash
npx expo run:ios --device
```

This installs an app called MAGNIFY on the phone. Open that one, not Expo Go. From then on `npm start` is enough, until a change to native code needs a new build.

The first time, there is some setup:

- **Signing:** if the command says no code signing certificates are available, open `ios/MAGNIFY.xcworkspace` in Xcode, choose your team under Signing & Capabilities, and run it again. A free Apple ID works, but the app stops opening after 7 days until you run the command again.
- **On the phone:** turn on Developer Mode (Settings → Privacy & Security). With a free Apple ID, also trust yourself as the developer (Settings → General → VPN & Device Management).

### Without a Mac

Expo's build service can compile the app. This needs an Expo account and a paid Apple Developer Program membership. The build command walks you through signing in and registering the phone:

```bash
npm install
```

```bash
npx eas-cli@latest build --profile development --platform ios
```

Open the link it gives you on the phone to install the app. Then start the development server and scan its QR code:

```bash
npm start
```

## Check that the readings are real

Phase 2 starts once these hold on a real iPhone. Take off any MagSafe case or wallet first, because they contain magnets.

| Do this | You should see |
| --- | --- |
| Open the app | SENSOR ACTIVE, source Core Motion, a rate near 50 Hz, and a sample count that keeps climbing |
| Leave the phone still on a table | The last digits keep flickering, which is sensor noise |
| Turn the phone half a turn, flat on the table | X and Y change clearly |
| Slowly bring a fridge magnet or steel tool close, then take it away | The total jumps, then returns to about where it was |
| Go to the Home Screen and come back | Readings resume, and the sample count starts again from zero |

The total may be far from the 25–65 µT of Earth's field. That is expected: Core Motion's raw values include the iPhone's own magnetism.

## Simulation mode

Development builds have a DEV: SIMULATE A FIELD button, for working on the app where there is no sensor. Simulated values are shown in amber under a banner that says they are not measurements. Production builds don't contain the simulator code at all.

## Where things are

| Path | What it does |
| --- | --- |
| `modules/magnify-magnetometer` | The Swift module. Passes raw Core Motion samples and errors to JavaScript, and nothing else |
| `src/services/MagnetometerService` | Starts and stops the sensor, notices when it fails or goes quiet, and works out the total field and sample rate |
| `src/store/sensorStore.ts` | The current reading and sensor status |
| `src/hooks/useMagnetometer.ts` | Runs the sensor while a screen is open and the app is in the foreground |
| `src/screens`, `src/components` | The interface |

Skia, SQLite and Haptics are installed but not used yet. They contain native code, so including them now means the build on your phone should keep working through all five phases.

## Tests

```bash
npm run typecheck
```

```bash
npm test
```

Every push also runs the iOS build workflow on GitHub. It compiles the app on a Mac, opens it in the Simulator, and saves a screenshot.
