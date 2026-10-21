# OWNER-LED MAC ANDROID EMULATOR TESTING SETUP

**Document Version:** 1.0  
**Target Environment:** macOS (Apple Silicon M-Series / Intel)  
**Target Application:** RENTA Mobile (`com.renta.mobileapp`)  
**Development Tooling:** Android Studio, Android Virtual Device (AVD), Expo CLI

---

## 1. Overview & Objectives

While physical Android hardware is mandatory for final acceptance testing, an **Android Virtual Device (AVD) emulator on macOS** provides the project owner with a rapid, reproducible environment for:
- Fast iterative smoke testing without draining phone battery.
- Inspecting UI layouts across different screen densities (e.g., Pixel 7 vs. tablet).
- Capturing clear screen recordings and screenshots directly on macOS.
- Reviewing console output and developer logs side-by-side with code.

---

## 2. Environment Status & Verification Checklist

To run the Android emulator on Mac, the following components are required. The project owner can verify their local environment using terminal commands:

| Tool | Purpose | Check Command | Status / Standard Location |
| :--- | :--- | :--- | :--- |
| **Node.js** | JavaScript Runtime | `node -v` | Detected (`v20.x+` recommended) |
| **Package Manager** | Dependency manager | `npm -v` / `bun -v` | Installed |
| **Expo CLI** | Development server & tooling | `npx expo -v` | Configured with Expo SDK 52 |
| **ADB (Android Debug Bridge)** | Device communication | `adb version` | Detected (`/opt/homebrew/bin/adb`) |
| **Android Studio** | IDE & SDK Manager | Open Applications | `/Applications/Android Studio.app` |
| **Android SDK & Platform Tools** | Android emulator engine | Check SDK path | `~/Library/Android/sdk` |
| **Android Virtual Device (AVD)** | Virtual Phone Image | `emulator -list-avds` | Target: Pixel 7 / Pixel 8 with Google APIs |

---

## 3. Step-by-Step Setup Instructions for Project Owner

If Android Studio or an Android emulator is not yet configured on your Mac, follow these steps:

### Step 1: Install Android Studio
1. Download **Android Studio Ladybug (or latest stable)** from [developer.android.com/studio](https://developer.android.com/studio) (choose Mac with Apple chip or Intel chip).
2. Drag Android Studio to `/Applications`.
3. Launch Android Studio and complete the Setup Wizard (Standard Setup). This installs the latest Android SDK, platform tools, and build tools.

### Step 2: Configure Environment Variables in `.zshrc`
Open your `~/.zshrc` file in terminal or an editor and append the following lines to make Android tools accessible from anywhere:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin
```
Apply the changes by running:
```bash
source ~/.zshrc
```

### Step 3: Create an Android Virtual Device (AVD)
1. Open Android Studio > Click **More Actions** (or Tools menu) > **Virtual Device Manager**.
2. Click **Create Device**.
3. Select **Phone** > **Pixel 7** (or **Pixel 8**) > Click **Next**.
4. Select a system image: Choose **VanillaIceCream (API 34)** or **UpsideDownCake (API 34)** with **Google APIs** (ARM64 for Apple Silicon Mac).
5. Click **Download** if not already downloaded, then click **Next**.
6. Give the AVD a name (e.g., `Pixel_7_API_34_Google_APIs`) and click **Finish**.

### Step 4: Launch the Emulator
- From Virtual Device Manager, click the **Play** button next to your virtual device.
- Alternatively, launch from terminal:
  ```bash
  emulator -avd Pixel_7_API_34_Google_APIs
  ```

---

## 4. Running RENTA on the Mac Emulator

### Method A: Installing the QA Preview APK directly on Emulator
1. Start the emulator.
2. Drag and drop the downloaded `renta-preview.apk` directly onto the emulator window.
3. The APK will install automatically and appear on the home screen/app drawer.
4. Tap the RENTA icon to launch and begin testing against the Staging API.

### Method B: Running via Expo Local Development Server
1. In the project root directory (`/Users/macbook/devs/RENTA-MOBILE-APP`):
   ```bash
   npx expo start
   ```
2. When the Expo CLI menu appears, press **`a`** to open in Android emulator.
3. Expo will automatically install Expo Go or the development build on the running emulator and stream the application.

---

## 5. Physical Android Device vs. Mac Emulator Capability Matrix

To ensure test validity, the following matrix outlines which features can be reliably verified on the Mac emulator and which **must** be verified on the physical Android phone:

| Feature / Workflow | Mac Emulator Capability | Physical Android Phone Capability | Recommendation |
| :--- | :--- | :--- | :--- |
| **Authentication (Login/Register/Logout)** | ✅ Fully reliable | ✅ Fully reliable | Emulator suitable for quick checks; Phone for final acceptance |
| **Role Navigation & Tabs** | ✅ Fully reliable | ✅ Fully reliable | Emulator suitable |
| **Property Search & Filter UI** | ✅ Fully reliable | ✅ Fully reliable | Emulator suitable |
| **Chat & Messaging (REST & Socket)** | ✅ Fully reliable | ✅ Fully reliable | Emulator can act as User A while Phone acts as User B! |
| **Paystack Checkout Modal** | ✅ Reliable in Test Mode | ✅ Fully reliable | Test Mode cards work in both; test webview responsiveness |
| **Schedule Persistence** | ✅ Reliable | ✅ Fully reliable | Test app restart in emulator |
| **Push Notifications (FCM / Expo)** | ⚠️ Limited (Requires Google APIs image & active account) | ✅ Full real-world reliability | **Must test on physical device** for background delivery |
| **Camera & Document Scanning** | ⚠️ Simulated camera / Virtual scene | ✅ Real hardware camera & autofocus | **Must test on physical device** for KYC & property photo quality |
| **Location & GPS Proximity** | ⚠️ Requires simulated GPS coords | ✅ Real GPS satellites & network location | Emulator works if coordinates set; Phone verifies true GPS |
| **Deep Linking (`rentamobileapp://`)** | ✅ Via `adb shell am start` | ✅ Real SMS/email link taps | Phone verifies real OS handling |
| **App Sleep / Power Management** | ⚠️ Emulated battery state | ✅ True Android Doze & background kill | **Must test on physical device** for background socket behavior |

---

## 6. Dual-Device Testing Pro-Tip (Multi-User Journeys)
The most efficient way to test two-party workflows (such as **Tenant messaging Landlord**, or **Landlord posting job and Artisan submitting proposal**) is:
- **Device 1 (Mac Emulator):** Log in as **Landlord** or **Tenant**.
- **Device 2 (Physical Android Phone):** Log in as the counterpart (**Agent** or **Artisan**).
- Perform real-time interactions side-by-side to observe message delivery, proposals, and updates across both screens simultaneously.
