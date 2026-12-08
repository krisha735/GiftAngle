import {
  ClassDistributionItem,
  DatasetFormat,
  DatasetRecord,
  ParsedDatasetResult,
  TargetMode,
} from '../types/giftangle';

const STORE_REQUIRED_COLUMNS = [
  'Child_Name',
  'Age',
  'Gender',
  'Country',
  'Gift_Item',
  'Gift_Category',
  'Gift_Price',
  'Delivery_Date',
  'Delivery_Status',
  'Feedback',
] as const;

const EVERYDAY_UTILITY_CATEGORIES = new Set(['clothes', 'electronics', 'sports']);
const PLAY_KEEPSAKE_CATEGORIES = new Set(['toys', 'arts & crafts', 'arts and crafts', 'books']);

function normalizeHeaderName(header: string): string {
  return header.trim().replace(/^\uFEFF/, '');
}

export function detectDelimiter(content: string, fileName?: string): ',' | '\t' {
  if (fileName?.toLowerCase().endsWith('.tsv')) {
    return '\t';
  }
  const firstLine = content.split(/\r?\n/)[0] ?? '';
  let commaCount = 0;
  let tabCount = 0;
  let inQuotes = false;

  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ',') commaCount++;
      if (ch === '\t') tabCount++;
    }
  }

  return tabCount > commaCount ? '\t' : ',';
}

export function parseDelimitedRows(content: string, delimiter: ',' | '\t'): string[][] {
  const cleanContent = content.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanContent.length; i++) {
    const ch = cleanContent[i];
    const next = cleanContent[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function getPriceBracket(priceStr: string): string {
  const numeric = Number.parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(numeric)) return '';
  if (numeric < 25) return 'budget';
  if (numeric <= 60) return 'midrange';
  return 'premium';
}

export function mapStoreDirectionLabel(category: string): string | null {
  const normalized = category.trim().toLowerCase();
  if (!normalized) return null;
  if (EVERYDAY_UTILITY_CATEGORIES.has(normalized)) return 'Everyday Utility';
  if (PLAY_KEEPSAKE_CATEGORIES.has(normalized)) return 'Play & Keepsake';
  return null;
}

export function mapStoreSatisfactionLabel(feedback: string): string | null {
  const normalized = feedback.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'happy') return 'Happy';
  if (normalized === 'neutral' || normalized === 'unhappy') return 'Not Happy';
  return 'Not Happy';
}

function buildDescriptiveTextFromStoreRow(
  rowObj: Record<string, string>,
  targetMode: TargetMode,
): string {
  // Check if a standalone 'text' column already exists and is non-empty
  const standaloneTextKey = Object.keys(rowObj).find((k) => k.toLowerCase() === 'text');
  if (standaloneTextKey && rowObj[standaloneTextKey]?.trim()) {
    return rowObj[standaloneTextKey].trim();
  }

  const item = rowObj.Gift_Item || 'unknown gift';
  const category = rowObj.Gift_Category || '';
  const age = rowObj.Age ? `age ${rowObj.Age}` : '';
  const gender = rowObj.Gender || '';
  const country = rowObj.Country ? `country ${rowObj.Country}` : '';
  const priceBracket = rowObj.Gift_Price ? getPriceBracket(rowObj.Gift_Price) : '';
  const priceText = rowObj.Gift_Price
    ? `price ${rowObj.Gift_Price}${priceBracket ? ` ${priceBracket}` : ''}`
    : '';
  const deliveryStatus = rowObj.Delivery_Status ? `delivery ${rowObj.Delivery_Status}` : '';
  const feedback = rowObj.Feedback ? `feedback ${rowObj.Feedback}` : '';

  // Exclude the target-defining column from synthesized text to prevent target leakage
  if (targetMode === 'direction') {
    return [item, age, gender, country, priceText, deliveryStatus, feedback]
      .filter(Boolean)
      .join(' ');
  }

  return [item, category, age, gender, country, priceText, deliveryStatus]
    .filter(Boolean)
    .join(' ');
}

export function computeClassDistribution(records: DatasetRecord[]): ClassDistributionItem[] {
  const validRecords = records.filter((r) => r.label.trim().length > 0);
  const total = validRecords.length;
  const counts = new Map<string, number>();

  for (const record of validRecords) {
    counts.set(record.label, (counts.get(record.label) ?? 0) + 1);
  }

  // Keep canonical binary ordering when applicable so positive class is always the 2nd class
  const entries = Array.from(counts.entries());
  const canonicalOrder = ['Everyday Utility', 'Play & Keepsake', 'Happy', 'Not Happy'];

  entries.sort((a, b) => {
    const idxA = canonicalOrder.indexOf(a[0]);
    const idxB = canonicalOrder.indexOf(b[0]);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    return a[0].localeCompare(b[0]);
  });

  return entries.map(([label, count]) => ({
    label,
    count,
    percentage: total > 0 ? (count / total) * 100 : 0,
  }));
}

