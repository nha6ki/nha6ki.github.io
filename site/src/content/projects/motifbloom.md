---
title: "MotifBloom"
categories: ["web"]
cardSummary: "Choose a four-bar melody and hear it grow into a song as a flower opens."
summary: "How do you turn ten seconds of piano into a two-and-a-half-minute piece without losing the loop? In MotifBloom, you choose a melody and a mood. The accompaniment grows around that choice as a single flower opens."
date: "2027-01"
technologies:
  - JavaScript
  - Web Audio API
  - Web Workers
  - Canvas
  - Statistical music generation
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

<link rel="stylesheet" href="/projects/motifbloom/figures.css?v=generation3">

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

### Choosing chords that lead back to the start

I adapted **1,037 excerpts** from [Notable Musical Patterns](/projects/notable-musical-patterns/) into four-bar piano loops. At 96 beats per minute, each lasts ten seconds. The arranger keeps the piano’s pitches, timing and note lengths, including the rest at the start of *Sugar Cane*.

**Harmony.** A chord scores well when it supports notes the piano holds or plays on strong beats. I keep several close candidates and [score the four bars together](https://github.com/nha6ki/MotifBloom/blob/main/dist/ensemble.mjs). The bass has to travel from the fourth chord back to the first every ten seconds, so that last move counts just as much as the other three.

**Rhythm.** I [count where notes start](https://github.com/nha6ki/MotifBloom/blob/main/dist/patterns.mjs) across 4,148 bars. To place a bass accent, the arranger favors positions common in bars with similar note density and offbeats. It gives less weight to positions the piano already occupies. Each mood gives these choices a different sound. In Rain, the vibraphone accents a repeating pattern of **3 + 3 + 2**.

<details class="mb-method">
  <summary>What comes from the catalogue and what I wrote</summary>
  <p>I extracted 241 phrases from MIDI files and estimated 796 from synthesized previews. Those estimates can differ from the printed scores. Several excerpts can come from the same work.</p>
  <p>The catalogue supplies rhythmic frequencies and the sizes and directions of melodic steps. I designed the instrument parts, chord choices and rules for adding or thinning layers. The browser saves the four-bar plan so the preview and the full piece use the same decisions.</p>
</details>

## How 64 arrangements become four previews

The browser drafts 64 accompaniments as lists of notes and [scores each one](https://github.com/nha6ki/MotifBloom/blob/main/dist/recommend.mjs) for harmony, density, pitch range and rhythm. A busy piano line, for example, scores better with a sparse backing. All of this happens before the browser turns the drafts into sound.

The four best matches can sound alike. MotifBloom picks the first preview from the eight best matches. It then draws from other mood groups, favoring arrangements that differ in instrumentation, drum patterns and the notes used in each bar.

<figure class="mb-ranking">
  <figcaption>Average scores across 1,037 melodies</figcaption>
  <div class="mb-metric">
    <b>Fit to the piano melody</b>
    <div class="mb-value"><span>Fit alone</span><span class="mb-track" aria-hidden="true"><i style="--score:87.69%"></i></span><strong>0.88</strong></div>
    <div class="mb-value"><span>Fit + variety</span><span class="mb-track" aria-hidden="true"><i style="--score:83.85%"></i></span><strong>0.84</strong></div>
  </div>
  <div class="mb-metric">
    <b>Similarity between previews</b>
    <div class="mb-value"><span>Fit alone</span><span class="mb-track" aria-hidden="true"><i style="--score:40.42%"></i></span><strong>0.40</strong></div>
    <div class="mb-value"><span>Fit + variety</span><span class="mb-track" aria-hidden="true"><i style="--score:26.15%"></i></span><strong>0.26</strong></div>
  </div>
  <div class="mb-note">Both scores range from 0 to 1. Higher fit means a closer match to the melody. Lower similarity means more contrast among the four previews.</div>
</figure>

Adding variety reduced similarity for **1,024 of 1,037 melodies**, with a small drop in average fit. These are scores from the arrangement algorithm. A listening test would be needed to measure preference.

<details class="mb-method">
  <summary>How I compared the two selection methods</summary>
  <p>For each melody, I generated 64 drafts of the Leaves stage with the random seed set to 3141. I <a href="https://github.com/nha6ki/MotifBloom/blob/main/tools/check-previews.mjs">compared the four highest-scoring drafts</a> with the four previews the app picked. I averaged the four fit scores and the six pairwise similarities in each set, then averaged across melodies. Similarity is the mean of three Jaccard indices, one each for instruments, drum hit positions and pitch classes by bar.</p>
  <p>For <i>Sugar Cane</i>, fit alone picked Sailboat, Way Home, Café and Back Alley. The app picked Sailboat, Cinema, Snowlight and Seaside. Mean fit went from 0.93 to 0.86 and similarity from 0.49 to 0.24. I chose the three listening examples above separately so you can hear the drums enter.</p>
</details>

## How the music and the flower grow together

The arrangement you preview is the **Leaves** stage. I keep those four bars of backing through Growth, Bud and the first seven passes of Bloom. Listen for what happens at **1:00**. The piano falls silent for ten seconds, and the short phrases it was trading with the other instruments take the lead.

To hear this in *Sugar Cane*, choose **Snowlight** in the [comparison player](/demos/motifbloom/?lang=en&compare=sugar-cane), select **Grow with Snowlight**, then jump to **Growth**.

<figure class="mb-form">
  <figcaption><strong><i>Sugar Cane</i> in Snowlight · 2:30</strong></figcaption>
  <ol class="mb-stages">
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 2.5C13 6 4.5 6 4.5 13.5C4.5 23 19.5 23 19.5 12Q19.5 7 16 2.5ZM11 20C6 13 15 11 16 3"/></svg></span> <b>Seed</b> <span class="mb-when">0:00–0:10</span> <span class="mb-cue">The piano plays the four bars alone.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M11 21Q10 17 12 13C8 14 1 12 2 8C3 4 10 6 12 13C12 6 19 1 21 5C23 9 18 13 12 13Z M12 13Q8 9 6 9M12 13L18 7"/></svg></span> <b>Sprout</b> <span class="mb-when">0:10–0:20</span> <span class="mb-cue">Sustained chords and glassy tones enter.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V10M12 11Q4 11 5 3Q12 4 12 11Q13 4 20 4Q20 10 12 11M12 17Q4 19 2 13Q9 11 12 17Q15 11 22 13Q20 19 12 17"/></svg></span> <b>Leaves</b> <span class="mb-when">0:20–0:30</span> <span class="mb-cue">A low note sounds beneath each chord.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V7M12 20Q5 21 2 16Q9 14 12 20M12 17Q19 18 22 13Q15 12 12 17M12 13Q5 13 3 7Q10 7 12 13M12 10Q18 11 20 5Q14 5 12 10M12 8Q7 6 10 1Q14 4 12 8"/></svg></span> <b>Growth</b> <span class="mb-when">0:30–1:00</span> <span class="mb-cue">A sustained layer enters. One two-note reply joins on the second pass, then two on the third.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22v-5M12 17C5 15 5 7 12 2C19 7 19 15 12 17ZM12 17Q9 13 3 10Q4 17 12 17Q19 17 21 10Q14 13 12 17ZM10 6Q14 9 14 13M12 19Q9 14 4 15Q6 19 12 19"/></svg></span> <b>Bud</b> <span class="mb-when">1:00–1:10</span> <span class="mb-cue">The piano drops out. Both replies continue over the same backing.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path transform="rotate(0 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(45 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(90 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(135 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(180 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(225 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(270 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(315 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/></svg></span> <b>Bloom</b> <span class="mb-when">1:10–2:30</span> <span class="mb-cue">The petals open. The piano comes back in at about 1:11.6.</span></li>
  </ol>
</figure>

### A four-note thread through the piece

Each reply has two notes. I look for gaps between piano attacks in bars two and four, then choose pairs of chord tones. I favor [melodic steps common in similar bars](https://github.com/nha6ki/MotifBloom/blob/main/dist/patterns.mjs) and reduce the weight of pitches that rub against a sustained piano note. The same two replies return at **2:10**, as the piano recedes.

<figure class="mb-comparison mb-replies">
  <figcaption><strong>Two replies in <i>Sugar Cane</i> · Snowlight</strong> <span>Bloom · 2:10–2:20</span></figcaption>
  <div class="mb-legend" aria-hidden="true"><span class="mb-piano">Piano</span><span class="mb-other">Reply</span></div>
  <div class="mb-timing" role="img" aria-label="The piano plays 2, 4, 4 and 4 notes across four bars. In bars 2 and 4, a glassy instrument adds two notes between piano attacks. Each reply starts at least 0.21 seconds from the nearest piano attack.">
    <div class="mb-bars"><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div>
    <div class="mb-onsets">
      <div class="mb-piano"><i style="left:16.256%"></i><i style="left:22.441%"></i><i style="left:27.717%"></i><i style="left:33.409%"></i><i style="left:38.615%"></i><i style="left:44.351%"></i><i style="left:50%"></i><i style="left:55.257%"></i><i style="left:66.765%"></i><i style="left:72.405%"></i><i style="left:77.715%"></i><i style="left:83.422%"></i><i style="left:89.076%"></i><i style="left:94.299%"></i></div>
      <div class="mb-other"><i style="left:31.25%"></i><i style="left:47.013%"></i><i style="left:81.25%"></i><i style="left:97.013%"></i></div>
    </div>
    <div class="mb-scale"><span>2:10</span><span>2:15</span><span>2:20</span></div>
  </div>
  <div class="mb-note">Each mark shows when a note starts. Only the piano and the two replies are shown.</div>
</figure>

The closest two attacks in this example are just over 0.21 seconds apart. The instruments can still ring together. I soften a reply when it overlaps the piano and let the last reply in Bud ring longer if it would leave a gap before Bloom.

### Opening the flower on the beat

A [Web Worker](https://github.com/nha6ki/MotifBloom/blob/main/dist/render.mjs) renders each stage as stereo audio. Web Audio starts the next stage on the beat while the previous notes fade. The browser draws each frame from the [same playback clock](https://github.com/nha6ki/MotifBloom/blob/main/dist/season.mjs). Drag the playhead back across **1:10** and the petals close again.

In *Sugar Cane*, the flower starts to open about **1.6 seconds before the first returning piano note**. That gap comes from the rest at the beginning of the melody. The backing keeps time while the outer petals open over two beats.

<details class="mb-method">
  <summary>How I checked the loop and the transition</summary>
  <p>I <a href="https://github.com/nha6ki/MotifBloom/blob/main/tools/check-loop.mjs">checked all 66,368 melody and mood combinations</a> at a fixed random seed. Each of the eleven full passes after Leaves kept every backing note’s instrument, pitch, start time, duration and stereo position. The volume could change and new parts could enter. The last pass has its own two-bar ending.</p>
  <p>I also <a href="https://github.com/nha6ki/MotifBloom/blob/main/tools/check-mix.mjs">measured 88 arrangements</a> before and after adjusting the mix. I compared the half-second before Bloom with the half-second after it. The number of transitions with a loudness change over 3 LU fell from 27 to 10. I used these examples to tune the mix. Listener preferences remain untested.</p>
</details>
