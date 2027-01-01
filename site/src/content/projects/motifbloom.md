---
title: "MotifBloom"
categories: ["web", "ai"]
cardSummary: "Choose a four-bar melody and hear it grow into a song as a flower opens."
summary: "I built a browser instrument that turns a four-bar piano phrase into a two-and-a-half-minute arrangement. You choose the melody and mood, then watch a flower grow in time with the music."
date: "2027-01"
technologies:
  - JavaScript
  - Web Audio API
  - Web Workers
  - Canvas
  - Python
  - NumPy
  - GitHub Pages
order: 1
featured: true
image: "/images/projects/motifbloom.jpg"
imageAlt: "MotifBloom at 1:11 in Sugar Cane, with the Snowlight flower opening above the lake. The top menu, six growth stages, waveform and playback controls are visible."
links:
  - label: "Live Demo"
    url: "https://nha6ki.github.io/demos/motifbloom/?lang=en"
    icon: "play"
  - label: "GitHub"
    url: "https://github.com/nha6ki/MotifBloom"
    icon: "github"
---

## Listen for the piano

How long can a short loop hold your attention? I wanted the first few notes to stay recognizable even as the music around them changed.

Start with **Choose a seed**. Listen to two piano phrases, pick one, then preview it in four moods. Once the song starts, **Change mood** opens all 64 arrangements. Try the same melody in Moonlight and Rain and listen for where the bass enters.

At **1:00**, the piano falls silent. For ten seconds the backing instruments carry the tune on their own. At **1:10**, the piano returns and the petals open. I timed the animation to that return so you can hear and see the same turning point.

## What changes on each pass

The first pair comes from a pool of **1,041 seeds**. I wrote four of them and adapted the other 1,037 from material I collected for [Notable Musical Patterns](/projects/notable-musical-patterns/). I drew 241 excerpts from MIDI files and estimated 796 melodies from synthesized previews. You can check the source of a song in **Help**.

I fit each phrase to four bars and counted where notes tend to fall in bars with similar rhythms.

The arranger uses those counts to place bass notes and chord accents, favoring spaces left by the piano. The mood shapes the instrumentation, harmony and rhythm. A small recurrent neural network helps write brief replies to the piano during the refrain.

## Keeping sound and animation together

A Web Worker renders the instrumental parts into stereo audio while the main thread draws the scene. The flower and landscape follow the player's position. Jump to **Bud** or **Bloom** and the petals, light and music move to the same point in the song.

The arrangement runs in the browser. **My songs** keeps earlier versions on that device so you can return to a melody and try another mood.
