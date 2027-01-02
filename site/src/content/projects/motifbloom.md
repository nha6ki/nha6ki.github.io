---
title: "MotifBloom"
categories: ["web"]
cardSummary: "Hear a ten-second piano loop grow into a song as a flower opens."
summary: "Choose a piano phrase and a mood. Hear the ten-second loop grow into a two-and-a-half-minute piece as a flower blooms."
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
imageAlt: "MotifBloom at 1:11 in Sugar Cane, with the Snowlight flower opening above the lake. Six growth stages and a waveform sit below the flower."
links:
  - label: "Live Demo"
    url: "https://nha6ki.github.io/demos/motifbloom/?lang=en"
    icon: "play"
  - label: "GitHub"
    url: "https://github.com/nha6ki/MotifBloom"
    icon: "github"
---

<link rel="stylesheet" href="/projects/motifbloom/figures.css?v=loop-7">

## One melody, three moods

The piano plays the same **14 notes** at the same times in each version of *Sugar Cane*. Listen for the drums as you move from *Snowlight* to *Moonlight* to *Rain*.

<figure class="mb-comparison mb-listen">
  <figcaption><strong>Drums in <i>Sugar Cane</i></strong><span>Leaves · 0:20–0:30</span></figcaption>
  <div class="mb-audition">
    <a href="/demos/motifbloom/?lang=en&amp;compare=sugar-cane">Compare three moods <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
    <span>Select <b>Play all</b> for a 30-second comparison.</span>
  </div>
  <div class="mb-rhythm">
    <div class="mb-guide" aria-hidden="true"><span>Mood</span><div><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div><span>Hits</span></div>
    <div class="mb-groove" role="img" aria-label="Snowlight. Long, glassy chords. No drums.">
      <div class="mb-voice"><b>Snowlight</b><span>Glassy chords, no drums</span></div>
      <div class="mb-dots" aria-hidden="true"></div>
      <strong>0</strong>
    </div>
    <div class="mb-groove" role="img" aria-label="Moonlight. Electric piano and clarinet. Two drum hits in bars one and three, three in bars two and four.">
      <div class="mb-voice"><b>Moonlight</b><span>Clarinet and a sparse beat</span></div>
      <div class="mb-dots" aria-hidden="true"><i style="grid-column:1"></i><i style="grid-column:9"></i><i style="grid-column:17"></i><i style="grid-column:25"></i><i style="grid-column:31"></i><i style="grid-column:33"></i><i style="grid-column:41"></i><i style="grid-column:49"></i><i style="grid-column:57"></i><i style="grid-column:63"></i></div>
      <strong>10</strong>
    </div>
    <div class="mb-groove" role="img" aria-label="Rain. Vibraphone and a brisk hi-hat. Thirteen drum hits per bar, with a shifting kick drum.">
      <div class="mb-voice"><b>Rain</b><span>Vibraphone and fast hi-hats</span></div>
      <div class="mb-dots" aria-hidden="true"><i style="grid-column:1" class="mb-double"></i><i style="grid-column:3"></i><i style="grid-column:4"></i><i style="grid-column:5"></i><i style="grid-column:7" class="mb-double"></i><i style="grid-column:9"></i><i style="grid-column:11"></i><i style="grid-column:12"></i><i style="grid-column:13"></i><i style="grid-column:15"></i><i style="grid-column:16"></i><i style="grid-column:17" class="mb-double"></i><i style="grid-column:19"></i><i style="grid-column:20"></i><i style="grid-column:21"></i><i style="grid-column:23"></i><i style="grid-column:25"></i><i style="grid-column:27"></i><i style="grid-column:28" class="mb-double"></i><i style="grid-column:29"></i><i style="grid-column:31"></i><i style="grid-column:32"></i><i style="grid-column:33" class="mb-double"></i><i style="grid-column:35"></i><i style="grid-column:36"></i><i style="grid-column:37"></i><i style="grid-column:39" class="mb-double"></i><i style="grid-column:41"></i><i style="grid-column:43"></i><i style="grid-column:44"></i><i style="grid-column:45"></i><i style="grid-column:47"></i><i style="grid-column:48"></i><i style="grid-column:49" class="mb-double"></i><i style="grid-column:51"></i><i style="grid-column:52"></i><i style="grid-column:53"></i><i style="grid-column:55"></i><i style="grid-column:57"></i><i style="grid-column:59"></i><i style="grid-column:60" class="mb-double"></i><i style="grid-column:61"></i><i style="grid-column:63"></i><i style="grid-column:64"></i></div>
      <strong>52</strong>
    </div>
  </div>
  <div class="mb-note">Each dot marks a drum hit. Stacked dots mark two hits at nearly the same time.</div>
