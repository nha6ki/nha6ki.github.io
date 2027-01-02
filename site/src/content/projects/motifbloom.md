---
title: "MotifBloom"
categories: ["web"]
cardSummary: "Grow a song from a ten-second piano loop."
summary: "Choose a piano melody and a mood. MotifBloom turns the ten-second loop into a two-and-a-half-minute piece, adding instruments as a flower grows."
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

<link rel="stylesheet" href="/projects/motifbloom/figures.css?v=sugar-cane-6">

## How the 64 moods were designed

Each mood has its own arrangement rules, written in advance. They specify which instruments play, which chords to consider, how to play each chord and which beats to accent. The mood picker organizes them into eight groups of eight.

Two moods in **Weather** show how this works. In *Snowlight*, the notes of each chord enter one by one and linger. In *Rain*, a vibraphone plays over a quick hi-hat pattern. Count eight pulses and listen for the vibraphone on **1, 4 and 7**.

<figure class="mb-comparison mb-listen">
  <figcaption><strong>One melody, three moods</strong><span><i>Sugar Cane</i> · 0:20–0:30</span></figcaption>
  <p>The piano plays the same 14 notes each time. Listen for how the drum pattern changes.</p>
  <div class="mb-rhythm">
    <div class="mb-guide" aria-hidden="true"><span>Listen for</span><div><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div><span>Hits</span></div>
    <div class="mb-groove" role="img" aria-label="Snowlight. Long, glassy chords. No drums.">
      <div class="mb-voice"><b>Snowlight</b><span>Long, glassy chords</span></div>
      <div class="mb-dots" aria-hidden="true"></div>
      <strong>0</strong>
    </div>
    <div class="mb-groove" role="img" aria-label="Moonlight. Electric piano and clarinet. Two drum hits in bars one and three, three in bars two and four.">
      <div class="mb-voice"><b>Moonlight</b><span>Electric piano and clarinet</span></div>
      <div class="mb-dots" aria-hidden="true"><i style="grid-column:1"></i><i style="grid-column:9"></i><i style="grid-column:17"></i><i style="grid-column:25"></i><i style="grid-column:31"></i><i style="grid-column:33"></i><i style="grid-column:41"></i><i style="grid-column:49"></i><i style="grid-column:57"></i><i style="grid-column:63"></i></div>
      <strong>10</strong>
    </div>
    <div class="mb-groove" role="img" aria-label="Rain. Vibraphone and a brisk hi-hat. Thirteen drum hits per bar, with a shifting kick drum.">
      <div class="mb-voice"><b>Rain</b><span>Vibraphone and a brisk hi-hat</span></div>
      <div class="mb-dots" aria-hidden="true"><i style="grid-column:1" class="mb-double"></i><i style="grid-column:3"></i><i style="grid-column:4"></i><i style="grid-column:5"></i><i style="grid-column:7" class="mb-double"></i><i style="grid-column:9"></i><i style="grid-column:11"></i><i style="grid-column:12"></i><i style="grid-column:13"></i><i style="grid-column:15"></i><i style="grid-column:16"></i><i style="grid-column:17" class="mb-double"></i><i style="grid-column:19"></i><i style="grid-column:20"></i><i style="grid-column:21"></i><i style="grid-column:23"></i><i style="grid-column:25"></i><i style="grid-column:27"></i><i style="grid-column:28" class="mb-double"></i><i style="grid-column:29"></i><i style="grid-column:31"></i><i style="grid-column:32"></i><i style="grid-column:33" class="mb-double"></i><i style="grid-column:35"></i><i style="grid-column:36"></i><i style="grid-column:37"></i><i style="grid-column:39" class="mb-double"></i><i style="grid-column:41"></i><i style="grid-column:43"></i><i style="grid-column:44"></i><i style="grid-column:45"></i><i style="grid-column:47"></i><i style="grid-column:48"></i><i style="grid-column:49" class="mb-double"></i><i style="grid-column:51"></i><i style="grid-column:52"></i><i style="grid-column:53"></i><i style="grid-column:55"></i><i style="grid-column:57"></i><i style="grid-column:59"></i><i style="grid-column:60" class="mb-double"></i><i style="grid-column:61"></i><i style="grid-column:63"></i><i style="grid-column:64"></i></div>
      <strong>52</strong>
    </div>
  </div>
  <div class="mb-note">Each dot marks a drum hit. Stacked dots show two hits at or near the same instant.</div>
  <div class="mb-audition">
    <a href="/demos/motifbloom/?lang=en&amp;compare=sugar-cane">Compare three moods <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
    <span>Choose <b>Play all</b> to hear the rows in order (30 seconds).</span>
  </div>
