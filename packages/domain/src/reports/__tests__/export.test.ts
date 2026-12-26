import { describe, expect, it } from 'vitest';

import {
  createReportPdf,
  createReportXlsx,
  formatReportFilename,
  numberCell,
  type ReportDocument,
  textCell,
} from '../index';
import { buildReportPdfDefinition } from '../pdf';

const extractZipEntries = (bytes: Uint8Array) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const entries = new Map<string, string>();
  let offset = 0;

  while (offset + 4 <= bytes.length) {
    const signature = view.getUint32(offset, true);

    if (signature !== 0x04034b50) break;

    const compressedSize = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const extraLength = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;

    const name = decoder.decode(
      bytes.subarray(nameStart, nameStart + nameLength),
    );

    const content = decoder.decode(
      bytes.subarray(dataStart, dataStart + compressedSize),
    );

    entries.set(name, content);
    offset = dataStart + compressedSize;
  }

  return entries;
};

const sampleReport: ReportDocument = {
  tab: 'clinical',
  title: 'Clinical & Treatments Report',
  subtitle: 'Completed reservations, case acceptance, and dental conditions',
  clinicName: 'Avicena Dental Clinic',
  clinicAddress: '845 Euclid Avenue, Makati',
  periodLabel: 'Nov 25 - Dec 24, 2026',
  generatedAt: new Date('2026-12-24T08:00:00.000Z'),
  metrics: [
    { label: 'Total Reservations', value: '42', detail: '35 completed' },
    { label: 'Case Acceptance', value: '82.5%', detail: '33 of 40 proposed' },
    { label: 'Avg Duration', value: '48 min', detail: 'Per clinical visit' },
  ],
  sections: [
    {
      title: 'Treatment Production',
      sheetName: 'Treatment/Production:Summary [Long Name]',
      columns: [
        { header: 'Treatment', width: 26 },
        { header: 'Visits', format: 'number', width: 10 },
        { header: 'Acceptance', format: 'percent', width: 12 },
        { header: 'Billed', format: 'currency', width: 16 },
      ],
      rows: [
        [
          textCell('=CMD("Oral Prophylaxis")'),
          numberCell(18),
          numberCell(88.9),
          numberCell(36000),
        ],
        [
          textCell('Composite Filling & Polish'),
          numberCell(12),
          numberCell(75),
          numberCell(42500.5),
        ],
      ],
    },
    {
      title: 'Tooth Conditions',
      sheetName: 'Tooth Conditions',
      columns: [
        { header: 'Code', width: 10 },
        { header: 'Condition', width: 24 },
      ],
      rows: [],
      emptyMessage: 'No tooth conditions recorded in this range.',
    },
  ],
};

describe('report export builders', () => {
  it('generates a valid landscape PDF with clinic header, KPIs, and tables', async () => {
    const definition = buildReportPdfDefinition(sampleReport, 'UTC');
    const serialized = JSON.stringify(definition);

    expect(definition.pageOrientation).toBe('landscape');
    expect(serialized).toContain('Avicena Dental Clinic');
    expect(serialized).toContain('Clinical & Treatments Report');
    expect(serialized).toContain('82.5%');
    expect(serialized).toContain('₱36,000.00');
    expect(serialized).toContain('₱42,500.50');
    expect(serialized).toContain('No tooth conditions recorded in this range.');

    const pdf = await createReportPdf(sampleReport, 'UTC');
    const buffer = await pdf.getBuffer();

    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });

  it('keeps spacing between sections without pushing a footer onto a final page', () => {
    for (const sections of [
      sampleReport.sections,
      [...sampleReport.sections].reverse(),
    ]) {
      const { content } = buildReportPdfDefinition(
        { ...sampleReport, sections },
        'UTC',
      );

      if (!Array.isArray(content)) throw new Error('Expected report sections');

      expect(content.at(-2)).toMatchObject({
        marginBottom: expect.any(Number),
      });
      expect(content.at(-2)).not.toMatchObject({ marginBottom: 0 });
      expect(content.at(-1)).toMatchObject({ marginBottom: 0 });
    }
  });

  it('generates a valid multi-sheet OOXML .xlsx workbook with formula neutralization', async () => {
    const bytes = await createReportXlsx(sampleReport, 'UTC');

    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);

    const entries = extractZipEntries(bytes);

    expect(entries.has('[Content_Types].xml')).toBe(true);
    expect(entries.has('_rels/.rels')).toBe(true);
    expect(entries.has('xl/workbook.xml')).toBe(true);
    expect(entries.has('xl/_rels/workbook.xml.rels')).toBe(true);
    expect(entries.has('xl/styles.xml')).toBe(true);
    expect(entries.has('xl/worksheets/sheet1.xml')).toBe(true);
    expect(entries.has('xl/worksheets/sheet2.xml')).toBe(true);
    expect(entries.has('xl/worksheets/sheet3.xml')).toBe(true);

    const workbook = entries.get('xl/workbook.xml') ?? '';
    expect(workbook).toContain('name="Summary"');
    expect(workbook).toContain('name="Treatment Production Summary Lo"');
    expect(workbook).toContain('name="Tooth Conditions"');

    const sheet2 = entries.get('xl/worksheets/sheet2.xml') ?? '';
    expect(sheet2).toContain('&apos;=CMD(&quot;Oral Prophylaxis&quot;)');
    expect(sheet2).toContain('Composite Filling &amp; Polish');
    expect(sheet2).toContain('<v>36000</v>');
    expect(sheet2).toContain('<v>0.889</v>');

    const sheet3 = entries.get('xl/worksheets/sheet3.xml') ?? '';
    expect(sheet3).toContain('No tooth conditions recorded in this range.');
  });

  it('formats predictable download filenames', () => {
    expect(
      formatReportFilename(
        'financial',
        'xlsx',
        new Date('2026-12-24T08:00:00.000Z'),
      ),
    ).toBe('apxdenta-financial-report-2026-12-24.xlsx');
    expect(
      formatReportFilename(
        'patients',
        'pdf',
        new Date('2026-01-05T08:00:00.000Z'),
      ),
    ).toBe('apxdenta-patients-report-2026-01-05.pdf');
  });

  it('omits currency symbols from workbook styles and PDF output when no currency columns exist', async () => {
    const doctorDoc: ReportDocument = {
      ...sampleReport,
      sections: [
        {
          title: 'Treatment Production',
          sheetName: 'Treatment Production',
          columns: [
            { header: 'Treatment', width: 26 },
            { header: 'Visits', format: 'number', width: 10 },
            { header: 'Acceptance', format: 'percent', width: 12 },
          ],
          rows: [
            [textCell('Oral Prophylaxis'), numberCell(18), numberCell(88.9)],
          ],
        },
      ],
    };

    const bytes = await createReportXlsx(doctorDoc, 'UTC');
    const entries = extractZipEntries(bytes);

    for (const content of entries.values()) {
      expect(content).not.toContain('₱');
      expect(content).not.toContain('PHP');
    }

    const pdfDef = JSON.stringify(buildReportPdfDefinition(doctorDoc, 'UTC'));
    expect(pdfDef).not.toContain('₱');
    expect(pdfDef).not.toContain('PHP');
  });
});
