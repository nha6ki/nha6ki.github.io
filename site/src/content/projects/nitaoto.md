---
title: "Nitaoto for Android"
categories: ["android", "ai", "web", "analysis"]
cardSummary: "Match a recording to similar sounds in an offline library of 2,594 clips."
summary: "I built and released a native Android app with Kotlin and Jetpack Compose. It runs a neural network on your phone to find similar sounds in an offline library of 2,594 clips across 1,530 sound types."
detailSummary: "I built and released a native Android app with Kotlin and Jetpack Compose. Nitaoto matches your recording against 2,594 clips across 1,530 sound types, entirely offline."
date: "2026-12"
technologies:
  - Kotlin
  - Jetpack Compose
  - AudioRecord
  - Kotlin Coroutines
  - LiteRT
  - YAMNet
  - Robolectric
  - Python
  - NumPy
  - JavaScript
  - WebAssembly
order: 13
featured: true
image: "/images/projects/nitaoto-rainfall.png"
imageAlt: "Home shows the recording button. Listen compares the spectrograms of Rainfall and Bamboo forest (87.9/100). Catalog lists Rainfall first."
links:
  - label: "Android APK & Setup"
    url: "https://github.com/nha6ki/Nitaoto-Android"
    icon: phone
  - label: "Try the Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
---

*Home, Listen and Catalog in Nitaoto v1.1.0 for Android.*

## What sounds like rain?

Open [this rainfall recording](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918) in **Catalog** and select **Find similar sounds**. *Rain on a pond* ranks first (91.3/100). The second match is *Bamboo forest* (87.9/100).

The center screenshot shows *Rainfall* and *Bamboo forest* in **Listen**, where you can guess the second sound before revealing its name. I used a short-time Fourier transform to generate spectrograms on a shared scale so you can compare the two sounds visually.

## How Nitaoto finds similar sounds

I adapted **YAMNet**, a pretrained audio classifier, to output a 1,024-dimensional feature vector without changing its learned weights. That lets the app compare sounds even when their labels differ.

1. **Build the index.** I used Python and NumPy to precompute a vector for each clip. With eight bits per component, the index takes up **2.53 MiB**, 75% less space than with 32-bit floats. I bundled the index, model and audio in the APK.
2. **Process the recording.** On **Home**, the app uses Android’s `AudioRecord` API to capture 0.5 to 5 seconds of audio. It resamples the audio to 16 kHz and combines features from overlapping segments into one vector. Only the new recording goes through YAMNet.
3. **Rank the matches.** The app compares the recording with every indexed clip using cosine similarity. It returns up to five sound types, keeping only the best match for each.

All three screens multiply cosine similarity by 100. The **87.9** for rain and bamboo describes the similarity of their features. It does not tell you how likely they are to share a source.

## Retrying without losing the recording

An early build crashed on a test phone when recording stopped. I moved **LiteRT inference into a separate Android process**. The main process keeps the recording in memory and sends a copy to the service, which returns the feature vector.

If the service exits or fails to respond within six seconds, you can replay the recording and retry. The recording stays in memory until you clear it, record again or leave Home. The app never uploads it or saves it to a file.

## How testing shaped the search

**Model choice.** I tested whether the top five results included the original sound type for 1,080 recordings from an earlier catalog. With each of the 139 types weighted equally, YAMNet had a higher hit rate than MFCC or log-mel features.

**Excerpt selection.** I used quieter 25 ms frames to estimate the background level and isolate prominent sounds. In a separate test of 756 clips, searching the suggested excerpt turned 50 misses into hits but 55 hits into misses. Home therefore searches the full recording first and offers **Search this excerpt** as an option.

## Keeping Android and web results consistent

I built the [web version](https://nha6ki.github.io/Nitaoto/) in JavaScript. It runs the same model locally with LiteRT.js and WebAssembly in a Web Worker, keeping inference off the browser’s main thread.

I verified that the model and index matched byte for byte across both versions. I independently recalculated the eight closest matches for each catalog clip, excluding clips of the same type or with the same recordist credit. All **20,752 matches** appeared in the expected order on both platforms.

## Android release

All 23 automated Android tests passed, including Compose UI tests for manual and automatic recording stops and for retries after a failed search. I tested the signed build on a phone and [released v1.1.0 on GitHub](https://github.com/nha6ki/Nitaoto-Android/releases/tag/v1.1.0). Nitaoto supports Android 9 and later and automatically uses Japanese or English based on device preferences.
