---
title: "Nitaoto for Android"
categories: ["android", "ai", "web", "analysis"]
cardSummary: "Match a recording to similar sounds in an offline library of 2,594 clips."
summary: "I built a native Android app with Kotlin and Jetpack Compose. It finds sounds similar to your recording in an offline library of 2,594 clips."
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
  - label: "Android APK & Setup"
    url: "https://github.com/nha6ki/Nitaoto-Android"
    icon: phone
  - label: "Try the Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
---

## What sounds like rain?

For [this recording of rain](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918), Nitaoto’s second suggestion is the sound of bamboo rustling in a forest. You can listen to the clips in turn and compare their spectrograms to see which frequencies they share.

On **Home**, record up to five seconds of audio. Nitaoto searches **1,530 sound types** and suggests up to five matches, one per type. Tap A to hear your recording or the selected excerpt, then B to hear a match.

The other two screens work without microphone access. In **Listen**, try to identify sound B before revealing its name. In **Catalog**, search by name or browse by category.

Nitaoto automatically uses Japanese if it’s first in your device’s language preferences. Otherwise, it uses English.

## How Nitaoto finds matches

For recording searches, I used **YAMNet**, a pretrained audio model. It converts overlapping segments of audio into 1,024-dimensional feature vectors. The app combines these into a single vector and ranks catalog clips by cosine similarity.
For brief sounds, the app can focus on the most prominent part of the recording. You can switch back to the full recording if it selects the wrong moment.

The score on Home normally reflects how closely the YAMNet features match. Listen uses a different score based on how the clips distribute energy across frequencies and how often they reach different volume levels. Neither score tells you the probability that the two sounds came from the same source.

## Building a reliable offline app

I packaged the model, search index, and clips in the APK so the app can run offline. I used Android’s `AudioRecord` API for mono recording and Kotlin coroutines to cancel capture when you switch apps.

Your recording stays in memory. Nitaoto never uploads it or saves it to a file. Clearing the recording, recording again, or switching tabs discards the audio.

An early build crashed on a test phone when recording ended, whether I stopped it manually or let the timer run out. I moved **LiteRT** inference into a service that runs in a separate process. If the service exits or times out, Nitaoto switches to a simpler comparison of frequency and loudness distributions and explains the change on screen.

I used Robolectric and Compose UI tests to check cancellation, early stops, and repeat recordings. I also simulated service failures and timeouts, then verified recording on an Android device.

## Why I chose YAMNet

I compared nine methods on an earlier catalog. I chose YAMNet using 69 sound types, then tested all nine methods on 1,080 recordings spanning 139 other types. For each recording, I excluded clips with the same recordist credit and checked whether the original sound type appeared in the top five.

The average top-five hit rate was **31.06%** for YAMNet and **8.44%** for the frequency and loudness baseline. Combining the scores (90% YAMNet, 10% baseline) yielded **30.96%**. Each sound type and each of the five test conditions carried equal weight. The extra calculation offered no clear improvement.

These results measure agreement with catalog labels. They do not establish how similar the matches sound to listeners or how well the current app performs on new phone recordings. [Compare all nine methods and explore the test data](/projects/nitaoto/evaluation/).

## Android and web versions

I distribute the signed APK for Android 9 and later through [GitHub Releases](https://github.com/nha6ki/Nitaoto-Android/releases/latest). You can also [try Nitaoto in your browser](https://nha6ki.github.io/Nitaoto/). The [web build script](https://github.com/nha6ki/Nitaoto/blob/main/build_search.py) verifies the APK and extracts the same recordings, model, and search index. See the [technical notes in Japanese](https://github.com/nha6ki/Nitaoto/blob/main/TECHNICAL.md) for implementation details.
