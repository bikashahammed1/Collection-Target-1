export type LanguagePreference = 'en' | 'bn' | 'system';
export type ResolvedLanguage = 'en' | 'bn';

export function resolveLanguage(pref: LanguagePreference): ResolvedLanguage {
  if (pref === 'bn') return 'bn';
  if (pref === 'en') return 'en';
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('bn') ? 'bn' : 'en';
  }
  return 'en';
}

export interface TranslationPack {
  // Brand & Navigation
  brandName: string;
  menuTitle: string;
  navHunter: string;
  navWorkspace: string;
  navExtension: string;
  navAndroid: string;
  navSettings: string;
  navManual: string;
  openMenuAria: string;
  closeMenuAria: string;
  backBtn: string;

  // Hero & Mode
  heroTitle: string;
  heroSubtitle: string;
  tagline: string;
  basicMode: string;
  ssrfProtected: string;

  // Input Panel
  urlsLabel: string;
  clearBtn: string;
  urlsPlaceholder: string;
  extractionScope: string;
  scopeSingle: string;
  scopeMulti: string;
  includeSubcategories: string;
  includeExternalCardSites: string;
  extractProfileUrls: string;
  pauseBtn: string;
  resumeBtn: string;
  stopBtn: string;
  clearDataBtn: string;
  statusReady: string;
  statusPaused: string;
  statusPausing: string;
  statusResuming: string;
  statusStopping: string;
  statusCleared: string;
  statusNeedUrl: string;

  // KPIs
  sessionStatsTitle: string;
  readyToStart: string;
  extractingStatus: string;
  pausedStatus: string;
  exampleUrlsBtn: string;
  statTotalUrls: string;
  statValidUrls: string;
  statDuplicates: string;
  statFailed: string;
  statBusinesses: string;
  kpiPagesAnalyzed: string;
  kpiLinksDiscovered: string;
  kpiBusinessLinks: string;
  kpiExcludedLinks: string;
  kpiDupesRemoved: string;
  kpiHighConf: string;
  kpiMediumConf: string;
  kpiLowConf: string;
  kpiFailedPages: string;
  resultsPreviewTitle: string;
  viewAllBtn: string;
  collapseBtn: string;
  confidenceFilterLabel: string;

  // Failed pages alert
  failedPagesTitle: string;
  openExtensionLink: string;

  // Filter / Sort / Export Toolbar
  filterAll: string;
  filterHigh: string;
  filterMedium: string;
  filterLow: string;
  filterUnique: string;
  filterCurrentPage: string;
  filterAllPages: string;
  searchPlaceholder: string;
  sortDiscovery: string;
  sortNameAsc: string;
  sortNameDesc: string;
  sortUrlAsc: string;
  sortConfDesc: string;
  copyAllExcel: string;
  copyUnique: string;
  exportTxt: string;
  exportCsv: string;
  exportXlsx: string;
  exportJson: string;
  saveWorkspace: string;
  autoDedupeNote: string;

  // Results Table
  totalFilteredPrefix: string;
  ofText: string;
  tableSummarySuffix: string;
  emptyNoResultsTitle: string;
  emptyNoResultsDesc: string;
  emptyNoFilterTitle: string;
  emptyNoFilterDesc: string;
  prevBtn: string;
  nextBtn: string;
  pageLabel: string;
  showingLabel: string;
  perPageLabel: string;
  colIndex: string;
  colBusinessName: string;
  colProfileUrl: string;
  colSourcePage: string;
  colDetectionMethod: string;
  colConfidenceLevel: string;
  colExtractionStatus: string;
  confHigh: string;
  confMedium: string;
  confLow: string;

  // Settings Tab
  settingsTitle: string;
  settingsSubtitle: string;
  resetDefaults: string;
  languageTitle: string;
  languageSubtitle: string;
  langEnglish: string;
  langBangla: string;
  langSystem: string;
  showHideHeader: string;
  workOffHeader: string;
  statusVisible: string;
  statusHidden: string;
  statusWorking: string;
  statusDisabled: string;
  groupLayoutSections: string;
  groupExtractionOptions: string;
  groupMainActions: string;
  groupFilterSort: string;
  groupCopyExport: string;
  groupDrawerMenu: string;
  drawerCollectionTools: string;
  drawerSettingsOptions: string;
  drawerExtensionSub: string;
  drawerStartTitle: string;
  drawerStartSub: string;
  drawerStatsTitle: string;
  drawerStatsSub: string;
  drawerExportTitle: string;
  drawerExportSub: string;
  drawerClearTitle: string;
  drawerClearSub: string;
  drawerSettingsSub: string;
  drawerManualSub: string;
  drawerWorkspaceSub: string;
  drawerAndroidSub: string;
  drawerAboutTitle: string;
  drawerAboutSub: string;
  aboutTitle: string;
  aboutSubtitle: string;
  columnOrderTitle: string;
  columnOrderSubtitle: string;
  appearanceTitle: string;
  appearanceSubtitle: string;
  wallpaperToggle: string;
  wallpaperOpacityLabel: string;
  buttonGlowToggle: string;
  compactTableToggle: string;
  crawlDefaultsTitle: string;
  rowsPerPageLabel: string;
  maxPagesLabel: string;
  unlimitedLabel: string;
  quickActionsTitle: string;
  showAllButtons: string;
  enableAllButtons: string;
  focusExportOnly: string;
  colOnLabel: string;
  colOffLabel: string;

