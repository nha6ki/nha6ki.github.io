---
title: "Nitaoto for Android"
categories: ["android", "ai", "web", "analysis"]
summary: "I built a native Android app with Kotlin and Jetpack Compose. It finds similar sounds in an offline collection of 2,594 recordings."
date: "2026-12"
technologies:
  - Kotlin
  - Jetpack Compose
  - AudioRecord
  - Coroutines
  - LiteRT
  - YAMNet
  - Robolectric
order: 13
featured: true
image: "/images/projects/nitaoto.png"
imageAlt: "Three Nitaoto Android screens showing the recording button, a listening game with two spectrograms, and the sound catalog."
links:
  - label: "Android App & APK"
    url: "https://github.com/nha6ki/Nitaoto-Android"
  - label: "Try the Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
---

## From a recording to a listening game

What else sounds like rain? Record up to five seconds of rainfall on your phone and Nitaoto searches **1,530 sound types** for up to five matches. Select a match and use the A and B buttons to play the two recordings back to back. Their waveforms and spectrograms show when the sounds change and which frequencies they share.

I designed three screens in **Jetpack Compose**. Home starts a recording, Listen lets you guess the identity of a hidden sound, and Catalog lets you explore the collection without microphone access. The screenshots show the English interface in the Android test environment. The app also supports Japanese.

## Building for Android

I used Android’s `AudioRecord` API to capture mono audio and Kotlin coroutines to manage recording and cancellation. If you switch apps mid-recording, Nitaoto cancels the recording and releases the microphone. After a successful recording, the audio stays in memory for playback and comparison. The app discards it when you clear the recording or leave the recording screen.

I packaged the model, search index, and audio clips in the APK so the app works without internet access. A separate Android service runs **LiteRT** inference in its own process. If that process stops or times out, the app can still compare frequency and loudness distributions and tells the listener which method it used.

I used Robolectric and Compose UI tests to check what happens when a user cancels a recording, stops early, or records again. I also tested how the app recovers from inference failures and verified recording on an Android device.

## Choosing the search method

For each short window of audio, YAMNet produces a 1,024-dimensional vector. I combine these vectors over time and rank clips by cosine similarity. When a brief sound stands out against a quiet background, the app can focus on that interval. You can switch back to the full recording if it picked the wrong moment.

I compared nine search methods using an earlier version of the catalog. I used 69 sound types to select YAMNet, then tested all nine methods on 139 other types. For each recording, I excluded clips with the same recordist credit and checked whether the original sound type appeared in the top five.

Averaged across sound types and five test conditions, the hit rate was **31.06%** for YAMNet and **8.44%** for a baseline that compared frequency and loudness distributions. A blend that gave YAMNet 90% of the weight and the baseline 10% reached **30.96%**. The test measured agreement with catalog labels. How similar the results sound to listeners remains an open question.

The [audio search evaluation](/projects/nitaoto/evaluation/) shows how I selected the method, how much the estimates vary, and when it helps to focus on a short sound within a longer recording.

## Distribution and web access

I distribute the signed APK for Android 9 and later through [GitHub Releases](https://github.com/nha6ki/Nitaoto-Android/releases/latest). The [web version](https://nha6ki.github.io/Nitaoto/) lets people try the search without installing the app. Its build verifies the Android release package and extracts the same recordings, model, and index. The [web source](https://github.com/nha6ki/Nitaoto) and [technical notes](https://github.com/nha6ki/Nitaoto/blob/main/TECHNICAL.md) describe how the two versions share these assets.