</figure>

## How the accompaniment takes shape

When you choose a four-bar melody, MotifBloom writes an accompaniment for each mood. The mood sets the instruments and basic rhythm. The melody guides the choice of chords and short replies.

<figure class="mb-comparison mb-score">
  <figcaption><strong><i>Sugar Cane</i> · Snowlight</strong><span>Growth · 0:50–1:00</span></figcaption>
  <div class="mb-staff" role="img" aria-label="Four bars of Snowlight. The piano plays two notes in the first bar and four in each remaining bar. The chords in bars two and three are identical. Two short notes answer the piano in bar two and two more in bar four.">
    <div class="mb-count"><span>Bar 1</span><span>Bar 2</span><span>Bar 3</span><span>Bar 4</span></div>
    <b class="mb-piano">Piano</b><div class="mb-lane mb-piano"><svg viewBox="0 0 1000 97" width="1000" height="97" preserveAspectRatio="none" aria-hidden="true"><rect x="162.564" y="54" width="59.4" height="7" rx="4"/><rect x="224.412" y="81" width="49.5" height="7" rx="4"/><rect x="277.171" y="66" width="54.4" height="7" rx="4"/><rect x="334.086" y="54" width="49.5" height="7" rx="4"/><rect x="386.146" y="45" width="54.4" height="7" rx="4"/><rect x="443.507" y="30" width="54.4" height="7" rx="4"/><rect x="500" y="18" width="49.5" height="7" rx="4"/><rect x="552.568" y="9" width="59.1" height="7" rx="4"/><rect x="667.652" y="9" width="54.4" height="7" rx="4"/><rect x="724.045" y="15" width="49.5" height="7" rx="4"/><rect x="777.152" y="24" width="54.4" height="7" rx="4"/><rect x="834.223" y="33" width="54.4" height="7" rx="4"/><rect x="890.756" y="39" width="49.5" height="7" rx="4"/><rect x="942.995" y="45" width="54.4" height="7" rx="4"/></svg></div>
    <b class="mb-other">Chords</b><div class="mb-lane mb-other"><svg viewBox="0 0 1000 106" width="1000" height="106" preserveAspectRatio="none" aria-hidden="true"><rect x="2.5" y="90" width="236.2" height="7" rx="4"/><rect x="5.937" y="69" width="236.2" height="7" rx="4"/><rect x="9.375" y="54" width="236.2" height="7" rx="4"/><rect x="12.813" y="33" width="236.2" height="7" rx="4"/><rect x="252.5" y="66" width="236.2" height="7" rx="4"/><rect x="255.937" y="45" width="236.2" height="7" rx="4"/><rect x="259.375" y="30" width="236.2" height="7" rx="4"/><rect x="262.813" y="9" width="236.2" height="7" rx="4"/><rect x="502.5" y="66" width="236.2" height="7" rx="4"/><rect x="505.937" y="45" width="236.2" height="7" rx="4"/><rect x="509.375" y="30" width="236.2" height="7" rx="4"/><rect x="512.813" y="9" width="236.2" height="7" rx="4"/><rect x="752.5" y="81" width="236.2" height="7" rx="4"/><rect x="755.937" y="60" width="236.2" height="7" rx="4"/><rect x="759.375" y="45" width="236.2" height="7" rx="4"/><rect x="762.813" y="24" width="236.2" height="7" rx="4"/></svg></div>
    <b class="mb-answer">Replies</b><div class="mb-lane mb-answer"><svg viewBox="0 0 1000 46" width="1000" height="46" preserveAspectRatio="none" aria-hidden="true"><rect x="312.5" y="9" width="41.875" height="7" rx="4"/><rect x="470.125" y="30" width="41.875" height="7" rx="4"/><rect x="812.5" y="9" width="41.875" height="7" rx="4"/><rect x="970.125" y="24" width="29.875" height="7" rx="4"/></svg></div>
  </div>
  <div class="mb-note">Read left to right. Each line is a note. Within each row, its height shows pitch and its length shows duration.</div>