  // User Manual Tab
  manualTitle: string;
  manualSubtitle: string;
  manualDescExtract: string;
  manualDescPauseStop: string;
  manualDescClearUrl: string;
  manualDescClearData: string;
  manualDescScope: string;
  manualDescSubcat: string;
  manualDescExternal: string;
  manualDescFilters: string;
  manualDescCopyAll: string;
  manualDescCopyUnique: string;
  manualDescExportTxt: string;
  manualDescExportCsv: string;
  manualDescExportXlsx: string;
  manualDescExportJson: string;
  manualDescSaveWorkspace: string;
  manualAutoDedupeNote: string;

  // Workspace Tab
  workspaceTitle: string;
  workspaceSubtitle: string;
  clearHistoryBtn: string;
  noSavedRunsTitle: string;
  noSavedRunsDesc: string;
  loadInHunterBtn: string;
  copyToExcelBtn: string;
  pagesShort: string;

  // Chrome Extension Tab
  extTitle: string;
  extSubtitle: string;
  extDownloadBtn: string;
  extPackagingBtn: string;
  extDownloadedBadge: string;
  extInstallTitle: string;
  extInstallStep1: string;
  extInstallStep2: string;
  extInstallStep3: string;
  extInstallStep4: string;
  extInstallStep5: string;
  extInstallNote: string;
  extInspectorTitle: string;
  extPopupPreview: string;

  // Android Tab
  androidTitle: string;
  androidSubtitle: string;
  copyKotlinBtn: string;
  copiedBtn: string;
  downloadKtBtn: string;

  // Footer
  footerRights: string;
  footerSubline: string;
}

