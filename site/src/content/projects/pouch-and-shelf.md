---
title: "Pouch & Shelf — A Bilingual Cat Food Store for Japan"
categories: ["web", "analysis"]
summary: "I built a Japanese and English storefront and an Android app to track the same stock across single pouches, tasting sets and offline counts."
date: "2026-12"
technologies:
  - TypeScript
  - Next.js
  - PostgreSQL
  - Kotlin
  - Jetpack Compose
links:
  - label: "Try the store in English"
    url: "https://nha6ki.github.io/pouch-and-shelf/?lang=en"
  - label: "日本語でストアを試す"
    url: "https://nha6ki.github.io/pouch-and-shelf/?lang=ja"
  - label: "Explore the case study"
    url: "https://nha6ki.github.io/pouch-and-shelf/project.html"
  - label: "Browse the demo source"
    url: "https://github.com/nha6ki/pouch-and-shelf"
order: 14
featured: true
image: "/images/projects/pouch-and-shelf/shop-en.jpg"
imageAlt: "Pouch & Shelf’s English storefront showing a ¥450 tasting trio of chicken, tuna and salmon."
---

A shopper can buy salmon on its own or in a tasting trio. If the shop has three salmon pouches left, adding two trios and a single should use all three. I built this independent demo to follow those pouches from the cart to the stockroom.

The browser demo stores test activity in the current tab. It simulates offline counts and takes no payments. The Android app connects to the local build.

[Read the inventory QA report](/projects/pouch-and-shelf/inventory-qa/)

[Read the development log](https://nha6ki.github.io/pouch-and-shelf/development.html) · [開発工程を日本語で読む](https://nha6ki.github.io/pouch-and-shelf/development-ja.html)

## Choosing a size and a price

I compared [47 retail listings for 36 wet cat food products](https://nha6ki.github.io/pouch-and-shelf/market-research.html#panel) in Japan on 2–3 December 2026. I calculated prices per pouch and per 100 g so I could compare different pack sizes. Three stores listed the same 55 g tuna pouch at [¥128](https://sundrug-online.com/products/4520699686683), [¥129](https://www.vivahome.com/pet-supplies/pet-supplies-2/pet-supplies-2-7/4520699686683.html) and [¥180](https://www.petexjapan.com/shop/g/g4520699686683/).

For the fictional store I [priced the three 55 g recipes at ¥158 each](https://nha6ki.github.io/pouch-and-shelf/launch-brief.html#en). The trio offers gravy, jelly and loaf for ¥450, saving ¥24 over three singles. These prices are design choices based on a historical sample. I did not measure customer demand.

## Keeping the cart and shelf in sync

The cart counts the pouches inside every set. Once all three salmon pouches are in the cart, shoppers can’t add another trio or another single salmon. At checkout, the local PostgreSQL application checks availability again and reserves the earliest eligible lots first. Cancelling an unshipped order releases those reservations.

The checkout shows ¥1,238 for two trios and a single salmon. The dashboard counts ¥1,058 in merchandise and excludes the ¥180 shipping charge. I tested that cancelling the order takes the merchandise amount back to zero.

## When the phone reconnects

The Android app saves a count and the lot’s revision on the device. In an emulator test, the phone recorded four pouches before a shipment reduced the lot to three. The store held the older count for review and resumed sales after a recount confirmed three.

[Inspect the recorded stock changes](/projects/pouch-and-shelf/inventory-qa/#android).
