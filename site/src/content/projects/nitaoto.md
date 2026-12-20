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

Open [Rainfall](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918) in **Catalog** and choose **Find similar sounds**. The first match is rain on a pond. The second is a bamboo forest. Play the two recordings in turn and compare their spectrograms to see how the sound changes over time.

I built **Nitaoto for Android** so you can try the same idea with sounds around you. On **Home**, record for half a second to five seconds. The app searches 1,530 sound types offline and suggests up to five, with one clip per type. It searches the full recording first. If a brief sound stands out, tap **Search this excerpt** to focus on it.

**Listen** turns the comparison into a guessing game. Play A and B, then reveal B’s name. **Shuffle B only** keeps A and draws from the eight closest eligible sound types. Both Listen and Catalog work without microphone access.

## Building a reliable offline app

I built the interface with Jetpack Compose and used Android’s `AudioRecord` API to capture mono audio. The APK includes the recordings, model and search index. Microphone audio stays in memory until you clear it, record again or leave Home.

An early build crashed on a test phone when recording stopped, whether I tapped Stop or let the timer run out. I moved LiteRT inference into a separate Android process. If the service exits or times out, the app keeps the recording available for playback and another search. If an excerpt search fails, the full recording’s results stay on screen.

I used Robolectric and Compose UI tests to exercise cancellation, repeated recordings and service failures. I also tested the signed v1.1.0 build on an Android phone.

## One score across all three screens

I used YAMNet, a pretrained audio model, to turn overlapping windows of sound into a single 1,024-dimensional vector per clip. I computed the catalog vectors in advance, so the phone only needs to run the model on your recording.

Home, Listen and Catalog all use cosine similarity multiplied by 100. Rainfall and Bamboo forest score **87.9 out of 100**. This measures how closely their features match. It cannot tell you how likely they are to have the same source. [See how the app selects an excerpt and ranks matches](/projects/nitaoto/technical/).

## Why I chose YAMNet

I compared three methods on an earlier catalog. For each query, I excluded recordings with the same credited name and checked whether the same sound type appeared in the top five. Across 139 evaluation types, the average hit rate was **43.17% for YAMNet**, 14.44% for MFCC and 11.30% for LogMel.

This test measured how often the search recovered a catalog label. A listener might still find the bamboo forest a good match for rain, even though the labels differ. [Explore the comparison and the limits of the test](/projects/nitaoto/evaluation/).

## Android and web versions

[Download the signed APK](https://github.com/nha6ki/Nitaoto-Android/releases/latest) for Android 9 or later. The app automatically uses Japanese if it comes first in your device’s language preferences. Otherwise, it uses English.

You can also [try Nitaoto in a browser](https://nha6ki.github.io/Nitaoto/). I verified that the web build and Android v1.1.0 share the same 2,594 clips, model, search index, charts and suggested matches.
