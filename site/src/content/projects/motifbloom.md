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

<link rel="stylesheet" href="/projects/motifbloom/figures.css">

## Listen for the piano

How long can a short loop hold your attention? I wanted the first few notes to stay recognizable even as the music around them changed.

Start with **Choose a seed**. Listen to two piano phrases, pick one, then preview it in four moods. Once the song starts, **Change mood** opens all 64 arrangements. Try the same melody in Moonlight and Rain and listen for where the bass enters.

At **1:00**, the piano falls silent. For ten seconds the backing instruments carry the tune on their own. At **1:10**, the piano returns and the petals open. I timed the animation to that return so you can hear and see the same turning point.

## How the first choices work

The first pair comes from a pool of **1,041 four-bar phrases**, which I call seeds. I wrote four of them and adapted the other 1,037 from material I collected for [Notable Musical Patterns](/projects/notable-musical-patterns/). I drew 241 excerpts from MIDI files and estimated 796 melodies from synthesized previews. Those estimates can differ from the printed score. You can check each source in **Help**.

For the first comparison, the app draws one melody at random. It favors a contrasting partner by comparing the number of notes, how often they fall between beats, the average pitch and the size of the jumps between notes. It then shuffles the pair.

Once you pick a melody, the browser drafts all 64 accompaniments as lists of notes. It can [rank the drafts](https://github.com/nha6ki/MotifBloom/blob/main/dist/recommend.mjs) before rendering any audio. For a busy melody, the ranking favors sparser backing. Chords score higher when they support long piano notes on strong beats. The first preview comes from the eight highest-scoring drafts. The other three bring in different instruments, drum patterns and harmonies, with each preview drawn from a different mood group.

## One melody, two rhythms

I ran *Sugar Cane*, the melody in the screenshot, through **Moonlight** and **Rain** with the same random seed. The previews play the four bars of **Leaves**. In both versions, all 14 piano notes start at the same times, with the same pitches and durations.

<figure class="mb-counts">
  <table>
    <caption>Sugar Cane <span>Leaves · 0:20–0:30</span></caption>
    <thead>
      <tr><th scope="col">Part</th><th scope="col">Bar 1</th><th scope="col">Bar 2</th><th scope="col">Bar 3</th><th scope="col">Bar 4</th><th scope="col">Total</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Piano <span>Both moods</span></th><td data-n="2">2</td><td data-n="4">4</td><td data-n="4">4</td><td data-n="4">4</td><td>14</td></tr>
    </tbody>
    <tbody>
      <tr><th scope="row">Bass <span>Moonlight</span></th><td data-n="1">1</td><td data-n="2">2</td><td data-n="1">1</td><td data-n="2">2</td><td>6</td></tr>
      <tr><th scope="row">Bass <span>Rain</span></th><td data-n="2">2</td><td data-n="2">2</td><td data-n="2">2</td><td data-n="2">2</td><td>8</td></tr>
    </tbody>
    <tbody>
      <tr><th scope="row">Drums <span>Moonlight</span></th><td data-n="2">2</td><td data-n="3">3</td><td data-n="2">2</td><td data-n="3">3</td><td>10</td></tr>
      <tr><th scope="row">Drums <span>Rain</span></th><td data-n="13">13</td><td data-n="13">13</td><td data-n="13">13</td><td data-n="13">13</td><td>52</td></tr>
    </tbody>
  </table>
  <figcaption>Each cell counts note starts or drum hits. Simultaneous hits count separately. The comparison uses random seed 3141 and shows three parts of the arrangement.</figcaption>
</figure>

Listen for the short, uneven groups of vibraphone notes in Rain. A bell and a busy hi-hat fill the gaps. In Moonlight, a sustained clarinet floats over electric piano chords whose notes start one after another.

## How the accompaniment finds space

At 96 beats per minute in 4/4 time, four bars last ten seconds. I divided each bar into eight equal slots and [counted note starts](https://github.com/nha6ki/MotifBloom/blob/main/dist/patterns.mjs) across the 4,148 bars in the imported collection. I sorted them into four groups based on whether they have at least four note starts and whether any fall off the beat.

For each bar of the chosen melody, the arranger blends the timing patterns of similar bars (72%) with the whole collection (28%). When choosing a bass entry or chord accent, it reduces a slot’s weight to 23% of its original value if the piano starts a note within 0.21 beats. That leaves room for the piano while still allowing the instruments to land together.

The [harmony rules](https://github.com/nha6ki/MotifBloom/blob/main/dist/ensemble.mjs) try several chord roots per bar. They reward shared notes, give longer melody notes more influence and penalize clashes a semitone apart. Each mood supplies its own choice of chord tones, instruments and rhythms.

## Where the neural network comes in

Bloom lasts eight passes through the four bars. At **1:35**, a second instrument takes over the melody for two bars. At **1:50**, it doubles the piano. During the refrain at **2:10–2:20**, it plays short replies of its own.

I [trained a small recurrent network](https://github.com/nha6ki/MotifBloom/blob/main/tools/train-sequence.py) in NumPy on original two-bar studies and variations. The network has a single layer of 48 gated recurrent units (GRUs) and 25,227 parameters in total. Its weights ship with the app, so prediction runs in the browser.

At each step, the model uses the chord, beat, mood, piano line and previous notes to score possible next notes. The arranger [compares six variations](https://github.com/nha6ki/MotifBloom/blob/main/dist/develop.mjs) of each two-bar phrase, favoring a similar melodic shape and small jumps. It uses the ending of the selected variation to shape a two-note reply, fits it to the chord and looks for gaps between piano notes. The original piano part stays intact.

## How the flower keeps time

A Web Worker renders each stage as 24 kHz stereo audio. While one stage plays, the app prepares the next and compares the audio levels on either side of the transition. It eases any [volume adjustment](https://github.com/nha6ki/MotifBloom/blob/main/dist/handoff.mjs) back to normal over the second and third bars.

The Canvas animation reads the Web Audio playback position on every frame. At **1:10**, the bud is still closed. The [outer petals open](https://github.com/nha6ki/MotifBloom/blob/main/dist/season.mjs) over the next two beats, or 1.25 seconds. Seeking to the same moment recalculates the flower and landscape from the same clock. **My songs** stores the arrangement settings and playback position in the browser so you can return to them on that device.

## What I tested

I ran [automated score checks](https://github.com/nha6ki/MotifBloom/blob/main/tools/check-scores.mjs) on all **66,624 melody and mood combinations** using one fixed random seed. All passed the timing and melody checks. For each pass, the checks compare piano pitches, start times and durations with the seed. They also verify both piano breaks and confirm that no bass or drum notes start in the final 2.5 seconds.

I use these checks to catch errors in the score. To judge whether a transition feels natural or a loop holds my attention, I still need to listen.
