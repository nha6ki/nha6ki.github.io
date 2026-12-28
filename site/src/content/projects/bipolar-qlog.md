---
title: "Bipolar Q-Log"
categories: ["android", "web", "analysis"]
cardSummary: "Track mood and sleep together, then choose what to share at an appointment."
summary: "I built an Android diary for tracking mood and sleep. Log bedtime at night and wake time in the morning, then compare the two with daily mood ratings."
detailSummary: "Bipolar Q-Log is a bilingual Android diary for people tracking changes in mood and sleep. I designed it so you can choose what to record each day and what to share at an appointment."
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
imageAlt: "Three views of Bipolar Q-Log. Today lists three questions, Review plots a week of sleep and mood, and the report includes sleep and low mood only."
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

*Today, Review and Report in the Android app, shown with fictional entries.*

## Which day does a night belong to?

Suppose you go to bed at 11:40 p.m. on Sunday and get up at 6:45 a.m. on Monday. You can log each time as it happens. I grouped the pair under **Monday**, the day you woke up, so you can read it alongside Monday’s mood ratings.

The center screen shows that night at the right edge of the chart. The circle marks bedtime and the square marks wake time. The band between them spans **7 hours and 5 minutes**. That includes any time spent awake in bed.

[Explore the sleep and mood charts with fictional data](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=review). Select a date to see its times and ratings together.

## What goes into a report?

The example on the left starts with just three questions. You can choose from 260 prompts, write your own, or complete one of six self-report scales. The app supports English and Japanese.

On the right, the user has selected sleep duration and low mood for a seven-day PDF. Elevated mood stays in the diary. A discussion note goes into the report only if you choose to include it.

## Where the records live

The Android app works offline and stores entries on the device. You can set reminders and export an encrypted backup. Exported PDFs are unencrypted.

The **web demo is for fictional data only**. It resets entries on reload and does not sync with Android. Bipolar Q-Log is a self-report tool. It does not diagnose conditions or predict mood episodes.