</figure>

## How the accompaniment fits the melody

MotifBloom offers two piano phrases from a collection of 1,037 four-bar loops adapted from [Notable Musical Patterns](/projects/notable-musical-patterns/). Your browser drafts an arrangement of the phrase you choose for each of **64 moods**.

**Mood.** Each mood sets the instruments, playing style, rhythm and available chords in advance. In *Snowlight*, the notes of each chord enter one by one and linger. In *Rain*, a vibraphone accents the first, fourth and seventh of eight pulses.

**Harmony.** MotifBloom favors chords that support long notes and strong beats. To keep the loop smooth, it checks the bass movement between all four chords, including the return from bar 4 to bar 1.

**Two-note replies.** In bars 2 and 4, another instrument answers the piano with two notes from the chord. MotifBloom counts where notes start and how far they rise or fall across the collection. It favors patterns from rhythmically similar bars and places replies in gaps between piano notes.

**Four previews.** MotifBloom favors sparse backing for a busy melody. To avoid four similar suggestions, it also compares instruments, drum patterns and harmony, drawing one preview each from four of the eight mood groups.

## How the loop grows

The backing from your preview holds the piece together as instruments trade roles. Switch loops to see what changes when the piano drops out.

<figure class="mb-comparison mb-score">
  <figcaption><strong>Compare three loops</strong><span><i>Sugar Cane</i> · Snowlight</span></figcaption>
  <fieldset class="mb-switch">
    <legend>Compare ten-second excerpts</legend>
    <input id="mb-growth" type="radio" name="mb-section" aria-describedby="mb-growth-desc" checked><label for="mb-growth">Growth <span>0:50–1:00</span></label>
    <input id="mb-bud" type="radio" name="mb-section" aria-describedby="mb-bud-desc"><label for="mb-bud">Bud <span>1:00–1:10</span></label>
    <input id="mb-bloom" type="radio" name="mb-section" aria-describedby="mb-bloom-desc"><label for="mb-bloom">Bloom <span>1:10–1:20</span></label>
  <div class="mb-staff" aria-hidden="true">
    <div class="mb-count"><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div>
    <b class="mb-piano">Piano</b><div class="mb-lane mb-piano"><svg viewBox="0 0 1000 97" width="1000" height="97" preserveAspectRatio="none" aria-hidden="true"><rect x="162.564" y="54" width="59.4" height="7" rx="4"/><rect x="224.412" y="81" width="49.5" height="7" rx="4"/><rect x="277.171" y="66" width="54.4" height="7" rx="4"/><rect x="334.086" y="54" width="49.5" height="7" rx="4"/><rect x="386.146" y="45" width="54.4" height="7" rx="4"/><rect x="443.507" y="30" width="54.4" height="7" rx="4"/><rect x="500" y="18" width="49.5" height="7" rx="4"/><rect x="552.568" y="9" width="59.1" height="7" rx="4"/><rect x="667.652" y="9" width="54.4" height="7" rx="4"/><rect x="724.045" y="15" width="49.5" height="7" rx="4"/><rect x="777.152" y="24" width="54.4" height="7" rx="4"/><rect x="834.223" y="33" width="54.4" height="7" rx="4"/><rect x="890.756" y="39" width="49.5" height="7" rx="4"/><rect x="942.995" y="45" width="54.4" height="7" rx="4"/></svg></div>
    <b class="mb-other">Chords</b><div class="mb-lane mb-other"><svg viewBox="0 0 1000 106" width="1000" height="106" preserveAspectRatio="none" aria-hidden="true"><rect x="2.5" y="90" width="236.2" height="7" rx="4"/><rect x="5.937" y="69" width="236.2" height="7" rx="4"/><rect x="9.375" y="54" width="236.2" height="7" rx="4"/><rect x="12.813" y="33" width="236.2" height="7" rx="4"/><rect x="252.5" y="66" width="236.2" height="7" rx="4"/><rect x="255.937" y="45" width="236.2" height="7" rx="4"/><rect x="259.375" y="30" width="236.2" height="7" rx="4"/><rect x="262.813" y="9" width="236.2" height="7" rx="4"/><rect x="502.5" y="66" width="236.2" height="7" rx="4"/><rect x="505.937" y="45" width="236.2" height="7" rx="4"/><rect x="509.375" y="30" width="236.2" height="7" rx="4"/><rect x="512.813" y="9" width="236.2" height="7" rx="4"/><rect x="752.5" y="81" width="236.2" height="7" rx="4"/><rect x="755.937" y="60" width="236.2" height="7" rx="4"/><rect x="759.375" y="45" width="236.2" height="7" rx="4"/><rect x="762.813" y="24" width="236.2" height="7" rx="4"/></svg></div>
    <b class="mb-answer">Replies</b><div class="mb-lane mb-answer"><svg viewBox="0 0 1000 46" width="1000" height="46" preserveAspectRatio="none" aria-hidden="true"><rect x="312.5" y="9" width="41.875" height="7" rx="4"/><rect x="470.125" y="30" width="41.875" height="7" rx="4"/><rect x="812.5" y="9" width="41.875" height="7" rx="4"/><rect x="970.125" y="24" width="29.875" height="7" rx="4"/></svg></div>
  </div>
  <div class="mb-transition" aria-live="polite">
    <span id="mb-growth-desc">The piano climbs over a steady chord in bars 2 and 3. The replies enter in bars 2 and 4.</span>
    <span id="mb-bud-desc">The piano falls silent. The same replies now stand out over the chords.</span>
    <span id="mb-bloom-desc">The piano returns over the same chords. The replies pause for this loop.</span>
  </div>
  </fieldset>
  <div class="mb-note">Read left to right. Within each row, height shows pitch and length shows duration.</div>
