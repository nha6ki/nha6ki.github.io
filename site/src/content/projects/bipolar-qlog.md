---
title: "Bipolar Q-Log"
categories: ["android", "web", "analysis"]
cardSummary: "Track mood and sleep together, then choose what to share at an appointment."
summary: "I built an Android diary for tracking mood and sleep. Log bedtime at night and wake time in the morning, then compare the two with daily mood ratings."
detailSummary: "I built this offline Android diary for people living with bipolar disorder. You can track low and elevated mood separately, compare both with sleep, and choose what to share at an appointment."
date: "2026-12"
technologies:
  - Java
  - Android WebView
  - JavaScript
  - SVG
  - Python
  - Playwright
order: 12
featured: true
image: "/images/projects/bipolar-qlog.png"
imageAlt: "Today lists sleep, low mood and elevated mood. Review shows both mood ratings under the sleep chart. Report selects sleep and low mood for a seven-day PDF."
links:
  - label: "Android APK & Setup"
    url: "https://github.com/nha6ki/bipolar-qlog-android"
    icon: phone
  - label: "Try the Web Demo"
    url: "https://nha6ki.github.io/bipolar-qlog/?lang=en"
    icon: app
  - label: "Web Demo Source"
    url: "https://github.com/nha6ki/bipolar-qlog"
    icon: github
---

<link rel="stylesheet" href="/projects/bipolar-qlog/figures.css">

*Today, Review and Report in the Android app, shown with fictional entries.*

## Why two lines for mood?

I gave **low mood** and **elevated mood** separate questions so you can record both on the same day. In the middle screen, the blue line for low mood stays at 4 on December 26 and 27. The orange line for elevated mood drops from 3 to 2.

The diary on the left uses just three questions. You can choose from 260 prompts, write your own or complete one of six self-report scales.

## Which day does a night belong to?

The last column of the sleep chart pairs Sunday’s bedtime (11:40 p.m.) with Monday’s wake time (6:45 a.m.). I group both under **Monday** so you can compare the night with the following day’s mood. The 7 hours and 5 minutes include any time spent awake in bed.

[Explore the sample charts](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=review) and select a date to see its times and ratings together.

## What goes into a report?

For this seven-day report, I selected sleep and low mood. The diary keeps all three answers for each day, but only the two I checked appear in the PDF.

<figure class="qlog qlog-report">
  <div class="ql-pair">
    <div class="ql-choice">
      <strong>Selected in the app</strong>
      <img src="/projects/bipolar-qlog/selection.png" width="730" height="548" alt="Sleep duration and low mood are checked. Elevated mood is unchecked." loading="lazy">
      <span>2 questions × 7 days</span>
      <b>14 entries</b>
    </div>
    <a href="/projects/bipolar-qlog/appointment.jpg" target="_blank" rel="noopener noreferrer" aria-label="Enlarge the sample appointment report"><img src="/projects/bipolar-qlog/appointment.jpg" width="1588" height="2246" alt="One-page summary for December 22–28. Time in bed averages 7 hours 29 minutes. The charts show bedtimes, wake times and low mood." loading="lazy"></a>
  </div>
  <figcaption>The same week in the Android app and its PDF preview. Select the report to enlarge it.</figcaption>
</figure>

[Try changing the selection](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=report) in the web demo. The summary omits free-text answers. A discussion note appears only if you choose to include it.

Before saving, the app compares the current report contents, language and format with the preview. If they differ, it stops the export. **Saved PDFs are unencrypted.**

## How the Android app works offline

I built the Android version from the web demo. A Python script checks the web release, removes the sample data and bundles the interface inside the APK. The app loads that local copy in a WebView, so it can draw charts and prepare reports without a server.

<figure class="qlog qlog-system">
  <div class="ql-layer">
    <strong>WebView</strong>
    <small>HTML and JavaScript bundled with the app</small>
    <div class="ql-trio">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="m7 9 1.5 1.5L11 7m2 2h4M7 15h10"/></svg>Daily questions</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M6 15l5-6 4 3 6-8"/><circle cx="11" cy="9" r="1.3"/><circle cx="15" cy="12" r="1.3"/></svg>SVG charts</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4"/></svg>PDF preview</span>
    </div>
  </div>
  <div class="ql-channel"><svg viewBox="0 0 22 40" aria-hidden="true"><path d="M6 2v36m-4-4 4 4 4-4M16 38V2m-4 4 4-4 4 4"/></svg>WebMessagePort</div>
  <div class="ql-layer ql-native">
    <strong>Android</strong>
    <small>Java code running on the same device</small>
    <div class="ql-trio">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></svg>Encrypted diary</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7m5 10a2.5 2.5 0 0 0 4 0M12 2v1"/></svg>Reminders</span>
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM12 10v7m-3-3 3 3 3-3"/></svg>File export</span>
    </div>
  </div>
  <figcaption>A local message channel connects the interface to Android services. The app requests no Internet permission.</figcaption>
</figure>

When you save an entry, Java encrypts a new copy of the diary using a key held in Android Keystore. It reads the file back, decrypts it and checks the contents before replacing the previous copy. If that check fails, the previous diary stays in place.

## How do five answers add up to 80%?

In this example, a question is scheduled Monday through Friday. You answer every weekday except Wednesday and add an entry on Saturday. The chart shows five answers, but only four fall on scheduled days.

<figure class="qlog qlog-rate">
  <div class="ql-week" role="img" aria-label="Monday, Tuesday, Thursday and Friday answered. Wednesday missed. Saturday has an extra answer and Sunday has none. Both weekend days are outside the schedule.">
    <span>Mon<b>✓</b></span><span>Tue<b>✓</b></span><span class="ql-missed">Wed<b>–</b></span><span>Thu<b>✓</b></span><span>Fri<b>✓</b></span><span class="ql-extra">Sat<b>+</b></span><span class="ql-off">Sun<b>·</b></span>
    <strong>4 of 5 days · 80%</strong><em>Off schedule</em>
  </div>
  <figcaption>The plus sign marks an extra answer. The dash marks a missed day.</figcaption>
</figure>

I store consecutive days with the same schedule as a single date range. Both the review screen and the PDF look up the schedule in effect on each date, so changing a question’s frequency today preserves earlier response rates.

## Where the records live

The **Android app** stores records on your device and lets you export encrypted backups. It runs in English and Japanese on Android 9 or later with an up-to-date Android System WebView.

**Use fictional data only in the web demo.** Reloading resets completed entries. The demo does not sync with the Android app.

Bipolar Q-Log is a self-report tool. It does not diagnose conditions, predict episodes or monitor emergencies.
