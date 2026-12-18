---
title: "Nitaoto"
categories: ["ai", "web", "analysis"]
summary: "Record a sound for up to five seconds and find similar sounds on the web or Android. Compare them by ear, waveform, and spectrogram."
date: "2026-12"
technologies:
  - YAMNet
  - LiteRT
  - Web Audio API
  - JavaScript
  - Kotlin
  - Jetpack Compose
order: 13
featured: false
image: "/images/projects/nitaoto.png"
imageAlt: "Nitaoto’s Japanese web interface showing five matches for a rain clip, with the waveform of frying food selected for comparison."
links:
  - label: "Web App"
    url: "https://nha6ki.github.io/Nitaoto/"
  - label: "Android App"
    url: "https://github.com/nha6ki/Nitaoto-Android"
  - label: "Web Source"
    url: "https://github.com/nha6ki/Nitaoto"
---

## What does rain sound like?

In the browser test shown above, I used a rain clip as the microphone input. One of the matches was **food sizzling in hot oil**. Play the two sounds back to back and listen for the small bursts of sound against a steady hiss.

I built Nitaoto to help people discover these connections. It searches **2,594 recordings across 1,530 sound types** and returns up to five matches, keeping one recording per type. You can also [start with a rain recording](https://nha6ki.github.io/Nitaoto/sounds.html#clip-fs270918) and select **似た音を探す** to explore the collection without a microphone. The web interface is in Japanese. The Android app supports Japanese and English.

## How the search works

I use YAMNet to extract a 1,024-dimensional vector from each short window of audio. I combine the vectors across time and rank recordings by cosine similarity. For brief sounds surrounded by silence, the app can focus on the most prominent part of the recording. Listeners can switch back to the full recording if it picked the wrong moment.

The listening game offers a second way to compare sounds. It measures how much their frequency and loudness distributions overlap. Two clips can score highly even when the sounds occur in a different order. The spectrogram lets listeners see those differences over time. Neither score estimates the probability that the two sounds came from the same source.

## Why I chose a single model

I compared nine search methods using an earlier catalog. For each query, I excluded clips credited to the same recordist and checked whether the top five results included the same sound type. I averaged the hit rates equally across 139 held-out types and five input conditions.

YAMNet alone reached **31.06%**, compared with **8.44%** for frequency and loudness overlap. Combining the two scores in a 90/10 split reached **30.96%**. The blend offered no clear improvement, so I kept the single model.

This test measured retrieval of a shared label. It leaves open how listeners judge a surprising match like rain and frying, and how well the current catalog performs on new microphone recordings. The [evaluation notes and data](https://github.com/nha6ki/Nitaoto/blob/main/EVALUATION.md) include the uncertainty estimates and separate tests of noise handling and automatic segment selection.

## One catalog across two platforms

The Android app bundles the recordings, model, and search index for offline use. The web build verifies the Android release package and extracts the same assets for GitHub Pages. A Web Worker runs inference in the browser using LiteRT.js and WebAssembly. Both versions process microphone audio in memory and discard it when the user clears the recording or leaves the recording screen.

The [technical notes](https://github.com/nha6ki/Nitaoto/blob/main/TECHNICAL.md) describe the signal processing, scoring, and build pipeline. Each clip links to its source and terms of use.
