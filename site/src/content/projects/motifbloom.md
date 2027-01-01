---
title: "MotifBloom"
categories: ["web", "ai"]
cardSummary: "Choose a four-bar melody and hear it grow into a song as a flower opens."
summary: "I built MotifBloom to see how much a piece could change while keeping a four-bar piano loop recognizable. Choose a melody and a mood, then watch a flower grow in time with the music."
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

<link rel="stylesheet" href="/projects/motifbloom/figures.css?v=trio1">

## When the piano returns

In the first minute, you hear the same piano phrase six times. Then the piano drops out. I timed the flower to open on the first beat of the piano’s return. To hear the transition, start a song in the demo and jump to **Bud**.

<figure class="mb-form">
  <figcaption><strong>How <i>Sugar Cane</i> unfolds in Snowlight</strong></figcaption>
  <ol class="mb-stages">
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 2.5C13 6 4.5 6 4.5 13.5C4.5 23 19.5 23 19.5 12Q19.5 7 16 2.5ZM11 20C6 13 15 11 16 3"/></svg></span> <b>Seed</b> <span class="mb-when">0:00–0:10</span> <span class="mb-cue">The piano plays the four bars alone.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M11 21Q10 17 12 13C8 14 1 12 2 8C3 4 10 6 12 13C12 6 19 1 21 5C23 9 18 13 12 13Z M12 13Q8 9 6 9M12 13L18 7"/></svg></span> <b>Sprout</b> <span class="mb-when">0:10–0:20</span> <span class="mb-cue">Sustained chords and glassy tones enter.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V10M12 11Q4 11 5 3Q12 4 12 11Q13 4 20 4Q20 10 12 11M12 17Q4 19 2 13Q9 11 12 17Q15 11 22 13Q20 19 12 17"/></svg></span> <b>Leaves</b> <span class="mb-when">0:20–0:30</span> <span class="mb-cue">A low note sounds beneath each chord.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V7M12 20Q5 21 2 16Q9 14 12 20M12 17Q19 18 22 13Q15 12 12 17M12 13Q5 13 3 7Q10 7 12 13M12 10Q18 11 20 5Q14 5 12 10M12 8Q7 6 10 1Q14 4 12 8"/></svg></span> <b>Growth</b> <span class="mb-when">0:30–1:00</span> <span class="mb-cue">The phrase repeats three times. An extra layer of chords enters on the second pass.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22v-5M12 17C5 15 5 7 12 2C19 7 19 15 12 17ZM12 17Q9 13 3 10Q4 17 12 17Q19 17 21 10Q14 13 12 17ZM10 6Q14 9 14 13M12 19Q9 14 4 15Q6 19 12 19"/></svg></span> <b>Bud</b> <span class="mb-when">1:00–1:10</span> <span class="mb-cue">The piano drops out. The other instruments keep playing.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path transform="rotate(0 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(45 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(90 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(135 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(180 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(225 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(270 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(315 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/></svg></span> <b>Bloom</b> <span class="mb-when">1:10–2:30</span> <span class="mb-cue">The petals open as the piano returns. At 1:35, another instrument takes the melody for two bars.</span></li>
  </ol>
</figure>

The [animation](https://github.com/nha6ki/MotifBloom/blob/main/dist/season.mjs) reads the Web Audio playback position on each frame. The outer petals open over two beats. Drag the playhead back across **1:10** and the flower closes again.

## The same four bars in three moods

The screenshot shows *Sugar Cane* in Snowlight. I arranged the same ten seconds in Moonlight and Rain, keeping the random seed fixed. All **14 piano notes** stay the same, but the drums go from silence in Snowlight to **52 hits** in Rain.

<figure class="mb-comparison">
  <figcaption><strong>Note starts and drum hits in <i>Sugar Cane</i></strong> <span>Leaves · 0:20–0:30</span></figcaption>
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
  <div class="mb-note">Each note in a chord counts separately. Longer bars mean more notes and hits, regardless of volume.</div>
</figure>

<div class="mb-audition">
  <a href="/demos/motifbloom/?lang=en&amp;compare=sugar-cane">Compare all three in MotifBloom <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
  <span>Play all 30 seconds or listen to each mood separately.</span>
</div>

## How the arrangement takes shape

I adapted **1,037 four-bar phrases** from material I collected for [Notable Musical Patterns](/projects/notable-musical-patterns/). I extracted 241 from MIDI files and estimated 796 from synthesized previews. The estimates can differ from the printed scores.

**Finding space for the melody.** I [measured where notes begin](https://github.com/nha6ki/MotifBloom/blob/main/dist/patterns.mjs) across all 4,148 bars. The arranger uses bars with a similar rhythm to suggest places for bass notes and chord accents. It favors gaps between piano notes and [chooses chords](https://github.com/nha6ki/MotifBloom/blob/main/dist/ensemble.mjs) that support the notes the piano holds longest.

**Choosing four previews.** The browser drafts all 64 accompaniments as lists of notes. It [ranks them](https://github.com/nha6ki/MotifBloom/blob/main/dist/recommend.mjs) before rendering any audio. For a busy piano line, the ranking favors sparser backing. The first four previews balance that fit with variety in instruments, chords and rhythms.

**Answering the piano.** Listen for the two-note replies between **2:10 and 2:20**. I trained a small recurrent neural network on a separate set of two-bar exercises. The [arranger](https://github.com/nha6ki/MotifBloom/blob/main/dist/develop.mjs) uses the model to explore six variations of each two-bar phrase, then draws a reply from the ending of the best match. It fits the reply to the chord and looks for a gap in the piano line.

**Preserving the theme.** I [tested all 66,368 combinations](https://github.com/nha6ki/MotifBloom/blob/main/tools/check-scores.mjs) of melody and mood with a fixed random seed. Across all six stages, every scheduled piano note matched the original four bars in pitch, timing and duration.
