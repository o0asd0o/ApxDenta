import {
  createReportPdf,
  createReportXlsx,
  formatReportFilename,
  type ReportDocument,
  XLSX_MIME_TYPE,
} from '@repo/domain/reports';
import { Button } from '@repo/ui/components';
import { FileSpreadsheet, FileText } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { triggerBlobDownload } from '../__helpers';

type Props = {
  document: ReportDocument | null;
  timeZone: string;
  disabled?: boolean;
};

const ReportExportActions: React.FC<Props> = ({
  document,
  timeZone,
  disabled = false,
}) => {
  const [exportingFormat, setExportingFormat] = useState<'xlsx' | 'pdf' | null>(
    null,
  );

  const isUnavailable = disabled || !document;

  const handleExportExcel = async () => {
    if (!document) return;

    setExportingFormat('xlsx');

    try {
      const bytes = await createReportXlsx(document, timeZone);

      const filename = formatReportFilename(
        document.tab,
        'xlsx',
        document.generatedAt,
      );

      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(new Blob([copy], { type: XLSX_MIME_TYPE }), filename);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error('Could not generate the Excel report. Please try again.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleExportPdf = async () => {
    if (!document) return;

    setExportingFormat('pdf');

    try {
      const filename = formatReportFilename(
        document.tab,
        'pdf',
        document.generatedAt,
      );

      const pdf = await createReportPdf(document, timeZone);
      await pdf.download(filename);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error('Could not generate the PDF report. Please try again.');
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-11 sm:min-h-9 gap-2 bg-white text-slate-700 border-gray-200 hover:bg-gray-50"
        disabled={isUnavailable || exportingFormat !== null}
        isLoading={exportingFormat === 'xlsx'}
        loadingText="Exporting..."
        onClick={handleExportExcel}
      >
        <FileSpreadsheet className="size-4 text-[#047857]" aria-hidden="true" />
        <span>Export Excel</span>
      </Button>
      <Button
        type="button"
        variant="primary"
        className="min-h-11 sm:min-h-9 gap-2"
        disabled={isUnavailable || exportingFormat !== null}
        isLoading={exportingFormat === 'pdf'}
        loadingText="Preparing PDF..."
        onClick={handleExportPdf}
      >
        <FileText className="size-4" aria-hidden="true" />
        <span>Export PDF</span>
      </Button>
    </div>
  );
};

export default ReportExportActions;
