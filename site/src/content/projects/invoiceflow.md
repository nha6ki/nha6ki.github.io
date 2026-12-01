---
title: "InvoiceFlow — Invoice Review, Export & PO Matching"
image: "/images/projects/invoiceflow/review-current.png"
imageAlt: "Invoice Review sample invoice list."
categories: ["ai", "data", "web"]
summary: "Extract invoice fields locally, verify them against the source and export confirmed data. Match orders and receipts when available."
date: "2026-11"
technologies:
  - Python
  - Ollama
  - Qwen 3.5
  - SQLite
  - n8n
  - Google Sheets API
  - Playwright
  - GitHub Actions
order: 13
featured: true
links:
  - label: "GitHub"
    url: "https://github.com/nha6ki/InvoiceFlow"
---

InvoiceFlow turns invoice PDFs and images into line-item CSVs that a reviewer can check against the original document. When purchase orders and receipts are available, reviewers can compare all three records before deciding what needs follow-up.

<link rel="stylesheet" href="/images/projects/invoiceflow/gallery.css">

## Review an invoice

The browser demo includes 15 sample invoices. Open one, compare the invoice fields and line items with the original, and correct any differences. Enter a reviewer name and a note, check the original against the input, then select **Confirm and export CSV**.

Start with **Big Corp** to see how a discount appears in the export. The CSV keeps the −€10 discount on its own row and leaves unit prices blank because the invoice shows line amounts but no separate unit prices. Try **NI57721** for a Japanese invoice, or **Azure Interior** for grouped line items and quantities that include units. Source and license details appear next to each document.

[View the Big Corp line items in Google Sheets](https://docs.google.com/spreadsheets/d/1QcNdaTs3__prvDHHKnmFULmLnyEwGaDn6pMWXKfOXdU/edit?usp=sharing) · [View the source invoice (PDF)](/projects/invoiceflow/review/sample-11.pdf)

The demo starts from saved extraction results. You can edit, confirm and export records in the browser; reloading resets your changes. The Sheets panel displays saved delivery history. Live extraction and sending are available in the local application.

## Processing flow

1. **Extract locally.** InvoiceFlow uses Ollama and Qwen to read PDFs, PNGs and JPEGs.
2. **Check the source.** Reviewers compare the draft fields with the invoice, make corrections and record their confirmation. If purchase-order and receipt records are available, they can also check where the three documents disagree.
3. **Export or send.** Download confirmed line items as CSV, or send the confirmed invoice header and review details to Google Sheets through n8n from the local application.

Confirming the transcription records that a reviewer checked the invoice against its source. It does not approve payment.

## Extraction evaluation

On a fixed first run with five previously unused public invoices across two layout families, InvoiceFlow produced usable invoice JSON for one of the five. The report shows where the other four runs failed and which discrepancies passed automated validation on the usable output.

[Read the extraction evaluation](/projects/invoiceflow/extraction-evaluation/) · [Download the field summary CSV](/projects/invoiceflow/extraction-evaluation/field-summary.csv)

## Google Sheets integration

The local app sends confirmed records through n8n, which uses a stable record key to append or update a row. InvoiceFlow checks the reply against the submitted fields. If it cannot confirm delivery, it keeps the attempt in the history so the reviewer can check the destination before retrying.

<div class="invoice-figure" style="--figure-width:720px"><a href="/images/projects/invoiceflow/n8n-workflow.png"><img src="/images/projects/invoiceflow/n8n-workflow.png" alt="n8n workflow linking a webhook to the Google Sheets append or update node." width="560" height="275" loading="lazy"></a></div>

[Open the sample Google Sheets register](https://docs.google.com/spreadsheets/d/1lMzjNoQJdlf1jaMvwN8BAMunPins4vZB73U1CruHy88/edit?usp=sharing)

## Delivery and recovery evaluation

Five simulated recovery scenarios passed. In the lost-response test, the simulated write completed and retrying left one row under the same key. In a separate read-only check, the inspected range of the existing Google Sheets register contained 15 rows with 15 distinct keys.

[Read the delivery and recovery report](/projects/invoiceflow/sheets-recovery/)
