import {
  formatReportTimestamp,
  type ReportCell,
  type ReportCellFormat,
  type ReportDocument,
  type ReportTableSection,
} from './types';

type ZipEntry = {
  name: string;
  data: Uint8Array;
};

type WorksheetSpec = {
  name: string;
  xml: string;
};

const TEXT_ENCODER = new TextEncoder();

const buildCrc32Table = () => {
  const table = new Uint32Array(256);

  for (let i = 0; i < 256; i += 1) {
    let crc = i;

    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }

    table[i] = crc >>> 0;
  }

  return table;
};

const CRC32_TABLE = buildCrc32Table();

const computeCrc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff;

  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    crc = (CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }

  return (crc ^ 0xffffffff) >>> 0;
};

const toDosDateTime = (date: Date) => {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;

  return { dosTime, dosDate };
};

const buildZipArchive = (entries: ZipEntry[], timestamp: Date): Uint8Array => {
  const { dosTime, dosDate } = toDosDateTime(timestamp);
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = TEXT_ENCODER.encode(entry.name);
    const data = entry.data;
    const crc = computeCrc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, dosTime, true);
    localView.setUint16(12, dosDate, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, dosTime, true);
    centralView.setUint16(14, dosDate, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, data.length, true);
    centralView.setUint32(24, data.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;

  for (const part of centralParts) {
    centralSize += part.length;
  }

  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  endView.setUint16(20, 0, true);

  const totalLength = offset + centralSize + endRecord.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;

  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }

  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }

  output.set(endRecord, cursor);

  return output;
};

const stripInvalidXmlChars = (input: string) => {
  let result = '';

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);

    if (
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd)
    ) {
      result += input[i] ?? '';
    }
  }

  return result;
};

const escapeXml = (input: string) =>
  stripInvalidXmlChars(input)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const sanitizeSpreadsheetText = (value: string) => {
  const safe = /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;

  return escapeXml(safe);
};

