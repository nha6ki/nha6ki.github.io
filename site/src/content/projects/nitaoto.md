---
title: "Nitaoto for Android"
categories: ["android", "ai", "web", "analysis"]
cardSummary: "Match a recording to similar sounds in an offline library of 2,594 clips."
summary: "I built and released a native Android app with Kotlin and Jetpack Compose. It runs a neural network on your phone to find similar sounds in an offline library of 2,594 clips across 1,530 sound types."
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
  - WebAssembly
order: 13
featured: true
image: "/images/projects/nitaoto-rainfall.png"
imageAlt: "Home with the recording button, Listen comparing Rainfall and Bamboo forest (87.9/100) using spectrograms, and Catalog with Rainfall at the top of the list."
links:
  - label: "Android APK & Setup"
    url: "https://github.com/nha6ki/Nitaoto-Android"
    icon: phone
  - label: "Try the Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
---

*Home, Listen and Catalog in Nitaoto v1.1.0 for Android.*

## What sounds like rain?

Open [this rainfall recording](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918) in **Catalog** and select **Find similar sounds**. *Rain on a pond* ranks first (91.3/100) and *Bamboo forest* second (87.9/100). Play each match and compare its spectrogram with the original.

The center screenshot shows **Listen** pairing *Rainfall* with *Bamboo forest*. You can guess the second sound before tapping **Reveal B**. Both Listen and Catalog work without a microphone and exclude clips of the same type or with the same recordist credit as the starting clip.

## How Nitaoto finds similar sounds

Record 0.5 to 5 seconds on **Home**. Nitaoto combines features from overlapping segments into one 1,024-dimensional vector using **YAMNet**, a pretrained audio model. It ranks clips by cosine similarity, keeps the best match per sound type and shows up to five types.

I precomputed the vectors for all 2,594 clips and quantized each component to eight bits. The index occupies **2.53 MiB**, 75% less space than 32-bit floats would require. I bundled it with the model and audio in the APK so only your recording needs a new model run.

All three screens multiply cosine similarity by 100 and round after ranking. For rain and the bamboo forest, 0.87851 becomes **87.9 out of 100**. A high score alone cannot tell you whether the sounds share a source. Playback normalization targets −24 LUFS and leaves rankings unchanged.

## Recovering from a failed search

An early build crashed on a test phone when recording stopped, whether I tapped Stop or let the timer run out. I moved **LiteRT inference into a separate process**. The main app captures the audio with Android’s `AudioRecord` API and keeps it in memory.

If the inference service exits or fails to respond within six seconds, you can replay the recording and retry the search. The app discards the audio when you clear it, record again or leave Home.

## How the experiments shaped the app

**Choosing a search method.** I tested three methods on 1,080 recordings from an earlier catalog. For each query, I excluded clips with the same recordist credit and counted a hit if the original sound type appeared in the top five.

I averaged the hit rates across 139 sound types so that common sounds carried no more weight than rare ones. **YAMNet led at 43.17%**, followed by MFCC at 14.44% and LogMel at 11.30%.

This test measures agreement with catalog labels. A listener might find the bamboo forest a good match for rain even though the labels differ.

[Explore the results, confidence intervals and underlying data](/projects/nitaoto/evaluation/).

**Choosing a recording excerpt.** Nitaoto uses quieter 25 ms frames to estimate the background level. If you record a door slam, a louder passing car may dominate the suggested excerpt.

In a separate test on the release catalog, I excluded each query and all clips with the same recordist credit. Using every suggested excerpt turned 50 misses into hits but 55 hits into misses. Nitaoto therefore searches the full recording first and offers **Search this excerpt** as an option.

## Testing and release

All 23 automated Android tests passed, including Robolectric and Compose UI tests covering recording, retries and navigation. I tested the signed v1.1.0 build on a phone and [published the APK on GitHub Releases](https://github.com/nha6ki/Nitaoto-Android/releases/latest). The app supports Android 9 and later and automatically uses Japanese or English based on the device’s language preferences.

I also built a [web version](https://nha6ki.github.io/Nitaoto/) using JavaScript and WebAssembly. The model and search index matched the Android files byte for byte. I checked each clip’s audio and charts, then independently recalculated its eight closest eligible matches. Both versions returned all **20,752 suggestions** in the expected order.
