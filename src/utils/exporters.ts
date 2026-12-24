import * as XLSX from 'xlsx';
import type { HunterItem } from '../../shared/types.ts';
import { isAndroidApp, saveBlobOnAndroid } from './androidRuntimeAdapter.ts';

function sanitizeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  // Neutralize CSV formula injection (Excel / Sheets)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function triggerDownload(blob: Blob, filename: string): void {
  if (isAndroidApp()) {
    void saveBlobOnAndroid(blob, filename, blob.type || 'application/octet-stream');
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatDateStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}`;
}

export function exportAsTxt(items: HunterItem[], uniqueOnly = false): void {
  const list = uniqueOnly ? dedupeItems(items) : items;
  const content = list.map((item) => item.profileUrl).join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, `directory-profile-urls_${formatDateStamp()}.txt`);
}

export function exportAsCsv(items: HunterItem[]): void {
  const headers = [
    '#',
    'Business Name',
    'Business Profile URL',
    'Source Listing Page',
    'Detection Method',
    'Confidence Level',
    'Score',
    'Extraction Status',
  ];
  const rows = items.map((item, idx) =>
    [
      idx + 1,
      item.businessName,
      item.profileUrl,
      item.sourcePageUrl,
      item.detectionMethod,
      item.confidenceLevel,
      item.score,
      item.extractionStatus,
    ]
      .map(sanitizeCsvCell)
      .join(','),
  );
  const csv = '\uFEFF' + [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, `directory-profile-urls_${formatDateStamp()}.csv`);
}

export function exportAsXlsx(items: HunterItem[]): void {
  const data = items.map((item, idx) => ({
    '#': idx + 1,
    'Business Name': /^[=+\-@\t\r]/.test(item.businessName)
      ? `'${item.businessName}`
      : item.businessName,
    'Business Profile URL': item.profileUrl,
    'Source Listing Page': item.sourcePageUrl,
    'Detection Method': item.detectionMethod,
    'Confidence Level': item.confidenceLevel,
    Score: item.score,
    'Extraction Status': item.extractionStatus,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 30 },
    { wch: 46 },
    { wch: 40 },
    { wch: 28 },
    { wch: 16 },
    { wch: 9 },
    { wch: 24 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Directory Profile URLs');
  const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, `directory-profile-urls_${formatDateStamp()}.xlsx`);
}

export function exportAsJson(items: HunterItem[]): void {
  const payload = {
    tool: 'Directory Profile URL Collector (Business Link Hunter)',
    copyright: '© 2026 Bikash Ahammed. All Rights Reserved.',
    authorLinkedIn: 'https://www.linkedin.com/in/bikash-ahammed-b351b7443',
    exportedAt: new Date().toISOString(),
    totalRecords: items.length,
    items,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, `directory-profile-urls_${formatDateStamp()}.json`);
}

export function dedupeItems(items: HunterItem[]): HunterItem[] {
  const map = new Map<string, HunterItem>();
  for (const item of items) {
    const existing = map.get(item.dedupeKey);
    if (!existing) {
      map.set(item.dedupeKey, item);
    } else {
      const winner = item.score > existing.score ? item : existing;
      const bestName =
        item.businessName !== 'Not Detected' &&
        (existing.businessName === 'Not Detected' ||
          item.businessName.length > existing.businessName.length)
          ? item.businessName
          : existing.businessName;
      map.set(item.dedupeKey, {
        ...winner,
        businessName: bestName,
      });
    }
  }
  return Array.from(map.values());
}

export async function copyUrlsToClipboard(urls: string[]): Promise<boolean> {
  return copyRawTextToClipboard(urls.join('\n'));
}

function getColumnValue(
  item: HunterItem,
  idx: number,
  colId: string,
): string {
  switch (colId) {
    case 'index':
      return String(idx + 1);
    case 'businessName':
      return item.businessName;
    case 'profileUrl':
      return item.profileUrl;
    case 'sourcePageUrl':
      return item.sourcePageUrl;
    case 'detectionMethod':
      return item.detectionMethod;
    case 'confidenceLevel':
      return `${item.confidenceLevel} (${item.score})`;
    case 'extractionStatus':
      return item.extractionStatus;
    default:
      return '';
  }
}

export async function copyItemsForExcel(
  items: HunterItem[],
  columnOrder: string[],
  columnLabels: Record<string, string>,
): Promise<boolean> {
  const safeCell = (val: string) => {
    const clean = val.replace(/[\t\r\n]+/g, ' ').trim();
    return /^[=+\-@]/.test(clean) ? `'${clean}` : clean;
  };
  const header = columnOrder.map((id) => safeCell(columnLabels[id] || id)).join('\t');
  const rows = items.map((item, idx) =>
    columnOrder.map((id) => safeCell(getColumnValue(item, idx, id))).join('\t'),
  );
  return copyRawTextToClipboard([header, ...rows].join('\n'));
}

async function copyRawTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }
}
