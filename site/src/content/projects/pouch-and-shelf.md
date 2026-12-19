---
title: "Pouch & Shelf — Online Store and Inventory Management"
categories: ["web", "analysis"]
cardSummary: "Place a test order in English or Japanese and track inventory and sales."
summary: "I built a web app for a fictional cat food store in Japan. Place a test order in English or Japanese to see how it affects inventory and sales."
date: "2026-12"
technologies:
  - TypeScript
  - React
  - JavaScript
  - CSS
links:
  - label: "Try the store in English"
    url: "https://nha6ki.github.io/pouch-and-shelf/?lang=en"
    icon: globe
  - label: "日本語でストアを試す"
    url: "https://nha6ki.github.io/pouch-and-shelf/?lang=ja"
    icon: globe
  - label: "Read the case study"
    url: "https://nha6ki.github.io/pouch-and-shelf/project.html"
    icon: doc
  - label: "View the source on GitHub"
    url: "https://github.com/nha6ki/pouch-and-shelf"
order: 14
featured: true
image: "/images/projects/pouch-and-shelf/shop-en.jpg"
imageAlt: "Pouch & Shelf’s English storefront showing a ¥450 tasting trio of chicken, tuna and salmon."
---

## Work samples

- [Japanese market research and competitor pricing](/projects/pouch-and-shelf/market-research/) compares 47 listings for 36 products and links to the price workbook.
- [E-commerce analytics dashboard](/projects/pouch-and-shelf/store-analytics/) follows 1,200 simulated visits through checkout and explains how to reproduce the results.
- [Inventory management QA report](/projects/pouch-and-shelf/inventory-qa/) documents eight tests with screenshots, expected results and observed stock levels.

## How the cart prevents overselling

The store sells six varieties of wet cat food. Shoppers can buy pouches individually or choose a tasting trio with one chicken, one tuna and one salmon pouch. Both options draw from the same stock.

The demo starts with three salmon pouches. Add **two trios and one extra salmon pouch** to the cart. With all three accounted for, the cart blocks any more salmon pouches or trios. You can still add chicken or tuna.

## What changes when you place an order

Switching languages keeps your cart intact. The store reserves the pouches only when you place the test order. No payment or delivery takes place.

Open **Orders & tools** in the same tab to see how the order affects the store.

- **Store desk** shows three salmon pouches on hand, all three reserved and none available for another order.
- **Store insights** shows ¥1,058 in merchandise for this order. The checkout total is ¥1,238 because it includes ¥180 for shipping.

Cancel the order before shipment and the three salmon pouches become available again. The sales total drops by ¥1,058.

## When new stock arrives during a count

I counted two salmon pouches in lot C-02 and saved the count. Two more arrived before I applied it. Using the saved count would have erased the delivery.

The app kept all four pouches in C-02 on record and paused new reservations for that lot. The fifth salmon pouch, in C-01, was still available. After I counted C-02 again and confirmed four, all five were available.

[See the four steps](https://nha6ki.github.io/pouch-and-shelf/project.html#inventory) · [Try a stock count](https://nha6ki.github.io/pouch-and-shelf/?lang=en#store)

## How I priced the tasting trio

I compared [47 retail listings for 36 wet cat food products in Japan](https://nha6ki.github.io/pouch-and-shelf/market-research-en.html#catalog) by calculating the price per pouch and per 100 g. One retailer sold three recipes in different textures at the same weight and price.

I used that idea for the [tasting trio](https://nha6ki.github.io/pouch-and-shelf/launch-brief.html#en). Each 55 g pouch costs ¥158 on its own, so the ¥450 trio saves ¥24.

[Read the development log](https://nha6ki.github.io/pouch-and-shelf/development.html) · [開発工程を日本語で読む](https://nha6ki.github.io/pouch-and-shelf/development-ja.html)
