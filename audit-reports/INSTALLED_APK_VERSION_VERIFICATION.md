# Installed APK Version & Build Verification Guide

**Document Version:** 1.0  
**Target Platform:** Physical Android Device & Mac Development Machine  
**Target Application:** RENTA Mobile (`com.renta.mobileapp`)  
**Repository Branch:** `devs` (Current HEAD: `2a2604d` / `e885832`)  

---

## 1. Why Build Identification Is Essential

You have installed a RENTA APK on your physical Android phone and started testing. 

However, **a feature implemented in the source code will only appear on your phone if your installed APK was compiled from that specific commit or later**. 

If your APK was generated prior to the Phase 5 or Phase 6 commits, features such as the **"Recommend Physical Inspection" modal**, the **"Application Declined" notice**, or the **Artisan Job Schedule CRUD tools** will not be visible on your phone, even though they are 100% verified in the repository.

Until we verify the exact build on your device, all source-to-APK mappings are classified as:  
`UNKNOWN — BUILD IDENTIFICATION REQUIRED`.

---

## 2. How to Retrieve Your Installed APK Build Information

### Method A: Check via Android System Settings (Directly on Phone)
1. On your Android phone, go to **Settings** > **Apps** (or **App Management**).
2. Tap **See all apps** and find **RENTA**.
3. Scroll to the very bottom of the App Info screen.
4. You will see the version string (e.g., `version 1.0.0` or `1.0.0 (Build 2)`).
5. Tap **Advanced** or **App details** to see the installation date and store/source details.

### Method B: Check In-App (Inside RENTA)
1. Launch the RENTA app on your phone.
2. Tap the **Menu** / **More** tab (bottom right) or navigate to **Profile** > **Settings**.
3. Scroll to the bottom footer.
4. Note the displayed version text: `Version 1.0.0 (Build X)`.

### Method C: Retrieve Exact Metadata via Mac Terminal (ADB Method)
If your phone is connected to your Mac via USB with USB Debugging enabled:
```bash
adb shell dumpsys package com.renta.mobileapp | grep -E "versionName|versionCode|firstInstallTime|lastUpdateTime"
```
This returns:
- `versionName`: Semantic version string.
- `versionCode`: Integer build counter incremented by EAS.
- `firstInstallTime`: Exact timestamp the APK was first installed.
- `lastUpdateTime`: Exact timestamp the APK was updated.

### Method D: Check the Downloaded APK Filename & EAS Build Link
- If you downloaded the file directly from an Expo / EAS link or browser, inspect your phone's **Downloads** folder:
  - What is the exact filename? (e.g., `renta-mobile-app-preview.apk`, `build-1729...apk`, or `RENTA_APK_2.apk`?)
  - If you have the Expo dashboard URL, what is the build ID?

---

## 3. Commit History & Phase Milestone Timeline

Use this reference table to map your APK's build date and time to repository milestones:

| Milestone | Key Commit | Date & Time | What was added in this milestone |
| :--- | :---: | :---: | :--- |
| **Baseline APK 2** | `b80735b` | Oct 20, ~14:00 | WebSocket messaging, initial role switching, property details layout. |
| **Phase 4 Remediation** | `e78a77a` / `47bd772` | Oct 20, ~23:30 | Fixed section order (specs before price breakdown); hid "Apply for Rent" on for-sale properties (`isForSale`); fixed `POST /reports` contract. |
| **Phase 5 Acceptance** | `884e4ef` / `b77e165` | Oct 21, ~03:00 | "Recommend Physical Inspection" warning modal before applying; "Application Declined" badge for rejected applications; inspection attendance confirmation & 404/500 inventory log safeguards. |
| **Phase 6 Workflows & Final Safeguards** | `2a2604d` | Oct 21, ~07:30 | Job proposal fail-closed poster authorization (`job.owner_id === currentUserId`); automatic directory bookmarking on proposal award; Artisan Job Schedule CRUD, account isolation, and hydration merge; removed fake chat pin/mute/delete mocks. |

---

## 4. 3-Minute Quick In-App Feature Probes (Determine Your Build Instantly)

You can immediately determine which milestone your installed APK corresponds to by performing these three quick checks inside the app:

### Probe 1: For-Sale Property "Apply" Button Check (Phase 4 Probe)
1. Open the app as **Tenant**.
2. Find or filter for a property marked **For Sale** (or Land).
3. Open its Details screen and look at the bottom sticky bar.
- **Result A (Old APK 2):** Shows green button **"Apply for Rent"**. *(Your APK is Milestone 1: Old APK 2)*.
- **Result B (Phase 4+):** Shows button **"Purchase Inquiry"** and hides "Apply for Rent". *(Your APK is at least Milestone 2: Phase 4)*.

---

### Probe 2: Pre-Application Warning Modal Check (Phase 5 Probe)
1. Open any regular rental property (marked **For Rent**).
2. Tap the **"Apply for Rent"** button.
- **Result A (Old APK 2 / Phase 4):** Submits the application immediately without an alert. *(Your APK is prior to Phase 5)*.
- **Result B (Phase 5+):** A dialog pops up stating: *"We strongly recommend scheduling and completing an in-person physical inspection before applying for rent."* with buttons **"Book Inspection First"** and **"Proceed with Application"**. *(Your APK contains Phase 5)*.

---

### Probe 3: Artisan Job Schedule Tab Check (Phase 6 Probe)
1. Switch your role to **Service Provider** (or log in as an artisan).
2. Tap the bottom **Menu** tab > Tap **My Schedule** (Calendar).
- **Result A (Prior to Phase 6):** Shows empty calendar or only property inspection slots.
- **Result B (Phase 6+):** Displays a segmented tab bar with **"Inspection Schedule"** and **"Job Schedule"**, featuring a `+` button to add custom trade tasks. *(Your APK contains Phase 6)*.

---

## 5. Summary Action Required from Project Owner

Please check your phone and report back:
1. What is the **Version** and **Build number** shown in your phone's App Info or in-app footer?
2. What are the results of **Probe 1**, **Probe 2**, and **Probe 3** above?

This information will allow us to confirm with 100% certainty which client requirements are live on your phone right now.