const columnLetter = (columnIndex: number) => {
  let index = columnIndex + 1;
  let label = '';

  while (index > 0) {
    const remainder = (index - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    index = Math.floor((index - 1) / 26);
  }

  return label;
};

const sanitizeSheetName = (rawName: string, usedNames: Set<string>) => {
  const cleaned = rawName
    .replace(/[\\/*?:[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const base = (cleaned || 'Sheet').slice(0, 31);
  let candidate = base;
  let suffix = 2;

  while (usedNames.has(candidate.toLowerCase())) {
    const suffixText = ` ${suffix}`;
    candidate = `${base.slice(0, 31 - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  usedNames.add(candidate.toLowerCase());

  return candidate;
};

const STYLE_TITLE = 1;
const STYLE_SUBTITLE = 2;
const STYLE_HEADER = 3;
const STYLE_TEXT = 4;
const STYLE_NUMBER = 5;
const STYLE_CURRENCY = 6;
const STYLE_PERCENT = 7;
const STYLE_LABEL = 8;

const renderTextCell = (ref: string, value: string, styleIndex: number) =>
  `<c r="${ref}" t="inlineStr" s="${styleIndex}"><is><t xml:space="preserve">${sanitizeSpreadsheetText(value)}</t></is></c>`;

const renderDataCell = (
  ref: string,
  cell: ReportCell,
  format: ReportCellFormat = 'text',
) => {
  if (cell.kind === 'empty') {
    return renderTextCell(ref, 'N/A', STYLE_TEXT);
  }

  if (cell.kind === 'number') {
    if (format === 'currency') {
      return `<c r="${ref}" s="${STYLE_CURRENCY}"><v>${cell.value}</v></c>`;
    }

    if (format === 'percent') {
      return `<c r="${ref}" s="${STYLE_PERCENT}"><v>${cell.value / 100}</v></c>`;
    }

    return `<c r="${ref}" s="${STYLE_NUMBER}"><v>${cell.value}</v></c>`;
  }

  return renderTextCell(ref, cell.value, STYLE_TEXT);
};

const buildColsXml = (widths: number[]) => {
  const cols = widths.map((width, index) => {
    const clamped = Math.min(46, Math.max(12, Math.ceil(width)));

    return `<col min="${index + 1}" max="${index + 1}" width="${clamped}" customWidth="1"/>`;
  });

  return `<cols>${cols.join('')}</cols>`;
};

const buildWorksheetXml = (
  rowsXml: string[],
  widths: number[],
  frozenHeaderRow?: number,
) => {
  const sheetViews = frozenHeaderRow
    ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${frozenHeaderRow}" topLeftCell="A${frozenHeaderRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    sheetViews,
    buildColsXml(widths),
    `<sheetData>${rowsXml.join('')}</sheetData>`,
    '</worksheet>',
  ].join('');
};

const buildSummarySheet = (
  doc: ReportDocument,
  timeZone?: string,
): WorksheetSpec => {
  const clinic = doc.clinicName || 'ApxDenta';
  const rows: string[] = [];
  let rowIndex = 1;

  const pushRow = (cells: string[], height?: number) => {
    const htAttr = height ? ` ht="${height}" customHeight="1"` : '';
    rows.push(`<row r="${rowIndex}"${htAttr}>${cells.join('')}</row>`);
    rowIndex += 1;
  };

  pushRow(
    [renderTextCell(`A${rowIndex}`, `${clinic} - ${doc.title}`, STYLE_TITLE)],
    24,
  );
  pushRow([renderTextCell(`A${rowIndex}`, doc.subtitle, STYLE_SUBTITLE)], 18);
  pushRow([
    renderTextCell(`A${rowIndex}`, 'Reporting Period', STYLE_LABEL),
    renderTextCell(`B${rowIndex}`, doc.periodLabel, STYLE_TEXT),
  ]);

  if (doc.clinicAddress) {
    pushRow([
      renderTextCell(`A${rowIndex}`, 'Clinic Address', STYLE_LABEL),
      renderTextCell(`B${rowIndex}`, doc.clinicAddress, STYLE_TEXT),
    ]);
  }

  pushRow([
    renderTextCell(`A${rowIndex}`, 'Generated', STYLE_LABEL),
    renderTextCell(
      `B${rowIndex}`,
      formatReportTimestamp(doc.generatedAt, timeZone),
      STYLE_TEXT,
    ),
  ]);

  rowIndex += 1;
  const headerRowNumber = rowIndex;
  pushRow(
    [
      renderTextCell(`A${rowIndex}`, 'Metric', STYLE_HEADER),
      renderTextCell(`B${rowIndex}`, 'Value', STYLE_HEADER),
      renderTextCell(`C${rowIndex}`, 'Notes', STYLE_HEADER),
    ],
    22,
  );

  let maxLabel = 24;
  let maxValue = 20;
  let maxDetail = 30;

  for (const metric of doc.metrics) {
    maxLabel = Math.max(maxLabel, metric.label.length + 4);
    maxValue = Math.max(maxValue, metric.value.length + 4);
    maxDetail = Math.max(maxDetail, (metric.detail ?? '').length + 4);

    pushRow([
      renderTextCell(`A${rowIndex}`, metric.label, STYLE_TEXT),
      renderTextCell(`B${rowIndex}`, metric.value, STYLE_TEXT),
      renderTextCell(`C${rowIndex}`, metric.detail ?? '', STYLE_TEXT),
    ]);
  }

  return {
    name: 'Summary',
    xml: buildWorksheetXml(
      rows,
      [maxLabel, maxValue, maxDetail],
      headerRowNumber,
    ),
  };
};

const buildSectionSheet = (
  section: ReportTableSection,
  periodLabel: string,
  sheetName: string,
): WorksheetSpec => {
  const rows: string[] = [];
  let rowIndex = 1;

  const pushRow = (cells: string[], height?: number) => {
    const htAttr = height ? ` ht="${height}" customHeight="1"` : '';
    rows.push(`<row r="${rowIndex}"${htAttr}>${cells.join('')}</row>`);
    rowIndex += 1;
  };

  pushRow([renderTextCell(`A${rowIndex}`, section.title, STYLE_TITLE)], 22);
  pushRow(
    [
      renderTextCell(
        `A${rowIndex}`,
        section.subtitle ? `${section.subtitle} (${periodLabel})` : periodLabel,
        STYLE_SUBTITLE,
      ),
    ],
    18,
  );
  rowIndex += 1;

  const headerRowNumber = rowIndex;

  const widths = section.columns.map((column) =>
    Math.max(column.width ?? 14, column.header.length + 4),
  );

  const headerCells = section.columns.map((column, colIdx) =>
    renderTextCell(
      `${columnLetter(colIdx)}${rowIndex}`,
      column.header,
      STYLE_HEADER,
    ),
  );

  pushRow(headerCells, 22);

  if (section.rows.length === 0) {
    pushRow([
      renderTextCell(
        `A${rowIndex}`,
        section.emptyMessage ?? 'No records for this reporting period.',
        STYLE_SUBTITLE,
      ),
    ]);
  } else {
    for (const row of section.rows) {
      const cells = section.columns.map((column, colIdx) => {
        const cell: ReportCell = row[colIdx] ?? { kind: 'empty' };

        const textLen =
          cell.kind === 'empty' ? 3 : String(cell.value).length + 4;

        widths[colIdx] = Math.max(widths[colIdx] ?? 14, textLen);

        return renderDataCell(
          `${columnLetter(colIdx)}${rowIndex}`,
          cell,
          column.format,
        );
      });

      pushRow(cells);
    }
  }

  return {
    name: sheetName,
    xml: buildWorksheetXml(rows, widths, headerRowNumber),
  };
};

const buildStylesXml = (includeCurrencyFormat: boolean) => {
  const currencyFormatCode = includeCurrencyFormat
    ? '&quot;₱&quot;#,##0.00'
    : '#,##0.00';

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
    '<numFmts count="3">',
    '<numFmt numFmtId="164" formatCode="#,##0.##"/>',
    `<numFmt numFmtId="165" formatCode="${currencyFormatCode}"/>`,
    '<numFmt numFmtId="166" formatCode="0.0%"/>',
    '</numFmts>',
    '<fonts count="4">',
    '<font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>',
    '<font><b/><sz val="13"/><color rgb="FF1E3A8A"/><name val="Calibri"/></font>',
    '<font><sz val="10"/><color rgb="FF64748B"/><name val="Calibri"/></font>',
    '<font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>',
    '</fonts>',
    '<fills count="3">',
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFEFF2FE"/><bgColor indexed="64"/></patternFill></fill>',
    '</fills>',
    '<borders count="2">',
    '<border><left/><right/><top/><bottom/><diagonal/></border>',
    '<border><left style="thin"><color rgb="FFE2E8F0"/></left><right style="thin"><color rgb="FFE2E8F0"/></right><top style="thin"><color rgb="FFE2E8F0"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>',
    '</borders>',
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>',
    '<cellXfs count="9">',
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
    '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf>',
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment vertical="center"/></xf>',
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>',
    '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>',
    '<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right" vertical="center"/></xf>',
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    '</cellXfs>',
    '</styleSheet>',
  ].join('');
};

const buildContentTypesXml = (sheetCount: number) => {
  const sheetOverrides: string[] = [];

  for (let i = 1; i <= sheetCount; i += 1) {
    sheetOverrides.push(
      `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
    '<Default Extension="xml" ContentType="application/xml"/>',
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
    ...sheetOverrides,
    '</Types>',
  ].join('');
};

const buildRootRelsXml = () =>
  [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>',
    '</Relationships>',
  ].join('');

const buildWorkbookXml = (sheets: WorksheetSpec[]) => {
  const nodes = sheets.map(
    (sheet, index) =>
      `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
  );

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
    `<sheets>${nodes.join('')}</sheets>`,
    '</workbook>',
  ].join('');
};

const buildWorkbookRelsXml = (sheetCount: number) => {
  const rels: string[] = [];

  for (let i = 1; i <= sheetCount; i += 1) {
    rels.push(
      `<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`,
    );
  }

  rels.push(
    `<Relationship Id="rId${sheetCount + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`,
  );

  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
    ...rels,
    '</Relationships>',
  ].join('');
};

export function buildReportXlsx(
  doc: ReportDocument,
  timeZone?: string,
): Uint8Array {
  const usedNames = new Set<string>(['summary']);
  const sheets: WorksheetSpec[] = [buildSummarySheet(doc, timeZone)];

  const includeCurrencyFormat = doc.sections.some((section) =>
    section.columns.some((column) => column.format === 'currency'),
  );

  for (const section of doc.sections) {
    const safeName = sanitizeSheetName(section.sheetName, usedNames);
    sheets.push(buildSectionSheet(section, doc.periodLabel, safeName));
  }

  const entries: ZipEntry[] = [
    {
      name: '[Content_Types].xml',
      data: TEXT_ENCODER.encode(buildContentTypesXml(sheets.length)),
    },
    {
      name: '_rels/.rels',
      data: TEXT_ENCODER.encode(buildRootRelsXml()),
    },
    {
      name: 'xl/workbook.xml',
      data: TEXT_ENCODER.encode(buildWorkbookXml(sheets)),
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data: TEXT_ENCODER.encode(buildWorkbookRelsXml(sheets.length)),
    },
    {
      name: 'xl/styles.xml',
      data: TEXT_ENCODER.encode(buildStylesXml(includeCurrencyFormat)),
    },
  ];

  for (let i = 0; i < sheets.length; i += 1) {
    const sheet = sheets[i];

    if (!sheet) continue;

    entries.push({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: TEXT_ENCODER.encode(sheet.xml),
    });
  }

  return buildZipArchive(entries, doc.generatedAt);
}
