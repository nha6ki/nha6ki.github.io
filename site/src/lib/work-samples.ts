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
];
