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
  preview?: { url: string; alt: string };
  downloadFilename?: string;
  source?: { label: string; url: string };
  projectUrl: string;
}

export const workSamples: readonly WorkSample[] = [
  {
    group: 'Data analysis & reporting',
    id: 'financial-reconciliation',
    title: 'Quarterly earnings comparison and reconciliation',
    preview: {
      url: '/images/nvidia-quarterly-cash-flow.png',
      alt: 'NVIDIA operating cash flow, capital expenditures and free cash flow in USD millions for FY2027 Q2 and Q3',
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
    id: 'japanese-survey-analysis',
    preview: {
      url: '/images/work-samples/japanese-survey-analysis.png',
      alt: 'Two supermarket survey responses in Japanese, describing fewer items purchased and about 2% growth in traffic and items sold.',
    },
    title: 'Japanese survey analysis',
    description: 'Read English findings from Japan’s Economy Watchers Survey and open the supporting Japanese comments by response ID. The supermarket example shows how steady sales can coincide with fewer items bought.',
    artifactLabel: 'Explore survey findings',
    artifactUrl: 'https://nha6ki.github.io/economy-watchers-explorer/#industry-results',
    projectUrl: '/projects/economy-watchers-evidence-explorer/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'regression-test-case-matrix',
    preview: {
      url: '/images/work-samples/regression-test-case-matrix.png',
      alt: 'SH-11 switches shipping methods, WC-03 applies a product-specific coupon, and WP-02 publishes a draft.',
    },
    title: 'Regression test case matrix',
    description: 'Filter 56 regression test cases across 10 web applications, including Shopify and WooCommerce. Each row shows the scenario, expected result, and a link to the case report.',
    artifactLabel: 'Open in Google Sheets',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/15v2V6PqEQZbLuTHCB1n8GoVU771lz8rT/edit?usp=sharing&ouid=109893418891677550922&rtpof=true&sd=true',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'web-qa-report',
    preview: {
      url: '/images/work-samples/web-qa-report.png',
      alt: 'The reloaded cart and saved order both show a 400-yen discount and a 2,300-yen total.',
    },
    title: 'WooCommerce coupon QA report',
    description: 'See how a WooCommerce coupon discount changes when the quantity doubles. Compare the expected totals with the reloaded cart and saved order, then inspect the screenshots and Playwright test run.',
    artifactLabel: 'View QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/WC-07.html',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'E-commerce & localization QA',
    id: 'shopify-checkout-qa',
    preview: {
      url: '/images/work-samples/shopify-checkout-qa.png',
      alt: 'Shipping changes from $8 to $15; the saved Shopify test order totals $45.',
    },
    title: 'Shopify checkout QA report',
    description: 'Follow a guest checkout from a declined test payment to a successful retry with express shipping. Compare the updated shipping charge and total with the order saved in Shopify.',
    artifactLabel: 'View Shopify QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/SH-18.html',
    projectUrl: '/projects/web-regression/',
  },
  {
    group: 'Invoice processing & automation',
    id: 'invoice-line-item-csv',
    preview: {
      url: '/images/work-samples/invoice-line-item-csv.png',
      alt: 'Big Corp export showing Nike Air Max at €53 and a separate −€10 discount, with both unit prices blank.',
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
    group: 'E-commerce & localization QA',
    id: 'japanese-localization-qa',
    preview: {
      url: '/images/work-samples/japanese-localization-qa.png',
      alt: 'All three printed Japanese invoice line amounts match the CSV: 1,100,000, 1,200,000 and 100,000 yen.',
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
      url: '/images/work-samples/invoice-register.png',
      alt: 'Three invoice register entries: North Pier Print GBP 180, Maple Studio USD 340 and Big Corp EUR 51.60.',
    },
    title: 'Invoice register in Google Sheets',
    description: 'Browse a sample invoice register populated by InvoiceFlow through n8n. Each row brings together the supplier, invoice total, currency, and review details, with a record key for tracking the invoice.',
    artifactLabel: 'Open sample register',
    artifactUrl: 'https://docs.google.com/spreadsheets/d/1lMzjNoQJdlf1jaMvwN8BAMunPins4vZB73U1CruHy88/edit?usp=sharing',
    projectUrl: '/projects/invoiceflow/',
  },
  {
    group: 'Invoice processing & automation',
    id: 'invoice-workflow-recovery-qa',
    preview: {
      url: '/images/work-samples/invoice-workflow-recovery-qa.png',
      alt: 'The simulated register contains one row after the response is lost and still one row after the retry.',
    },
    title: 'Invoice workflow recovery QA',
    description: 'I tested five delivery and recovery scenarios using a simulated invoice register. When a write succeeded but its response was lost, I verified that retrying left exactly one row for the invoice.',
    artifactLabel: 'View recovery QA report',
    artifactUrl: 'https://nha6ki.github.io/projects/invoiceflow/sheets-recovery/',
    projectUrl: '/projects/invoiceflow/',
  },
];