const EN: TranslationPack = {
  brandName: 'Directory Collector',
  menuTitle: 'Menu',
  navHunter: 'Link Hunter',
  navWorkspace: 'Workspace',
  navExtension: 'Extension',
  navAndroid: 'Android',
  navSettings: 'Settings',
  navManual: 'User Manual',
  openMenuAria: 'Open navigation menu',
  closeMenuAria: 'Close navigation menu',
  backBtn: 'Back',

  heroTitle: 'Directory Collector',
  heroSubtitle: 'Find and collect directory profile URLs from multiple sources.',
  tagline: 'Work Smarter, Grow Faster',
  basicMode: 'Basic Mode',
  ssrfProtected: 'SSRF-Protected',

  urlsLabel: 'Enter URLs',
  clearBtn: 'Clear',
  urlsPlaceholder: 'Enter directory URLs here...\nOne per line or comma separated.',
  extractionScope: 'Extraction Scope',
  scopeSingle: 'Single Page Extraction',
  scopeMulti: 'Multi-Page Extraction (Unlimited)',
  includeSubcategories: 'Include Subcategories',
  includeExternalCardSites: 'Include External Card Websites',
  extractProfileUrls: 'Start Collecting',
  pauseBtn: 'Pause',
  resumeBtn: 'Resume',
  stopBtn: 'Stop',
  clearDataBtn: 'Clear Data',
  statusReady: 'Ready to Start',
  statusPaused: 'Paused — click Resume to continue.',
  statusPausing: 'Pausing after current page...',
  statusResuming: 'Resuming extraction...',
  statusStopping: 'Stopping extraction...',
  statusCleared: 'Data cleared. Ready for a new extraction run.',
  statusNeedUrl: 'Please enter at least one valid public http/https directory URL.',

  sessionStatsTitle: 'Session Statistics',
  readyToStart: 'Ready to Start',
  extractingStatus: 'Collecting...',
  pausedStatus: 'Paused',
  exampleUrlsBtn: 'Example URLs',
  statTotalUrls: 'Total URLs',
  statValidUrls: 'Valid URLs',
  statDuplicates: 'Duplicates',
  statFailed: 'Failed',
  statBusinesses: 'Businesses',
  kpiPagesAnalyzed: 'Pages Analyzed',
  kpiLinksDiscovered: 'Links Discovered',
  kpiBusinessLinks: 'Business Links',
  kpiExcludedLinks: 'Excluded Links',
  kpiDupesRemoved: 'Dupes Removed',
  kpiHighConf: 'High Confidence',
  kpiMediumConf: 'Medium Confidence',
  kpiLowConf: 'Low Confidence',
  kpiFailedPages: 'Failed Pages',
  resultsPreviewTitle: 'Results Preview',
  viewAllBtn: 'View All',
  collapseBtn: 'Preview',
  confidenceFilterLabel: 'Confidence Filter',

  failedPagesTitle: 'Restricted / Failed Pages',
  openExtensionLink: 'Open Extension →',

  filterAll: 'All Business Links',
  filterHigh: 'High Confidence',
  filterMedium: 'Medium Confidence',
  filterLow: 'Low Confidence',
  filterUnique: 'Unique URLs',
  filterCurrentPage: 'Current Page Results',
  filterAllPages: 'All Pages Results',
  searchPlaceholder: 'Search results...',
  sortDiscovery: 'Sort: Newest',
  sortNameAsc: 'Sort: Name A→Z',
  sortNameDesc: 'Sort: Name Z→A',
  sortUrlAsc: 'Sort: URL A→Z',
  sortConfDesc: 'Sort: Confidence High→Low',
  copyAllExcel: 'Copy All Business Links',
  copyUnique: 'Copy Unique Links',
  exportTxt: 'Export TXT',
  exportCsv: 'Export CSV',
  exportXlsx: 'Export XLSX',
  exportJson: 'Export JSON',
  saveWorkspace: 'Save to Workspace',
  autoDedupeNote: 'Duplicate URLs are automatically removed in the background.',

  totalFilteredPrefix: 'Total filtered:',
  ofText: 'of',
  tableSummarySuffix: 'business profile URLs · 50 per page (one-click Excel copy includes all pages)',
  emptyNoResultsTitle: 'No results yet',
  emptyNoResultsDesc: 'Start collecting to see the data here',
  emptyNoFilterTitle: 'No results match your current filter',
  emptyNoFilterDesc:
    'Try switching the confidence filter, clearing the search box, or selecting All Pages Results.',
  prevBtn: 'Prev',
  nextBtn: 'Next',
  pageLabel: 'Page',
  showingLabel: 'Showing',
  perPageLabel: '50/page',
  colIndex: '#',
  colBusinessName: 'Business Name',
  colProfileUrl: 'Business Profile URL',
  colSourcePage: 'Source Listing Page',
  colDetectionMethod: 'Detection Method',
  colConfidenceLevel: 'Confidence Level',
  colExtractionStatus: 'Extraction Status',
  confHigh: 'High',
  confMedium: 'Medium',
  confLow: 'Low',

  settingsTitle: 'Settings',
  settingsSubtitle:
    'Configure language, button visibility/activity with dual ON/OFF switches, and customize result table column order. Hidden buttons collapse cleanly so neighbors reflow automatically.',
  resetDefaults: 'Reset All Defaults',
  languageTitle: 'Language',
  languageSubtitle: 'Choose the display language for the entire tool.',
  langEnglish: 'English',
  langBangla: 'Bangla',
  langSystem: 'System Language',
  showHideHeader: 'Show / Hide',
  workOffHeader: 'Work / Off',
  statusVisible: 'Visible',
  statusHidden: 'Hidden',
  statusWorking: 'Working',
  statusDisabled: 'Disabled',
  groupLayoutSections: 'Layout & Sections',
  groupExtractionOptions: 'Extraction Options',
  groupMainActions: 'Main Actions',
  groupFilterSort: 'Filter & Sort',
  groupCopyExport: 'Copy & Export',
  groupDrawerMenu: 'Drawer Menu',
  drawerCollectionTools: 'COLLECTION TOOLS',
  drawerSettingsOptions: 'SETTINGS & OPTIONS',
  drawerExtensionSub: 'Download Chrome extension ZIP',
  drawerStartTitle: 'Start Collection',
  drawerStartSub: 'Collect directory profile URLs now',
  drawerStatsTitle: 'Session Statistics',
  drawerStatsSub: 'View current session details',
  drawerExportTitle: 'Export Results',
  drawerExportSub: 'Download your results',
  drawerClearTitle: 'Clear All',
  drawerClearSub: 'Reset current session',
  drawerSettingsSub: 'Customize your experience',
  drawerManualSub: 'Learn how to use this tool',
  drawerWorkspaceSub: 'Saved runs & snapshots',
  drawerAndroidSub: 'Android WebView Kotlin bridge',
  drawerAboutTitle: 'About',
  drawerAboutSub: 'App information & version',
  aboutTitle: 'About Directory Collector',
  aboutSubtitle: 'App information, version details, and platform overview.',
  columnOrderTitle: 'Result Column Order & Visibility',
  columnOrderSubtitle:
    'Drag rows or use Up/Down arrows to reorder columns, and toggle any column ON or OFF.',
  appearanceTitle: 'Cosmic Theme & Display',
  appearanceSubtitle: 'Customize the dark cosmic wallpaper, glowing buttons, and table density.',
  wallpaperToggle: 'Cosmic Dark Wallpaper',
  wallpaperOpacityLabel: 'Wallpaper Intensity',
  buttonGlowToggle: 'Glowing Buttons',
  compactTableToggle: 'Compact Table Rows',
  crawlDefaultsTitle: 'Pagination & Crawl Limits',
  rowsPerPageLabel: 'Rows Per Page',
  maxPagesLabel: 'Multi-Page Crawl Limit',
  unlimitedLabel: 'Unlimited',
  quickActionsTitle: 'Quick Control Presets',
  showAllButtons: 'Show All Buttons',
  enableAllButtons: 'Enable All Buttons',
  focusExportOnly: 'Minimal Mode',
  colOnLabel: 'ON',
  colOffLabel: 'OFF',

  manualTitle: 'User Manual',
  manualSubtitle:
    'Below are exact visual previews of every control (demo buttons are inert and do not run actions). Each card explains what the control does.',
  manualDescExtract:
    'Starts the 4-stage extraction pipeline across all public directory URLs in the input box. Once clicked, compact Pause and Stop buttons appear in this same slot.',
  manualDescPauseStop:
    'While extracting, Pause temporarily halts the queue (Resume continues) and Stop ends the active run cleanly.',
  manualDescClearUrl:
    'Clears all text inside the URL input box without deleting already collected results.',
  manualDescClearData:
    'Stops any active run and resets the results table, failed pages list, and all 9 KPI counters.',
  manualDescScope:
    'Single Page scans only the URLs provided. Multi-Page automatically follows pagination links and (when enabled) subcategories.',
  manualDescSubcat:
    'In Multi-Page mode, discovers and enqueues subcategory and location listing pages under the same directory.',
  manualDescExternal:
    'Also collects external business websites linked directly inside directory listing cards.',
  manualDescFilters:
    'Filter collected records by confidence score: High (≥60), Medium (36–59), Low (22–35), or Unique URLs.',
  manualDescCopyAll:
    'Copies every filtered row across all 50-row pages in tab-separated format (with headers) ready to paste straight into Excel or Google Sheets.',
  manualDescCopyUnique:
    'Copies only unique business profile URLs across all pages to the clipboard.',
  manualDescExportTxt:
    'Downloads all collected profile URLs as a plain .txt file (one URL per line).',
  manualDescExportCsv:
    'Downloads all columns as a formula-safe UTF-8 .csv spreadsheet.',
  manualDescExportXlsx:
    'Downloads a native Microsoft Excel (.xlsx) workbook with a sheet named "Directory Profile URLs".',
  manualDescExportJson:
    'Downloads full structured JSON records including confidence scores and detection metadata.',
  manualDescSaveWorkspace:
    'Saves the current results and KPI summary to browser Workspace history so you can reload it later.',
  manualAutoDedupeNote:
    'Automatic Deduplication: Duplicate URLs are automatically detected and removed in the background during extraction and snapshot loading, keeping the highest score and richest business name.',

  workspaceTitle: 'Workspace & Run History',
  workspaceSubtitle:
    'Saved extraction runs stored locally in your browser. Reload any snapshot into Link Hunter or export it anytime.',
  clearHistoryBtn: 'Clear History',
  noSavedRunsTitle: 'No saved runs yet',
  noSavedRunsDesc:
    'Run an extraction and click Save to Workspace to store snapshots locally in your browser.',
  loadInHunterBtn: 'Load in Link Hunter',
  copyToExcelBtn: 'Copy to Excel',
  pagesShort: 'Pages',

  extTitle: 'Ready-to-Load Chrome Extension Package',
  extSubtitle:
    'Runs directly inside Chrome using the active tab rendered DOM for JS-heavy directories, background tab capture for multi-page crawling, and DuckDuckGo HTML fallback when needed.',
  extDownloadBtn: 'Download Chrome Extension (.zip)',
  extPackagingBtn: 'Packaging ZIP...',
  extDownloadedBadge: 'ZIP Downloaded',
  extInstallTitle: 'How to Install',
  extInstallStep1: 'Download and unzip the extension archive to a permanent folder.',
  extInstallStep2: 'Open Chrome and go to chrome://extensions',
  extInstallStep3: 'Turn on Developer mode in the top-right corner.',
  extInstallStep4: 'Click Load unpacked and pick the folder containing manifest.json.',
  extInstallStep5: 'Pin it to your toolbar and click Scan Active Tab on any directory page.',
  extInstallNote:
    'Includes real generated PNG icons (16, 48, 128 px), Manifest V3 CSP compliance, built-in URL normalization, live tab DOM extraction, CSV formula protection, and zero external API keys needed.',
  extInspectorTitle: 'Extension Source Inspector',
  extPopupPreview: 'Popup Preview',

  androidTitle: 'NativeHunterBridge.kt (ConcurrentHashMap + WebView)',
  androidSubtitle:
    'Production Kotlin bridge implementing Stage 1 manual redirect HTTP fetch with gzip/deflate decoding, Stage 2 hidden Chromium WebView (images disabled, auto-scroll, clean destroy), and zero-drop payload retrieval via takeResult(reqId).',
  copyKotlinBtn: 'Copy Kotlin',
  copiedBtn: 'Copied',
  downloadKtBtn: 'Download .kt',

  footerRights: 'All Rights Reserved.',
  footerSubline: 'Directory Collector · Web, Chrome Extension & Android APK Bridge',
};