</figure>

**Piano.** The melody keeps its original notes and timing. Compare bars 2 and 3. The piano moves higher, but the chord beneath it stays the same.

**Chords.** MotifBloom favors chords that contain the notes the piano holds longest or plays on strong beats. It compares four-bar sequences to keep the bass moving smoothly, even when bar 4 loops back to bar 1.

**Replies.** In bars 2 and 4, a second instrument answers the piano with two notes from the current chord. Both replies start on the same note, but the first drops farther.

**Which two notes?** MotifBloom measures where notes start and how far they rise or fall in 1,037 four-bar excerpts from [Notable Musical Patterns](/projects/notable-musical-patterns/). It favors pitch changes common in bars with a similar rhythm. It uses the timing patterns to place bass accents and looks for gaps between piano notes for the replies.

## From loop to full piece

MotifBloom suggests **four contrasting arrangements** that suit the melody. For a busy piano part, it favors a sparser backing. The arrangement you pick stays with the song as different instruments take the lead.

In the [player](/demos/motifbloom/?lang=en&compare=sugar-cane), choose **Snowlight**, then **Grow with Snowlight**. Jump to **0:50** to follow the three rows above. At **1:00**, listen for the same two replies without the piano.

<figure class="mb-form">
  <figcaption><strong><i>Sugar Cane</i> · Snowlight</strong></figcaption>
  <ol class="mb-stages">
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 2.5C13 6 4.5 6 4.5 13.5C4.5 23 19.5 23 19.5 12Q19.5 7 16 2.5ZM11 20C6 13 15 11 16 3"/></svg></span> <b>Seed</b> <span class="mb-when">0:00–0:10</span> <span class="mb-cue">The piano plays alone.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M11 21Q10 17 12 13C8 14 1 12 2 8C3 4 10 6 12 13C12 6 19 1 21 5C23 9 18 13 12 13Z M12 13Q8 9 6 9M12 13L18 7"/></svg></span> <b>Sprout</b> <span class="mb-when">0:10–0:20</span> <span class="mb-cue">Soft chords enter.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V10M12 11Q4 11 5 3Q12 4 12 11Q13 4 20 4Q20 10 12 11M12 17Q4 19 2 13Q9 11 12 17Q15 11 22 13Q20 19 12 17"/></svg></span> <b>Leaves</b> <span class="mb-when">0:20–0:30</span> <span class="mb-cue">The bass joins, completing the preview loop.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22V7M12 20Q5 21 2 16Q9 14 12 20M12 17Q19 18 22 13Q15 12 12 17M12 13Q5 13 3 7Q10 7 12 13M12 10Q18 11 20 5Q14 5 12 10M12 8Q7 6 10 1Q14 4 12 8"/></svg></span> <b>Growth</b> <span class="mb-when">0:30–1:00</span> <span class="mb-cue">Two-note phrases answer the piano in bars two and four.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 22v-5M12 17C5 15 5 7 12 2C19 7 19 15 12 17ZM12 17Q9 13 3 10Q4 17 12 17Q19 17 21 10Q14 13 12 17ZM10 6Q14 9 14 13M12 19Q9 14 4 15Q6 19 12 19"/></svg></span> <b>Bud</b> <span class="mb-when">1:00–1:10</span> <span class="mb-cue">The piano falls silent. The two-note phrases take over.</span></li>
    <li><span class="mb-mark"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path transform="rotate(0 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(45 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(90 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(135 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(180 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(225 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(270 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/><path transform="rotate(315 12 12)" d="M10.5 9.3C6.5 4 10 1.4 12 1.4S17.5 4 13.5 9.3"/></svg></span> <b>Bloom</b> <span class="mb-when">1:10–2:30</span> <span class="mb-cue">The flower opens and the piano returns.</span></li>
  </ol>
</figure>

Drag the playhead back across **1:10** and the petals close again. The flower follows the music even when you skip ahead or rewind.
