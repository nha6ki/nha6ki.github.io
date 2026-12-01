interface WorkSample {
  id: string;
  title: string;
  description: string;
  artifactLabel: string;
  artifactUrl: string;
  projectUrl: string;
}

export const workSamples: readonly WorkSample[] = [
  {
    id: 'financial-reconciliation',
    title: 'Financial reconciliation workbook',
    description: 'Follow NVIDIA’s quarterly figures from the trend sheet to the source amounts, SEC filings, and formulas behind each comparison. The English workbook also lists discrepancies and comparisons that need review.',
    artifactLabel: 'Download Excel workbook',
    artifactUrl: 'https://nha6ki.github.io/CompanyDisclosureMonitor/reports/NVDA-en.xlsx',
    projectUrl: '/projects/company-disclosure-monitor/',
  },
  {
    id: 'japanese-survey-analysis',
    title: 'Japanese survey analysis',
    description: 'Read English findings from Japan’s Economy Watchers Survey and open the supporting Japanese comments by response ID. The supermarket example shows how steady sales can coincide with fewer items bought.',
    artifactLabel: 'Explore survey findings',
    artifactUrl: 'https://nha6ki.github.io/economy-watchers-explorer/#industry-results',
    projectUrl: '/projects/economy-watchers-evidence-explorer/',
  },
  {
    id: 'web-qa-report',
    title: 'Web QA report',
    description: 'See how a WooCommerce coupon discount changes when the quantity doubles. Compare the expected totals with the reloaded cart and saved order, then inspect the screenshots and Playwright test run.',
    artifactLabel: 'View QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/WC-07.html',
    projectUrl: '/projects/web-regression/',
  },
  {
    id: 'shopify-checkout-qa',
    title: 'Shopify checkout QA report',
    description: 'Follow a guest checkout from a declined test payment to a successful retry with express shipping. Compare the updated shipping charge and total with the order saved in Shopify.',
    artifactLabel: 'View Shopify QA report',
    artifactUrl: 'https://nha6ki.github.io/demos/web-regression/en/SH-18.html',
    projectUrl: '/projects/web-regression/',
  },
];
