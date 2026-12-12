# AI Notebook Android APK

This folder is an Android WebView wrapper for the existing AI Notebook website. It retains the existing Firebase login and cloud notes by loading:

https://fsai45389-netizen.github.io/AI-NOTEBOOK-/

## Add it to the existing GitHub repository

Copy the files and folders in this ZIP into the root of the existing `AI-NOTEBOOK-` repository, preserving the directory structure, then commit and push to `main`.

## Build with GitHub Actions

1. Open the repository on GitHub.
2. Select **Actions**.
3. Open **Build AI Notebook APK**.
4. If it has not run automatically, choose **Run workflow**.
5. Open the completed run and download the **AI-Notebook-debug** artifact.
6. Extract the ZIP; install `app-debug.apk` on an Android phone.

The workflow builds a debug APK. It is suitable for testing and direct installation, but it is not a signed Play Store release.

## App details

- Display name: AI Notebook
- Android application ID: `com.netizen.ainotebook`
- Minimum Android: 6.0 (API 23)
- Internet required for website, Firebase authentication and cloud notes.
