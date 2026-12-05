export const sampleGroups = [
  'Data analysis & reporting',
  'E-commerce & localization QA',
  'Invoice processing & automation',
] as const;

interface WorkSample {
  group: (typeof sampleGroups)[number];
  id: string;
  title: string;
  description: string;
  artifactLabel: string;
  artifactUrl: string;
  preview?: { url: string; alt: string; width: number; height: number };
  downloadFilename?: string;
  source?: { label: string; url: string };
  projectUrl: string;
}

export const workSamples: readonly WorkSample[] = [
  {
    group: 'Data analysis & reporting',
    id: 'japanese-market-research',
    title: 'Japanese market research and competitor pricing',
    description: 'Compare 47 retail listings for 36 wet cat food products in Japan. Three retailers priced the same 55 g tuna pouch at ¥128, ¥129 and ¥180. The workbook links each price to its source.',
    preview: {
      url: '/projects/pouch-and-shelf/market.jpg',
      alt: 'Four matched packs with retailer prices and gaps of ¥12, ¥52, ¥17 and ¥32.',
      width: 1006, height: 478,
    },
    artifactLabel: 'Read the research summary',
    artifactUrl: '/projects/pouch-and-shelf/market-research/',
    source: { label: 'Open in Google Sheets', url: 'https://docs.google.com/spreadsheets/d/1Du6LEw1-FhowDmYUJ8AKy0KqWma3Hjcs/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true' },
    projectUrl: '/projects/pouch-and-shelf/',
  },
  {
    group: 'Data analysis & reporting',
    id: 'japanese-survey-analysis',
    preview: {
      url: '/images/work-samples/japanese-survey-analysis-screen.webp',
      alt: 'The supermarket finding in the survey explorer, with links to tagged responses and the two supporting comments.',
      width: 752,
      height: 540,
    },
    title: 'Japanese survey analysis',
    description: 'Read English findings from Japan’s Economy Watchers Survey and open the supporting Japanese comments by response ID. The supermarket example shows how steady sales can coincide with fewer items bought.',
    artifactLabel: 'Explore survey findings',
    artifactUrl: 'https://nha6ki.github.io/economy-watchers-explorer/#industry-results',
    projectUrl: '/projects/economy-watchers-evidence-explorer/',
  },
  {
    group: 'Data analysis & reporting',
    id: 'financial-reconciliation',
    title: 'Quarterly earnings comparison and reconciliation',
    preview: {
      url: '/images/work-samples/financial-reconciliation-screen.webp',
      alt: 'Seven issuers with their tickers, fiscal quarters, quarter-end dates and revenue in millions of dollars.',
      width: 885,
      height: 498,
    },
    description: 'Compare quarterly earnings across seven U.S. companies, then open the NVIDIA workbook to trace individual figures to SEC filings and review discrepancies.',
    artifactLabel: 'Open 7-company comparison in Google Sheets',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/1Y2_C-v2ozsphdxl61xpaKRue0zeVbjqG/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true',
    source: {
      label: 'Open NVIDIA reconciliation workbook',
      url: 'https://docs.google.com/spreadsheets/d/1jJEGM2Xav8CyqLoVErLYs0O7iBxNG9DY/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true',
    },
    projectUrl: '/projects/company-disclosure-monitor/',
  },
  {
    group: 'Data analysis & reporting',
    id: 'japan-general-account',
    preview: {
      url: '/images/work-samples/japan-general-account.webp',
      alt: 'FY2025 tax receipts rose by ¥8.99 trillion. The chart shows how spending, the closing balance and other revenue reconcile with a ¥0.20 trillion rise in bond proceeds.',
      width: 1062,
      height: 746,
    },
    title: 'Japanese tax receipts and government bond proceeds',
    description: 'Japan collected about ¥8.99 trillion more tax in FY2025, while General Account bond proceeds also rose. Trace the changes in spending, other receipts and the closing balance to Ministry of Finance final accounts.',
    artifactLabel: 'Explore the year-by-year comparison',
    artifactUrl: 'https://nha6ki.github.io/japan-fiscal-atlas/en/#explore',
    source: { label: 'Open FY2025 final accounts (PDF, Japanese)', url: 'https://www.mof.go.jp/policy/budget/budger_workflow/account/fy2025/07kessangaiyou.pdf#page=2' },
    projectUrl: '/projects/japan-fiscal-atlas/',
  },
  {
    group: 'Data analysis & reporting',
    id: 'budget-actual-variance',
    title: 'Budget vs. Actual Variance Template',
    description: 'Compare the initial budget with the final accounts for any fiscal year from 2016 to 2025 in Japan’s General Account. Replace the example amounts and categories to calculate variances for your own budget.',
    preview: {
      url: '/images/work-samples/budget-actual-variance.webp',
      alt: 'FY2025 variance report showing budget, actual, difference and percentage change for revenue and expenditure.',
      width: 1134,
      height: 581,
    },
    artifactLabel: 'Open in Google Sheets',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/1tEFjk87eXxJuMpeiivcbcMM_KGdUnx2t/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true',
    source: { label: 'View the FY2025 example in Japan Fiscal Atlas', url: 'https://nha6ki.github.io/japan-fiscal-atlas/en/?basis=budget&to=2025&units=hm#compare' },
    projectUrl: '/projects/japan-fiscal-atlas/',
  },
  {
    group: 'Data analysis & reporting',
    id: 'ecommerce-analytics-dashboard',
    title: 'E-commerce analytics dashboard',
    description: 'Follow 1,200 simulated visits from the storefront to 119 purchases. Filter by traffic source, campaign, language or date, then export the matching visits as a CSV.',
    preview: {
      url: '/projects/pouch-and-shelf/dashboard.jpg',
      alt: 'Simulated purchase funnel with 468 cart additions, 267 reviews and 119 purchases, alongside traffic sources.',
      width: 1104, height: 340,
    },
    artifactLabel: 'Open interactive dashboard',
    artifactUrl: 'https://nha6ki.github.io/pouch-and-shelf/insights.html?lang=en&mode=sample',
    source: { label: 'Read the analysis', url: '/projects/pouch-and-shelf/store-analytics/' },
    projectUrl: '/projects/pouch-and-shelf/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'pouch-and-shelf-inventory-qa',
    title: 'E-commerce Inventory Management QA Report',
    preview: {
      url: '/projects/pouch-and-shelf/inventory-qa/recount.jpg',
      alt: 'Five salmon pouches on hand, four awaiting a recount and one available.',
      width: 614,
      height: 343,
    },
    description: 'All eight browser tests passed for Pouch & Shelf. Compare expected and actual stock levels after checkout, cancellation, shipment, a delivery during a count and a change of date.',
    artifactLabel: 'View inventory QA report',
    artifactUrl: '/projects/pouch-and-shelf/inventory-qa/',
    source: {
      label: 'View test results (JSON)',
      url: '/projects/pouch-and-shelf/inventory-qa/results.json',
    },
    projectUrl: '/projects/pouch-and-shelf/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'regression-test-case-matrix',
    preview: {
      url: '/images/work-samples/regression-test-case-matrix-screen.webp',
      alt: 'Rows SH-01 to SH-03 of the case matrix show the Shopify cart scenarios for variant selection, quantities and removal.',
      width: 715,
      height: 408,
    },
    title: 'Regression test case matrix',
    description: 'Filter 56 regression test cases across 10 web applications, including Shopify and WooCommerce. Each row shows the scenario, expected result, and a link to the case report.',
    artifactLabel: 'Open in Google Sheets',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/15v2V6PqEQZbLuTHCB1n8GoVU771lz8rT/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'shopify-checkout-qa',
    preview: {
      url: '/demos/web-regression/media/SH-16/03-express.png',
      alt: 'Shopify checkout before the retry with a $30.00 subtotal, $15.00 shipping and a $45.00 total.',
      width: 401,
      height: 85,
    },
    title: 'Shopify checkout QA report',
    description: 'Follow a guest checkout from a declined test payment to a successful retry with express shipping. Compare the updated shipping charge and total with the order saved in Shopify.',
    artifactLabel: 'View Shopify QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/SH-18.html',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'web-qa-report',
    preview: {
      url: '/demos/web-regression/media/WC-07/cart-after-reload.png',
      alt: 'WooCommerce cart after reload showing a ¥2,700 subtotal, a ¥400 coupon discount and a ¥2,300 total.',
      width: 480,
      height: 408,
    },
    title: 'WooCommerce coupon QA report',
    description: 'See how a WooCommerce coupon discount changes when the quantity doubles. Compare the expected totals with the reloaded cart and saved order, then inspect the screenshots and Playwright test run.',
    artifactLabel: 'View QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/WC-07.html',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'japanese-localization-qa',
    preview: {
      url: '/images/work-samples/japanese-localization-qa-screen.webp',
      alt: 'The Japanese invoice review form explains how to enter the total without commas and gives 2640000 as an example.',
      width: 321,
      height: 255,
    },
    title: 'Japanese localization QA report',
    description: 'See how the Japanese invoice review handles a grouped yen amount and a note-only re-export. Compare the original and revised messages, then inspect the CSVs verified on the live demo.',
    artifactLabel: 'View Japanese localization QA report',
    artifactUrl: '/projects/invoiceflow/localization-qa/',
    projectUrl: '/projects/invoiceflow/',
  },
  {
    group: 'Invoice processing & automation',
    id: 'invoice-register',
    preview: {
      url: '/images/work-samples/invoice-register-screen.webp',
      alt: 'Five entries in the invoice register with invoice number, supplier, issue date, currency and gross total.',
      width: 740,
      height: 623,
    },
    title: 'Invoice register in Google Sheets',
    description: 'Browse a sample invoice register populated by InvoiceFlow through n8n. Each row brings together the supplier, invoice total, currency, and review details, with a record key for tracking the invoice.',
    artifactLabel: 'Open sample register',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/1lMzjNoQJdlf1jaMvwN8BAMunPins4vZB73U1CruHy88/edit?usp=sharing',
    projectUrl: '/projects/invoiceflow/',
  },
  {
    group: 'Invoice processing & automation',
    id: 'invoice-line-item-csv',
    preview: {
      url: '/images/work-samples/invoice-line-item-csv-screen.webp',
      alt: 'Google Sheets rows for Nike Air Max and Discount with quantities of 1, empty unit prices and line amounts of 53 and −10.',
      width: 749,
      height: 131,
    },
    title: 'Invoice line-item export',
    description: 'Compare the exported line items with the original Big Corp invoice. The €10 discount appears on its own row, and unit prices are blank because the invoice lists only line amounts.',
    artifactLabel: 'Open in Google Sheets',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/1QcNdaTs3__prvDHHKnmFULmLnyEwGaDn6pMWXKfOXdU/edit?usp=sharing',
    source: {
      label: 'View source invoice (PDF)',
      url: 'https://nha6ki.github.io/projects/invoiceflow/review/sample-11.pdf',
    },
    projectUrl: '/projects/invoiceflow/',
  },
  {
    group: 'Invoice processing & automation',
    id: 'invoice-workflow-recovery-qa',
    preview: {
      url: '/images/work-samples/invoice-workflow-recovery-qa-screen.webp',
      alt: 'The recovery report summarizes five simulated cases and the separate read-only check of 15 Google Sheets records.',
      width: 846,
      height: 378,
    },
    title: 'Invoice workflow recovery QA',
    description: 'I tested five delivery and recovery scenarios using a simulated invoice register. When a write succeeded but its response was lost, I verified that retrying left exactly one row for the invoice.',
    artifactLabel: 'View recovery QA report',
    artifactUrl: 'https://nha6ki.github.io/projects/invoiceflow/sheets-recovery/',
    projectUrl: '/projects/invoiceflow/',
  },
];

