---
title: "Nekologia"
categories: ["web", "analysis"]
cardSummary: "Does your scent comfort your cat? See what researchers measured and how far the evidence goes."
summary: "I built Nekologia to help readers check claims about cats against the studies behind them. The site covers 115 questions in Japanese and English."
detailSummary: "If a cat spends longer sniffing a stranger’s scent than its owner’s, what have we learned? I built Nekologia to show how the answer depends on the question a study was designed to test."
date: "2027-01"
technologies:
  - JavaScript
  - SVG
  - Python
  - GitHub Pages
order: 2
featured: false
image: "/images/projects/nekologia.svg"
imageAlt: "A cat above three samples used in a home sniffing experiment, labeled owner, stranger and clean cotton."
links:
  - label: "Explore Nekologia"
    url: "https://nha6ki.github.io/nekologia/?lang=en"
    icon: app
  - label: "日本語版"
    url: "https://nha6ki.github.io/nekologia/?lang=ja"
    icon: globe
  - label: "GitHub"
    url: "https://github.com/nha6ki/nekologia"
    icon: github
  - label: "Sniffing study"
    url: "https://doi.org/10.1371/journal.pone.0324016"
    icon: book
  - label: "Separation study"
    url: "https://doi.org/10.1016/j.applanim.2021.105444"
    icon: book
---

*The three samples in a [home experiment](https://nha6ki.github.io/nekologia/?lang=en#humanscent). The illustration shows the setup. The researchers rotated the positions between trials.*

## What do 2.42 seconds tell us?

In a [study of 30 cats at home](https://doi.org/10.1371/journal.pone.0324016), owners presented cotton carrying their scent, cotton carrying a stranger’s scent and clean cotton. Cats spent an average of **4.82 seconds** sniffing the stranger’s sample, **2.40 seconds** on their owner’s and **1.93 seconds** on the clean cotton.

Subtracting the first two means gives 2.42 seconds. The same cats encountered both scents. To work out how precise that difference is, we need to know how the two measurements varied together within cats. Nekologia [shows the subtraction](https://nha6ki.github.io/nekologia/?lang=en#humanscent/calc) and explains why I left the confidence interval open.

## Would a familiar blanket help?

[A different experiment](https://doi.org/10.1016/j.applanim.2021.105444) followed 42 cats in an unfamiliar room. After time alone, cats called less when their owner returned. The researchers found no clear drop in calling when a stranger brought in an item belonging to the owner.

That comparison raises another question. Could the stranger entering the room have affected the cats? A useful control would have been the same person bringing in an identical item without the owner’s scent.

## How I organized the evidence

Across 54 articles, I separated 115 questions so readers can follow each conclusion back to the relevant studies. A reader can switch between comparisons, open the calculation behind a number and inspect the study design, exclusions and potential sources of bias. Each reference records which parts of the source were available to check.

Japanese is the original language. The English edition uses machine-assisted translation. Independent expert review and a full bilingual check are still pending.
