---
title: "MotifBloom"
categories: ["web", "ai"]
cardSummary: "Choose a four-bar melody and hear it grow into a song as a flower opens."
summary: "I built MotifBloom to explore how much a song can change around a four-bar piano loop. Choose a melody, compare four accompaniments, then watch a flower open as the piano returns."
date: "2027-01"
technologies:
  - JavaScript
  - Web Audio API
  - Web Workers
  - Canvas
  - Python
  - NumPy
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

<link rel="stylesheet" href="/projects/motifbloom/figures.css?v=arrangement2">

## How the accompaniment follows the melody

Listen for the piano in these three versions of *Sugar Cane*. The same **14 piano notes** sound at exactly the same times. Snowlight has no drums, Moonlight adds a sparse beat, and Rain packs **52 drum hits** into ten seconds.

<figure class="mb-comparison">
  <figcaption><strong>Notes and drum hits in <i>Sugar Cane</i></strong> <span>Leaves · 0:20–0:30</span></figcaption>
  <div class="mb-legend" aria-hidden="true"><span class="mb-piano">Piano</span> <span class="mb-other">Other instruments</span> <span class="mb-drums">Drums</span></div>
  <div class="mb-sample" role="img" aria-label="Snowlight — sustained chords, no drums. 14 piano notes, 26 notes on other instruments and 0 drum hits.">
    <div class="mb-mood"><b>Snowlight</b> <span>Sustained chords, no drums</span></div>
    <div class="mb-bar"><span class="mb-piano" style="--n:14">14</span> <span class="mb-other" style="--n:26">26</span></div>
  </div>
  <div class="mb-sample" role="img" aria-label="Moonlight — clarinet and a sparse beat. 14 piano notes, 26 notes on other instruments and 10 drum hits.">
    <div class="mb-mood"><b>Moonlight</b> <span>Clarinet and a sparse beat</span></div>
    <div class="mb-bar"><span class="mb-piano" style="--n:14">14</span> <span class="mb-other" style="--n:26">26</span> <span class="mb-drums" style="--n:10">10</span></div>
  </div>
  <div class="mb-sample" role="img" aria-label="Rain — vibraphone and a busy hi-hat. 14 piano notes, 40 notes on other instruments and 52 drum hits.">
    <div class="mb-mood"><b>Rain</b> <span>Vibraphone and a busy hi-hat</span></div>
    <div class="mb-bar"><span class="mb-piano" style="--n:14">14</span> <span class="mb-other" style="--n:40">40</span> <span class="mb-drums" style="--n:52">52</span></div>
  </div>
  <div class="mb-note">A three-note chord counts as three notes. The bars show how often sounds start, regardless of volume.</div>
</figure>

<div class="mb-audition">
  <a href="/demos/motifbloom/?lang=en&amp;compare=sugar-cane">Compare all three in MotifBloom <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
  <span>Choose Play all for a 30-second comparison, or listen to one mood at a time.</span>
</div>

