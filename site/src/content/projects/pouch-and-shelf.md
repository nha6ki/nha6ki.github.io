---
title: "Pouch & Shelf — A Bilingual Cat Food Store for Japan"
categories: ["web", "analysis"]
summary: "I built a bilingual web app for a Japanese cat food store. It tracks shared stock across single pouches and tasting sets, handles deliveries during stock counts and reports order value."
date: "2026-12"
technologies:
  - TypeScript
  - React
  - JavaScript
  - CSS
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

The web app keeps the cart, test orders and stock changes in the current tab. Shoppers can switch between Japanese and English without losing their cart. No payment or delivery takes place.

[Read the development log](https://nha6ki.github.io/pouch-and-shelf/development.html) · [開発工程を日本語で読む](https://nha6ki.github.io/pouch-and-shelf/development-ja.html)

## Choosing a size and a price

I compared [47 retail listings for 36 wet cat food products](https://nha6ki.github.io/pouch-and-shelf/market-research.html#panel) in Japan on 2–3 December 2026. I calculated prices per pouch and per 100 g so I could compare different pack sizes. Three stores listed the same 55 g tuna pouch at [¥128](https://sundrug-online.com/products/4520699686683), [¥129](https://www.vivahome.com/pet-supplies/pet-supplies-2/pet-supplies-2-7/4520699686683.html) and [¥180](https://www.petexjapan.com/shop/g/g4520699686683/).

For the fictional store I [priced the three 55 g recipes at ¥158 each](https://nha6ki.github.io/pouch-and-shelf/launch-brief.html#en). The trio offers gravy, jelly and loaf for ¥450, saving ¥24 over three singles. These prices are design choices based on a historical sample. I did not measure customer demand.

## Keeping the cart and shelf in sync

The cart counts the pouches inside every set. Once all three salmon pouches are in the cart, shoppers can’t add another trio or another single salmon. At checkout, the store checks stock again and reserves pouches from the eligible lots closest to their best-before dates. Cancelling an unshipped order releases those reservations.

The checkout shows ¥1,238 for two trios and a single salmon. The dashboard counts ¥1,058 in merchandise and excludes the ¥180 shipping charge. I tested that cancelling the order takes the merchandise amount back to zero.

## A delivery during a stock count

A staff member counts two salmon pouches in lot C-02 and saves a draft. Two more arrive before the count is applied. If the old count replaced the new total, the delivery would disappear from the records.

The web app keeps four pouches on record and pauses reservations for that lot. A fresh count of four clears the hold.

[Follow the four steps in the case study](https://nha6ki.github.io/pouch-and-shelf/project.html#inventory) · [Try a stock count](https://nha6ki.github.io/pouch-and-shelf/?lang=en#store)