</figure>

To hear all three loops, select **Snowlight** in the [player](/demos/motifbloom/?lang=en&compare=sugar-cane), choose **Grow with Snowlight** and skip to **0:50**.

<figure class="mb-form">
  <figcaption><strong>Six stages of <i>Sugar Cane</i></strong><span>Snowlight · 2:30</span></figcaption>
  <ol class="mb-stages">
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 2.5C13 6 4.5 6 4.5 13.5C4.5 23 19.5 23 19.5 12Q19.5 7 16 2.5ZM11 20C6 13 15 11 16 3"/></svg></span> <b>Seed</b> <span class="mb-when">0:00–0:10</span> <span class="mb-cue">The piano introduces the melody.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M11 21Q10 17 12 13C8 14 1 12 2 8C3 4 10 6 12 13C12 6 19 1 21 5C23 9 18 13 12 13Z M12 13Q8 9 6 9M12 13L18 7"/></svg></span> <b>Sprout</b> <span class="mb-when">0:10–0:20</span> <span class="mb-cue">Long chords enter beneath the piano.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V10M12 11Q4 11 5 3Q12 4 12 11Q13 4 20 4Q20 10 12 11M12 17Q4 19 2 13Q9 11 12 17Q15 11 22 13Q20 19 12 17"/></svg></span> <b>Leaves</b> <span class="mb-when">0:20–0:30</span> <span class="mb-cue">The bass joins. This is the loop you previewed.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V7M12 20Q5 21 2 16Q9 14 12 20M12 17Q19 18 22 13Q15 12 12 17M12 13Q5 13 3 7Q10 7 12 13M12 10Q18 11 20 5Q14 5 12 10M12 8Q7 6 10 1Q14 4 12 8"/></svg></span> <b>Growth</b> <span class="mb-when">0:30–1:00</span> <span class="mb-cue">One two-note reply enters, then a second.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22v-5M12 17C5 15 5 7 12 2C19 7 19 15 12 17ZM12 17Q9 13 3 10Q4 17 12 17Q19 17 21 10Q14 13 12 17ZM10 6Q14 9 14 13M12 19Q9 14 4 15Q6 19 12 19"/></svg></span> <b>Bud</b> <span class="mb-when">1:00–1:10</span> <span class="mb-cue">The replies take the lead over the same backing.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path transform="rotate(0 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(45 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(90 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(135 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(180 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(225 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(270 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(315 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/></svg></span> <b>Bloom</b> <span class="mb-when">1:10–2:30</span> <span class="mb-cue">The piano returns, trades phrases with another instrument and gives way to a two-bar ending.</span></li>
  </ol>
</figure>

The flower follows the playback clock. At **1:10**, the petals start to open on the first beat of *Bloom*. The piano returns about 1.6 seconds later because *Sugar Cane* begins with a rest.