**Rhythm.** I adapted 1,037 four-bar phrases from [Notable Musical Patterns](/projects/notable-musical-patterns/) and [counted where notes start](https://github.com/nha6ki/MotifBloom/blob/main/dist/patterns.mjs) across all 4,148 bars. For each new bar, the arranger gives more weight to patterns with a similar note density and use of offbeats. It favors gaps between piano notes for bass accents and short chords.

**Harmony.** When [choosing chords](https://github.com/nha6ki/MotifBloom/blob/main/dist/ensemble.mjs), the arranger gives extra weight to notes the piano holds or plays on strong beats. If a backing note clashes with the piano for too long, it tries a nearby chord tone. It also [checks the bass line](https://github.com/nha6ki/MotifBloom/blob/main/dist/voicing.mjs) across the jump from bar four back to bar one.

<details class="mb-method">
  <summary>Where the melodies came from and how I checked them</summary>
  <p>I extracted 241 phrases from MIDI files and estimated 796 from synthesized previews. Those estimates can differ from the printed scores.</p>
  <p>I <a href="https://github.com/nha6ki/MotifBloom/blob/main/tools/check-scores.mjs">checked all 66,368 melody and mood combinations</a> with a fixed random seed. Across all six stages, every scheduled piano note retained the pitch, timing and duration of the corresponding note in the four-bar preview.</p>
</details>

## How 64 arrangements become four previews

The browser drafts 64 accompaniments as lists of notes and [scores each one](https://github.com/nha6ki/MotifBloom/blob/main/dist/recommend.mjs) for harmony, density, pitch range and rhythm. A busy piano line, for example, scores better with a sparse backing. All of this happens before the browser turns the drafts into sound.

The four best matches can sound alike. MotifBloom picks the first preview from the eight best matches. It then draws from other mood groups, favoring arrangements that differ in instrumentation, drum patterns and the notes used in each bar.

<figure class="mb-ranking">
  <figcaption>Average scores across 1,037 melodies</figcaption>
  <div class="mb-metric">
    <b>Fit to the piano melody</b>
    <div class="mb-value"><span>Fit alone</span><span class="mb-track" aria-hidden="true"><i style="--score:87.75%"></i></span><strong>0.88</strong></div>
    <div class="mb-value"><span>Fit + variety</span><span class="mb-track" aria-hidden="true"><i style="--score:83.87%"></i></span><strong>0.84</strong></div>
  </div>
  <div class="mb-metric">
    <b>Similarity between previews</b>
    <div class="mb-value"><span>Fit alone</span><span class="mb-track" aria-hidden="true"><i style="--score:40.57%"></i></span><strong>0.41</strong></div>
    <div class="mb-value"><span>Fit + variety</span><span class="mb-track" aria-hidden="true"><i style="--score:26.37%"></i></span><strong>0.26</strong></div>
  </div>
  <div class="mb-note">Both scores range from 0 to 1. Higher fit means a closer match to the melody. Lower similarity means more contrast among the four previews.</div>
</figure>

Adding variety reduced similarity for **1,020 of 1,037 melodies**, with a small drop in average fit. These are scores from the arrangement algorithm. A listening test would be needed to measure preference.

<details class="mb-method">
  <summary>How I compared the two selection methods</summary>
  <p>For each melody, I generated 64 drafts of the Leaves stage with the random seed set to 3141. I compared the four highest-scoring drafts with the four previews the app picked. I averaged the four fit scores and the six pairwise similarities in each set, then averaged across melodies. Similarity is the mean of three Jaccard indices, one each for instruments, drum hit positions and pitch classes by bar.</p>
  <p>For <i>Sugar Cane</i>, fit alone picked Sailboat, Way Home, Café and Back Alley. The app picked Sailboat, Cinema, Snowlight and Seaside. Mean fit went from 0.93 to 0.86 and similarity from 0.49 to 0.24. I chose the three listening examples above separately so you can hear the drums enter.</p>
</details>

## Why the flower opens at 1:10

The piano plays the phrase six times, then falls silent for ten seconds. I timed the flower to open on the first beat of the piano’s return. To hear it, choose Snowlight in the [comparison player](/demos/motifbloom/?lang=en&compare=sugar-cane), select **Grow with Snowlight**, then jump to **Bud**.

<figure class="mb-form">
  <figcaption><strong><i>Sugar Cane</i> in Snowlight · 2:30</strong></figcaption>
  <ol class="mb-stages">
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 2.5C13 6 4.5 6 4.5 13.5C4.5 23 19.5 23 19.5 12Q19.5 7 16 2.5ZM11 20C6 13 15 11 16 3"/></svg></span> <b>Seed</b> <span class="mb-when">0:00–0:10</span> <span class="mb-cue">The piano plays the four bars alone.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M11 21Q10 17 12 13C8 14 1 12 2 8C3 4 10 6 12 13C12 6 19 1 21 5C23 9 18 13 12 13Z M12 13Q8 9 6 9M12 13L18 7"/></svg></span> <b>Sprout</b> <span class="mb-when">0:10–0:20</span> <span class="mb-cue">Sustained chords and glassy tones enter.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V10M12 11Q4 11 5 3Q12 4 12 11Q13 4 20 4Q20 10 12 11M12 17Q4 19 2 13Q9 11 12 17Q15 11 22 13Q20 19 12 17"/></svg></span> <b>Leaves</b> <span class="mb-when">0:20–0:30</span> <span class="mb-cue">A low note sounds beneath each chord.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V7M12 20Q5 21 2 16Q9 14 12 20M12 17Q19 18 22 13Q15 12 12 17M12 13Q5 13 3 7Q10 7 12 13M12 10Q18 11 20 5Q14 5 12 10M12 8Q7 6 10 1Q14 4 12 8"/></svg></span> <b>Growth</b> <span class="mb-when">0:30–1:00</span> <span class="mb-cue">The loop plays three times. A second layer of chords enters on the middle pass.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22v-5M12 17C5 15 5 7 12 2C19 7 19 15 12 17ZM12 17Q9 13 3 10Q4 17 12 17Q19 17 21 10Q14 13 12 17ZM10 6Q14 9 14 13M12 19Q9 14 4 15Q6 19 12 19"/></svg></span> <b>Bud</b> <span class="mb-when">1:00–1:10</span> <span class="mb-cue">The piano drops out. The other instruments keep playing.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path transform="rotate(0 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(45 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(90 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(135 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(180 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(225 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(270 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(315 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/></svg></span> <b>Bloom</b> <span class="mb-when">1:10–2:30</span> <span class="mb-cue">The piano returns as the petals open. At 1:35, a glassy tone takes over the melody for two bars.</span></li>
  </ol>
</figure>

On every frame, I use the Web Audio playback position to [calculate how far the flower has opened](https://github.com/nha6ki/MotifBloom/blob/main/dist/season.mjs). The outer petals open over two beats (1.25 seconds). Drag the playhead back across 1:10 and the petals close again.

**Listen again at 2:10.** A second instrument answers the piano in pairs of notes. I trained a small recurrent neural network (GRU) on two-bar exercises. The [arranger](https://github.com/nha6ki/MotifBloom/blob/main/dist/develop.mjs) explores six variations of each two-bar phrase and uses the ending of the best match to shape a reply. It adjusts the reply to fit the chord and looks for space between piano notes.
