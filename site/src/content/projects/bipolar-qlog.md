---
title: "Bipolar Q-Log"
categories: ["android", "web", "analysis"]
cardSummary: "Track mood and sleep together, then choose what to share at an appointment."
summary: "I built an Android diary for tracking mood and sleep. Log bedtime at night and wake time in the morning, then compare the two with daily mood ratings."
detailSummary: "At an appointment, it can be hard to recall how sleep and mood changed over several weeks. I built Bipolar Q-Log to put both on the same timeline. It’s an offline Android diary for people living with bipolar disorder."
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
imageAlt: "Today lists sleep, low mood and elevated mood. Review plots both mood ratings below the sleep charts. Report includes only sleep and low mood."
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

## Why two mood ratings?

On December 24, low mood and elevated mood each scored 2 out of 5. The next day, **both rose to 3**. I gave each its own line on the chart so you can see when they move in the same direction.

The example pairs those two questions with one about sleep. In English or Japanese, you can choose from 260 prompts, write your own or use one of six self-report scales.

## Which night goes with Monday?

Suppose you log bedtime at 11:40 p.m. on Sunday and wake time at 6:45 a.m. on Monday. The app groups both times under **Monday**, the day you woke up, alongside that day’s mood ratings.

The chart shows 7 hours and 5 minutes in bed, including any time awake. If you enter only an estimate, the app plots the duration and leaves a gap in the timing chart.

[Select a day in the web demo](https://nha6ki.github.io/bipolar-qlog/?lang=en&view=review) to see the times and ratings together. Use fictional data only.

## What to bring to an appointment

The week’s highest ratings for low mood came on December 26 and 27. Was bedtime later than usual on the nights before those days?

For that conversation, the seven-day report on the right includes sleep and low mood. Elevated mood stays in the diary. You choose the dates and topics, then preview the PDF before saving it. Exported PDFs are unencrypted.

## How the diary works offline

I packaged the web interface inside the Android app. A WebView draws the charts and prepares reports on the phone. Java code encrypts the diary using a key held in Android Keystore. The app has no internet permission.

Bipolar Q-Log summarizes what you record. It does not diagnose conditions or predict episodes.