export function parseDatasetContent(
  content: string,
  fileName: string,
  targetMode: TargetMode,
): ParsedDatasetResult {
  const delimiter = detectDelimiter(content, fileName);
  const rows = parseDelimitedRows(content, delimiter);

  if (rows.length < 2) {
    return {
      fileName,
      delimiter,
      format: 'two_col',
      headers: [],
      targetMode,
      records: [],
      rawRowCount: 0,
      missingRowCount: 0,
      duplicateRowCount: 0,
      isCleaned: false,
      classDistribution: [],
      validationError:
        'The uploaded file needs a header row and at least one data row.',
    };
  }

  const rawHeaders = rows[0].map(normalizeHeaderName);
  const headerLowerMap = new Map<string, string>();
  rawHeaders.forEach((h) => headerLowerMap.set(h.toLowerCase(), h));

  const isStoreFormat = STORE_REQUIRED_COLUMNS.every((col) =>
    headerLowerMap.has(col.toLowerCase()),
  );
  const textCol = headerLowerMap.get('text');
  const labelCol = headerLowerMap.get('label');

  let format: DatasetFormat;
  if (isStoreFormat) {
    format = 'store_10col';
  } else if (textCol && labelCol) {
    format = 'two_col';
  } else if (rawHeaders.length === 2) {
    format = 'two_col';
  } else {
    return {
      fileName,
      delimiter,
      format: 'two_col',
      headers: rawHeaders,
      targetMode,
      records: [],
      rawRowCount: rows.length - 1,
      missingRowCount: 0,
      duplicateRowCount: 0,
      isCleaned: false,
      classDistribution: [],
      validationError:
        'Unsupported columns. Upload either a 2-column "text, label" file or the 10-column Gift Store CSV (Child_Name, Age, Gender, Country, Gift_Item, Gift_Category, Gift_Price, Delivery_Date, Delivery_Status, Feedback).',
    };
  }

  const dataRows = rows.slice(1);
  const seenSignatures = new Set<string>();
  const records: DatasetRecord[] = [];
  let missingRowCount = 0;
  let duplicateRowCount = 0;

  for (let idx = 0; idx < dataRows.length; idx++) {
    const cells = dataRows[idx];
    const rowObj: Record<string, string> = {};
    rawHeaders.forEach((h, colIdx) => {
      rowObj[h] = (cells[colIdx] ?? '').trim();
    });

    const missingFields: string[] = [];
    let text = '';
    let label = '';

    if (format === 'two_col') {
      const tKey = textCol ?? rawHeaders[0];
      const lKey = labelCol ?? rawHeaders[1];
      text = (rowObj[tKey] ?? '').trim();
      label = (rowObj[lKey] ?? '').trim();
      if (!text) missingFields.push(tKey);
      if (!label) missingFields.push(lKey);
    } else {
      // Canonicalize store column keys for easy access
      const canonicalRow: Record<string, string> = { ...rowObj };
      for (const reqCol of STORE_REQUIRED_COLUMNS) {
        const matchedHeader = headerLowerMap.get(reqCol.toLowerCase()) ?? reqCol;
        const val = (rowObj[matchedHeader] ?? '').trim();
        canonicalRow[reqCol] = val;
        if (!val) {
          missingFields.push(reqCol);
        }
      }
      text = buildDescriptiveTextFromStoreRow(canonicalRow, targetMode);
      const mapped =
        targetMode === 'direction'
          ? mapStoreDirectionLabel(canonicalRow.Gift_Category)
          : mapStoreSatisfactionLabel(canonicalRow.Feedback);

      if (!mapped) {
        missingFields.push(targetMode === 'direction' ? 'Gift_Category' : 'Feedback');
      } else {
        label = mapped;
      }
    }

    const hasMissing = missingFields.length > 0;
    if (hasMissing) {
      missingRowCount++;
    }

    const signature =
      format === 'two_col'
        ? `${text.toLowerCase()}|||${label.toLowerCase()}`
        : rawHeaders.map((h) => (rowObj[h] ?? '').toLowerCase()).join('|||');

    const isDuplicate = seenSignatures.has(signature);
    if (isDuplicate) {
      duplicateRowCount++;
    } else {
      seenSignatures.add(signature);
    }

    records.push({
      id: idx + 1,
      text,
      label,
      rawRow: rowObj,
      hasMissing,
      isDuplicate,
      missingFields,
    });
  }

  const validRecordsForClassStats = records.filter((r) => r.label.length > 0 && r.text.length > 0);
  const classDistribution = computeClassDistribution(validRecordsForClassStats);

  if (classDistribution.length < 2) {
    return {
      fileName,
      delimiter,
      format,
      headers: rawHeaders,
      targetMode,
      records,
      rawRowCount: dataRows.length,
      missingRowCount,
      duplicateRowCount,
      isCleaned: false,
      classDistribution,
      validationError:
        'At least two distinct target classes are required for binary classification.',
    };
  }

  return {
    fileName,
    delimiter,
    format,
    headers: rawHeaders,
    targetMode,
    records,
    rawRowCount: dataRows.length,
    missingRowCount,
    duplicateRowCount,
    isCleaned: missingRowCount === 0 && duplicateRowCount === 0,
    classDistribution,
  };
}

export function cleanDatasetRecords(dataset: ParsedDatasetResult): ParsedDatasetResult {
  const seen = new Set<string>();
  const cleanedRecords: DatasetRecord[] = [];

  for (const rec of dataset.records) {
    if (rec.hasMissing || !rec.text.trim() || !rec.label.trim()) {
      continue;
    }
    const sig =
      dataset.format === 'two_col'
        ? `${rec.text.toLowerCase()}|||${rec.label.toLowerCase()}`
        : dataset.headers.map((h) => (rec.rawRow[h] ?? '').toLowerCase()).join('|||');

    if (seen.has(sig)) {
      continue;
    }
    seen.add(sig);

    cleanedRecords.push({
      ...rec,
      hasMissing: false,
      isDuplicate: false,
      missingFields: [],
    });
  }

  const reindexed = cleanedRecords.map((rec, index) => ({
    ...rec,
    id: index + 1,
  }));

  return {
    ...dataset,
    records: reindexed,
    missingRowCount: 0,
    duplicateRowCount: 0,
    isCleaned: true,
    classDistribution: computeClassDistribution(reindexed),
  };
}