const BN: TranslationPack = {
  brandName: 'Directory Collector',
  menuTitle: 'মেনু',
  navHunter: 'Link Hunter',
  navWorkspace: 'Workspace',
  navExtension: 'Extension',
  navAndroid: 'Android',
  navSettings: 'Settings',
  navManual: 'User Manual',
  openMenuAria: 'নেভিগেশন মেনু খুলুন',
  closeMenuAria: 'নেভিগেশন মেনু বন্ধ করুন',
  backBtn: 'ফিরে যান',

  heroTitle: 'Directory Collector',
  heroSubtitle: 'একাধিক সোর্স থেকে ডিরেক্টরি প্রোফাইল URL খুঁজুন ও সংগ্রহ করুন।',
  tagline: 'স্মার্ট কাজ, দ্রুত অগ্রগতি',
  basicMode: 'বেসিক মোড',
  ssrfProtected: 'SSRF-সুরক্ষিত',

  urlsLabel: 'Enter URLs',
  clearBtn: 'মুছুন',
  urlsPlaceholder: 'এখানে ডিরেক্টরি URL দিন...\nপ্রতি লাইনে একটি বা কমা দিয়ে আলাদা করুন।',
  extractionScope: 'Extraction Scope',
  scopeSingle: 'Single Page Extraction',
  scopeMulti: 'Multi-Page Extraction (Unlimited)',
  includeSubcategories: 'Include Subcategories',
  includeExternalCardSites: 'Include External Card Websites',
  extractProfileUrls: 'Start Collecting',
  pauseBtn: 'Pause',
  resumeBtn: 'Resume',
  stopBtn: 'Stop',
  clearDataBtn: 'Clear Data',
  statusReady: 'শুরু করতে প্রস্তুত',
  statusPaused: 'বিরতিতে আছে — চালু করতে Resume বাটনে ক্লিক করুন।',
  statusPausing: 'বর্তমান পেজ শেষে বিরতি নেওয়া হচ্ছে...',
  statusResuming: 'এক্সট্রাকশন আবার চালু হচ্ছে...',
  statusStopping: 'এক্সট্রাকশন বন্ধ করা হচ্ছে...',
  statusCleared: 'সব ডাটা মুছে ফেলা হয়েছে। নতুন কাজের জন্য প্রস্তুত।',
  statusNeedUrl: 'অনুগ্রহ করে অন্তত একটি সঠিক পাবলিক http/https URL দিন।',

  sessionStatsTitle: 'Session Statistics',
  readyToStart: 'Ready to Start',
  extractingStatus: 'সংগ্রহ হচ্ছে...',
  pausedStatus: 'বিরতিতে',
  exampleUrlsBtn: 'Example URLs',
  statTotalUrls: 'মোট URL',
  statValidUrls: 'সঠিক URL',
  statDuplicates: 'ডুপ্লিকেট',
  statFailed: 'ব্যর্থ',
  statBusinesses: 'বিজনেস',
  kpiPagesAnalyzed: 'Pages Analyzed',
  kpiLinksDiscovered: 'Links Discovered',
  kpiBusinessLinks: 'Business Links',
  kpiExcludedLinks: 'Excluded Links',
  kpiDupesRemoved: 'Dupes Removed',
  kpiHighConf: 'High Confidence',
  kpiMediumConf: 'Medium Confidence',
  kpiLowConf: 'Low Confidence',
  kpiFailedPages: 'Failed Pages',
  resultsPreviewTitle: 'Results Preview',
  viewAllBtn: 'View All',
  collapseBtn: 'Preview',
  confidenceFilterLabel: 'Confidence Filter',

  failedPagesTitle: 'সীমাবদ্ধ / ব্যর্থ পেজ',
  openExtensionLink: 'Extension খুলুন →',

  filterAll: 'All Business Links',
  filterHigh: 'High Confidence',
  filterMedium: 'Medium Confidence',
  filterLow: 'Low Confidence',
  filterUnique: 'Unique URLs',
  filterCurrentPage: 'Current Page Results',
  filterAllPages: 'All Pages Results',
  searchPlaceholder: 'রেজাল্ট খুঁজুন...',
  sortDiscovery: 'সাজান: Newest',
  sortNameAsc: 'সাজান: Name A→Z',
  sortNameDesc: 'সাজান: Name Z→A',
  sortUrlAsc: 'সাজান: URL A→Z',
  sortConfDesc: 'সাজান: Confidence High→Low',
  copyAllExcel: 'Copy All Business Links',
  copyUnique: 'Copy Unique Links',
  exportTxt: 'Export TXT',
  exportCsv: 'Export CSV',
  exportXlsx: 'Export XLSX',
  exportJson: 'Export JSON',
  saveWorkspace: 'Save to Workspace',
  autoDedupeNote: 'ডুপ্লিকেট URL ব্যাকগ্রাউন্ডে অটোমেটিক রিমুভ হয়ে যায়।',

  totalFilteredPrefix: 'মোট ফিল্টারকৃত:',
  ofText: 'এর মধ্যে',
  tableSummarySuffix: 'টি বিজনেস প্রোফাইল URL · প্রতি পেজে ৫০টি (এক ক্লিকে Excel কপিতে সব পেজ কপি হবে)',
  emptyNoResultsTitle: 'এখনো কোনো রেজাল্ট নেই',
  emptyNoResultsDesc: 'ডাটা দেখতে সংগ্রহ শুরু করুন',
  emptyNoFilterTitle: 'বর্তমান ফিল্টারে কোনো রেজাল্ট পাওয়া যায়নি',
  emptyNoFilterDesc:
    'কনফিডেন্স ফিল্টার পরিবর্তন করুন, সার্চ বক্স খালি করুন বা All Pages Results সিলেক্ট করুন।',
  prevBtn: 'আগে',
  nextBtn: 'পরে',
  pageLabel: 'পেজ',
  showingLabel: 'দেখানো হচ্ছে',
  perPageLabel: '৫০/পেজ',
  colIndex: '#',
  colBusinessName: 'বিজনেস নাম',
  colProfileUrl: 'বিজনেস প্রোফাইল URL',
  colSourcePage: 'সোর্স লিস্টিং পেজ',
  colDetectionMethod: 'শনাক্তকরণ পদ্ধতি',
  colConfidenceLevel: 'কনফিডেন্স লেভেল',
  colExtractionStatus: 'এক্সট্রাকশন স্ট্যাটাস',
  confHigh: 'High',
  confMedium: 'Medium',
  confLow: 'Low',

  settingsTitle: 'সেটিংস',
  settingsSubtitle:
    'ভাষা পরিবর্তন করুন, প্রতিটি বাটনের জন্য দুটি ON/OFF সুইচ (Show/Hide এবং Work/Off) নিয়ন্ত্রণ করুন এবং রেজাল্ট টেবিলের কলামগুলো নিজের ইচ্ছামতো সাজিয়ে নিন।',
  resetDefaults: 'ডিফল্ট রিসেট করুন',
  languageTitle: 'ভাষা (Language)',
  languageSubtitle: 'পুরো টুলের ভাষা নির্বাচন করুন।',
  langEnglish: 'English',
  langBangla: 'বাংলা',
  langSystem: 'System Language',
  showHideHeader: 'Show / Hide',
  workOffHeader: 'Work / Off',
  statusVisible: 'দৃশ্যমান',
  statusHidden: 'লুকানো',
  statusWorking: 'সক্রিয়',
  statusDisabled: 'নিষ্ক্রিয়',
  groupLayoutSections: 'লেআউট ও সেকশন',
  groupExtractionOptions: 'এক্সট্রাকশন অপশন',
  groupMainActions: 'মূল অ্যাকশন',
  groupFilterSort: 'ফিল্টার ও সর্ট',
  groupCopyExport: 'কপি ও এক্সপোর্ট',
  groupDrawerMenu: 'মেনুবার (Drawer Menu)',
  drawerCollectionTools: 'COLLECTION TOOLS',
  drawerSettingsOptions: 'SETTINGS & OPTIONS',
  drawerExtensionSub: 'Chrome Extension ZIP ডাউনলোড করুন',
  drawerStartTitle: 'Start Collection',
  drawerStartSub: 'এখনই প্রোফাইল URL সংগ্রহ শুরু করুন',
  drawerStatsTitle: 'Session Statistics',
  drawerStatsSub: 'বর্তমান সেশনের বিস্তারিত দেখুন',
  drawerExportTitle: 'Export Results',
  drawerExportSub: 'আপনার রেজাল্ট ডাউনলোড করুন',
  drawerClearTitle: 'Clear All',
  drawerClearSub: 'বর্তমান সেশন রিসেট করুন',
  drawerSettingsSub: 'আপনার পছন্দমতো কাস্টমাইজ করুন',
  drawerManualSub: 'টুলটি ব্যবহারের নিয়ম জানুন',
  drawerWorkspaceSub: 'সেভ করা রান ও স্ন্যাপশট',
  drawerAndroidSub: 'Android WebView Kotlin ব্রিজ',
  drawerAboutTitle: 'About',
  drawerAboutSub: 'অ্যাপের তথ্য ও ভার্সন',
  aboutTitle: 'Directory Collector সম্পর্কে',
  aboutSubtitle: 'অ্যাপের তথ্য, ভার্সন বিবরণ ও প্ল্যাটফর্ম পরিচিতি।',
  columnOrderTitle: 'রেজাল্ট কলামের ক্রম ও অন/অফ',
  columnOrderSubtitle:
    'ড্র্যাগ করে বা তীর (↑ / ↓) বাটনে ক্লিক করে কলাম সাজান এবং যেকোনো কলাম ON/OFF করুন।',
  appearanceTitle: 'কসমিক থিম ও ডিসপ্লে',
  appearanceSubtitle: 'ডার্ক কসমিক ওয়ালপেপার, গ্লোয়িং বাটন ও টেবিল ডেনসিটি কাস্টমাইজ করুন।',
  wallpaperToggle: 'কসমিক ডার্ক ওয়ালপেপার',
  wallpaperOpacityLabel: 'ওয়ালপেপার উজ্জ্বলতা',
  buttonGlowToggle: 'গ্লোয়িং বাটন ইফেক্ট',
  compactTableToggle: 'কমপ্যাক্ট টেবিল রো',
  crawlDefaultsTitle: 'পেজিনেশন ও ক্রল লিমিট',
  rowsPerPageLabel: 'প্রতি পেজে সারি',
  maxPagesLabel: 'মাল্টি-পেজ ক্রল লিমিট',
  unlimitedLabel: 'আনলিমিটেড',
  quickActionsTitle: 'কুইক কন্ট্রোল প্রিসেট',
  showAllButtons: 'সব বাটন দেখান',
  enableAllButtons: 'সব বাটন চালু করুন',
  focusExportOnly: 'মিনিমাল মোড',
  colOnLabel: 'ON',
  colOffLabel: 'OFF',

  manualTitle: 'ইউজার ম্যানুয়াল',
  manualSubtitle:
    'নিচে প্রতিটি বাটনের অবিকল ডেমো দেওয়া হয়েছে (ডেমো বাটনগুলোতে ক্লিক করলে কোনো কাজ হবে না)। প্রতিটি বাটনের নিচে তার ব্যবহার দেওয়া আছে।',
  manualDescExtract:
    'ইনপুট বক্সে দেওয়া সব পাবলিক ডিরেক্টরি বা লিস্টিং URL থেকে ৪-স্টেজ পাইপলাইনে বিজনেস প্রোফাইল URL সংগ্রহ শুরু করে। ক্লিক দিলে এই বাটনের জায়গায় ছোট করে Pause ও Stop বাটন দুটি চলে আসে।',
  manualDescPauseStop:
    'এক্সট্রাকশন চলার সময় Pause দিয়ে কাজ সাময়িকভাবে থামানো যায় (পরে Resume করে আবার চালানো যায়) এবং Stop দিয়ে চলমান কিউ পুরোপুরি বন্ধ করা যায়।',
  manualDescClearUrl:
    'URL ইনপুট টেক্সট বক্সের সব লেখা এক ক্লিকে মুছে ফেলে (সংগৃহীত রেজাল্ট অক্ষত থাকে)।',
  manualDescClearData:
    'চলমান কাজ থামিয়ে টেবিলের সব রেজাল্ট, ফেইল্ড পেজ লিস্ট এবং সব ৯টি KPI কাউন্টার রিসেট করে দেয়।',
  manualDescScope:
    'Single Page কেবল দেওয়া লিংকটিই স্ক্যান করে। Multi-Page সিলেক্ট করলে পেজিনেশন ও (অপশন অন থাকলে) সাবক্যাটাগরি লিংক নিজে থেকে খুঁজে একের পর এক স্ক্যান করে।',
  manualDescSubcat:
    'Multi-Page মোডে মূল ডিরেক্টরির ভিতরের সাবক্যাটাগরি ও লোকেশন পেজগুলো অটোমেটিক কিউতে যুক্ত করে।',
  manualDescExternal:
    'ডিরেক্টরি কার্ডের ভেতর থাকা বাহ্যিক বিজনেস ওয়েবসাইটের লিংকও সংগ্রহ করতে এই চেকবক্স চালু রাখুন।',
  manualDescFilters:
    'স্কোর অনুযায়ী রেজাল্ট ফিল্টার করে: High (≥60), Medium (36–59), Low (22–35) অথবা শুধুমাত্র Unique URLs দেখায়।',
  manualDescCopyAll:
    'টেবিলে ৫০টি করে পেজ থাকলেও এক ক্লিকে সব পেজের ফিল্টারকৃত রেজাল্ট Excel-এর জন্য কলামসহ (TSV ফরম্যাটে) কপি করে।',
  manualDescCopyUnique:
    'সব পেজ থেকে শুধুমাত্র ইউনিক (ডুপ্লিকেট মুক্ত) বিজনেস প্রোফাইল URL গুলো ক্লিপবোর্ডে কপি করে।',
  manualDescExportTxt:
    'সব প্রোফাইল URL প্রতি লাইনে একটি করে সাধারণ .txt ফাইল হিসেবে ডাউনলোড করে।',
  manualDescExportCsv:
    'ফর্মুলা-সেফ UTF-8 CSV ফাইল হিসেবে সব কলামসহ ডাউনলোড করে।',
  manualDescExportXlsx:
    '"Directory Profile URLs" নামের শিটসহ সরাসরি আসল Microsoft Excel (.xlsx) ফাইল ডাউনলোড করে।',
  manualDescExportJson:
    'ডেভেলপার ও অটোমেশনের জন্য সম্পূর্ণ স্কোর ও মেটাডেটাসহ .json ফাইল ডাউনলোড করে।',
  manualDescSaveWorkspace:
    'বর্তমান সব রেজাল্ট ও পরিসংখ্যান ব্রাউজারের Workspace ইতিহাসে সংরক্ষণ করে যাতে পরে আবার লোড করা যায়।',
  manualAutoDedupeNote:
    'অটো ডুপ্লিকেট রিমুভ: এক্সট্রাকশন চলাকালীন এবং Workspace থেকে ডাটা লোড করার সময় ডুপ্লিকেট URL গুলো ব্যাকগ্রাউন্ডে নিজে থেকেই মুছে যায় এবং সর্বোচ্চ স্কোরের নাম ও লিংক রাখা হয়।',

  workspaceTitle: 'Workspace ও রানের ইতিহাস',
  workspaceSubtitle:
    'ব্রাউজারে সংরক্ষিত এক্সট্রাকশন স্ন্যাপশট। যেকোনো রান আবার Link Hunter-এ লোড করুন বা এক্সপোর্ট করুন।',
  clearHistoryBtn: 'ইতিহাস মুছুন',
  noSavedRunsTitle: 'এখনো কোনো সেভ করা রান নেই',
  noSavedRunsDesc:
    'এক্সট্রাকশন করে Save to Workspace বাটনে ক্লিক করলে স্ন্যাপশট এখানে সংরক্ষিত থাকবে।',
  loadInHunterBtn: 'Link Hunter-এ লোড করুন',
  copyToExcelBtn: 'Copy to Excel',
  pagesShort: 'পেজ',

  extTitle: 'রেডি-টু-লোড Chrome Extension প্যাকেজ',
  extSubtitle:
    'কোনো API Key ছাড়াই সরাসরি আপনার Chrome ব্রাউজারে কাজ করে—লাইভ ট্যাব DOM, ব্যাকগ্রাউন্ড ট্যাব মাল্টি-পেজ ক্রল এবং DuckDuckGo HTML ফলব্যাকসহ।',
  extDownloadBtn: 'Download Chrome Extension (.zip)',
  extPackagingBtn: 'ZIP তৈরি হচ্ছে...',
  extDownloadedBadge: 'ZIP ডাউনলোড সম্পন্ন',
  extInstallTitle: 'ইনস্টল করার নিয়ম',
  extInstallStep1: 'উপরের বাটন থেকে ZIP ফাইলটি ডাউনলোড করে আনজিপ করুন।',
  extInstallStep2: 'Chrome ব্রাউজারে গিয়ে লিখুন: chrome://extensions',
  extInstallStep3: 'উপরের ডান দিকে Developer mode অন করুন।',
  extInstallStep4: 'Load unpacked-এ ক্লিক করে manifest.json থাকা আনজিপ করা ফোল্ডারটি সিলেক্ট করুন।',
  extInstallStep5: 'কোনো API Key সেটআপ ছাড়াই যেকোনো ডিরেক্টরি পেজ থেকে সরাসরি প্রোফাইল URL কালেক্ট করুন।',
  extInstallNote:
    'এর সাথে আসল PNG আইকন (16, 48, 128 px), Manifest V3 CSP কমপ্লায়েন্স, বিল্ট-ইন URL নরম্যালাইজেশন, লাইভ ট্যাব DOM এক্সট্রাকশন এবং ফর্মুলা-সেফ CSV এক্সপোর্ট রয়েছে—কোনো API Key প্রয়োজন নেই।',
  extInspectorTitle: 'Extension সোর্স কোড ইন্সপেক্টর',
  extPopupPreview: 'পপআপ প্রিভিউ',

  androidTitle: 'NativeHunterBridge.kt (ConcurrentHashMap + WebView)',
  androidSubtitle:
    'Android APK-এর জন্য Stage 1 ম্যানুয়াল রিডাইরেক্ট HTTP ফেচ, Stage 2 হিডেন Chromium WebView এবং takeResult(reqId) জিরো-ড্রপ ব্রিজ।',
  copyKotlinBtn: 'Kotlin কপি করুন',
  copiedBtn: 'কপি হয়েছে',
  downloadKtBtn: '.kt ডাউনলোড করুন',

  footerRights: 'সর্বস্বত্ব সংরক্ষিত।',
  footerSubline: 'Directory Collector · Web, Chrome Extension & Android APK Bridge',
};

export function getTranslations(lang: ResolvedLanguage): TranslationPack {
  return lang === 'bn' ? BN : EN;
}
