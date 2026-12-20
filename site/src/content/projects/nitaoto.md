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
image: "/images/projects/nitaoto.png"
imageAlt: "Nitaoto v1.1.0 for Android showing the recording screen, two spectrograms with a similarity score of 91.0 out of 100, and the illustrated sound catalog."
links:
  - label: "Android APK & Setup"
    url: "https://github.com/nha6ki/Nitaoto-Android"
    icon: phone
  - label: "Try the Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
---

*Home, Listen and Catalog in Nitaoto v1.1.0 for Android.*

## What sounds like rain?

For [this recording of rainfall](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918), the closest match in Catalog is rain on a pond. The second is a bamboo forest, with a similarity score of **87.9 out of 100**. You can listen to both clips and compare their spectrograms.

On **Home**, you can record for half a second to five seconds. Nitaoto suggests up to five matches, one per sound type. **Listen** turns a pair of clips into a guessing game. Both Listen and Catalog work without microphone access.

## Fitting the search index into 2.53 MiB

I used **YAMNet**, a pretrained audio model, to analyze the catalog once, before packaging the app. For each clip, I combined features from overlapping windows into one 1,024-dimensional vector.

I quantized each component to eight bits. The vectors for all 2,594 clips occupy **2.53 MiB**, 75% less space than the same vectors stored as 32-bit floats. I bundled the index, audio and model in the APK. At search time, only your recording passes through YAMNet.

All three screens calculate scores by multiplying cosine similarity by 100. For easier listening, I normalized playback to a target of −24 LUFS. This adjustment leaves the search vectors and rankings unchanged. [See how the search works](/projects/nitaoto/technical/).

## Recovering from a failed search

An early build crashed on a test phone when recording stopped, whether I tapped Stop or let the timer run out. I moved **LiteRT inference into a separate process**. The main app captures the audio with Android’s `AudioRecord` API and keeps it in memory.

If the inference service exits or fails to respond within six seconds, you can replay the recording and retry the search. The app discards the audio when you clear it, record again or leave Home.

## How the experiments shaped the app

**Choosing a search method.** I tested three methods on 1,080 recordings from an earlier catalog. For each query, I excluded clips with the same recordist credit and counted a hit if the original sound type appeared in the top five.

I averaged the hit rates across 139 sound types so that common sounds carried no more weight than rare ones. **YAMNet led at 43.17%**, followed by MFCC at 14.44% and LogMel at 11.30%.

This test measures agreement with catalog labels. A listener might find the bamboo forest a good match for rain even though the labels differ.

**Deciding when to trim a recording.** I used the quieter 25 ms frames to estimate the background level and locate brief sounds. In a separate test on the release catalog, I excluded all clips credited to the same name as the query, including the query itself. Switching to the suggested excerpt turned 50 misses into hits but 55 hits into misses. With no clear overall gain, I made the full recording the default and added **Search this excerpt** as an option.

[Explore the results, confidence intervals and underlying data](/projects/nitaoto/evaluation/).

## Testing and release

All 23 automated Android tests passed, including Robolectric and Compose UI tests covering recording, retries and navigation. I tested the signed v1.1.0 build on a phone and [published the APK on GitHub Releases](https://github.com/nha6ki/Nitaoto-Android/releases/latest). The app supports Android 9 and later and automatically uses Japanese or English based on the device’s language preferences.

I also built a [web version](https://nha6ki.github.io/Nitaoto/) using JavaScript and WebAssembly. The model and search index matched the Android files byte for byte. I checked each clip’s audio and charts, then independently recalculated its eight closest eligible matches. Both versions returned all **20,752 suggestions** in the expected order.
