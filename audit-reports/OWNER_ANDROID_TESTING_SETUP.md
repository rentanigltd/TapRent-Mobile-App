# OWNER-LED ANDROID TESTING SETUP & APK GUIDELINES

**Document Version:** 1.0  
**Target Audience:** Project Owner (Physical Android Device Testing & Acceptance)  
**Target Application:** RENTA Mobile (`com.renta.mobileapp`)  
**Repository Branch:** `devs`  
**Expo SDK:** 52 (React Native 0.76, React 19)

---

## 1. Executive Summary & Policy Adherence

In accordance with the **Permanent QA Responsibility Policy**:
- **Project Owner Responsibility:** Personally install, test, and accept all features on physical Android hardware.
- **Antigravity Responsibility:** Prepare reproducible build configs, verify staging environments, provide diagnostic tooling instructions, and investigate defects reported by the project owner.
- **Strict Safeguard:** Antigravity will never initiate a paid cloud EAS build, publish a public release, or mark physical-device tests as passed without explicit project owner authorization.

---

## 2. Android APK Build Readiness & Configuration

### Current Build Status
An installable standalone Android `.apk` (for direct sideloading, not an `.aab` for Google Play Store) can be generated immediately via Expo Application Services (EAS) or local Expo CLI.

### Required EAS Configuration (`eas.json`)
To ensure EAS Build outputs a standalone `.apk` rather than an `.aab` bundle, the `preview` profile must include `"android": { "buildType": "apk" }`.

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      },
      "env": {
        "EXPO_PUBLIC_BASE_URL": "https://api.renta.com.ng/api/v1"
      }
    },
    "production": {
      "autoIncrement": true
    }
  }
}
```

### Staging vs. Production Environment Safeguards
1. **API Endpoint:** The APK must strictly point to the staging/test backend environment (`EXPO_PUBLIC_BASE_URL`).
   - Active Staging API: `https://api.renta.com.ng/api/v1`
   - *Verification check:* Ensure the build does NOT connect to production servers or write test records to live production databases.
2. **Payment Gateway Credentials:**
   - Must strictly use Paystack **Test Mode Public Key** (`pk_test_...`).
   - **Never** inject production live secret keys (`sk_live_...`) or live public keys into client builds.
3. **Build Profile:** Always build using `--profile preview`. Never use `--profile production` for QA testing.

---

## 3. How to Obtain the APK

When authorized by the project owner, the build command is:
```bash
eas build --platform android --profile preview
```
*(Note: Cloud builds may consume EAS build credits. For a local machine build without cloud credits, `eas build --platform android --profile preview --local` can be used on a Mac with Android SDK configured).*

Once complete, EAS provides:
1. An Expo dashboard link (e.g., `https://expo.dev/accounts/rentas-nig-ltd/projects/renta-mobile-app/builds/<build-id>`).
2. A direct `.apk` download URL (exp-artifacts).
3. A QR code for instant mobile browser scanning.

---

## 4. How to Install the APK on an Android Phone

### Method A: Direct Phone Download (Recommended for Owner)
1. Open the EAS download URL or scan the build QR code on your Android device's mobile browser (Chrome/Firefox).
2. Download the `renta-mobile-app-preview.apk` file.
3. When prompted: *"File might be harmful. Do you want to download anyway?"*, tap **Download anyway**.
4. Tap **Open** or find the file in the **Files** / **Downloads** app.
5. If Android prompts *"For your security, your phone is not allowed to install unknown apps from this source"*:
   - Tap **Settings**.
   - Toggle on **Allow from this source**.
   - Tap the back arrow.
6. Tap **Install**. Once installation completes, tap **Open**.

### Method B: USB Sideload via Mac Terminal (Developer/ADB Method)
1. Connect the Android phone to the Mac with a USB cable.
2. On the phone, ensure **USB Debugging** is enabled in *Settings > Developer options*.
3. In terminal, verify device connection:
   ```bash
   adb devices
   ```
4. Install directly:
   ```bash
   adb install -r /path/to/downloaded-renta.apk
   ```

---

## 5. How to Update or Uninstall Test Builds

### Updating an Existing Build
- You can install a new `.apk` over the old one without uninstalling. Android will retain existing local session data and upgrade the app binary.

### Clean Reset / Reinstallation (Recommended between major test cycles)
To test first-launch onboarding, clean SecureStore, and empty SQLite/AsyncStorage caches:
1. **On Device:** Long press the **RENTA** app icon > Tap **App info** (circle with `i`) > Tap **Uninstall**.
2. **Via ADB:**
   ```bash
   adb uninstall com.renta.mobileapp
   ```
3. Reinstall the fresh `.apk`.

---

## 6. How to Identify APK Version and Build Number

1. **In-App Verification:**
   - Navigate to the **Profile** or **Settings** screen.
   - The footer displays the app version (e.g., `Version 1.0.0 (Build 1)`).
2. **In Android System Settings:**
   - Go to *Settings > Apps > See all apps > RENTA*.
   - Scroll to the bottom to view the installed version string.
3. **Via ADB Command:**
   ```bash
   adb shell dumpsys package com.renta.mobileapp | grep versionName
   ```

---

## 7. How to Retrieve Diagnostic Logs if an Error or Crash Occurs

If a crash, unexpected error alert, or freeze occurs during manual testing, the project owner can capture diagnostic logs using their Mac:

### Quick Log Capture
1. Connect the phone to Mac via USB (with USB debugging enabled).
2. Run the following command in terminal to capture React Native and RENTA logs in real time:
   ```bash
   adb logcat *:E | grep -iE "ReactNative|renta|EXPO|AndroidRuntime"
   ```
3. To save the logs directly to a text file to attach to a bug report:
   ```bash
   adb logcat -d > crash_report.log
   ```

### Capturing Android System Bug Report
- On the phone: *Settings > Developer options > Take bug report > Interactive report*.

---

## 8. Device Compatibility & Hardware Feature Matrix

### Supported Specifications
- **Operating System:** Android 9.0 (API Level 28) through Android 14/15 (API Level 34/35).
- **RAM:** Minimum 3GB, 4GB+ recommended.
- **Architecture:** `arm64-v8a`, `armeabi-v7a`.

### Hardware Features & Known Testing Limitations

| Hardware / OS Feature | In-App Usage | Testing Considerations on Physical Device |
| :--- | :--- | :--- |
| **Push Notifications** | Chat alerts, inspection status, job notifications | Requires Google Play Services on device. Must tap "Allow Notifications" on initial prompt. |
| **Camera & Gallery** | KYC document scan, property photos, profile picture | Requires runtime camera & storage permissions. Test both camera capture and gallery selection. |
| **Location Services (GPS)** | Property search radius, artisan proximity | Requires "While using the app" permission. Test with GPS toggled ON and OFF. |
| **In-App Webview (Paystack)** | Subscription checkout, inspection payment | Requires active cellular/WiFi connectivity. Verify Paystack test card modal completes without blank screen. |
| **Deep Links** | Invitation acceptance (`rentamobileapp://...`) | Test clicking invitation links in email/SMS on the device to verify app opens. |
| **App Termination & Sleep** | Session persistence, token security | Force close the app via task switcher, wait 2 minutes, and reopen to verify session stays logged in. |
