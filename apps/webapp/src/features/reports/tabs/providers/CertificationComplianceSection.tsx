import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import type React from 'react';

import DisclosureSection from '@/components/DisclosureSection';
import Paginate from '@/components/Paginate';

import {
  CERT_STATUS_LABELS,
  CERT_STATUS_STYLES,
  formatShortDate,
  lookupText,
} from '../../__helpers';
import type { ProvidersReportData } from '../../__types';
import ReportInfiniteList from '../../components/ReportInfiniteList';
import { useReportMobile } from '../../components/use-report-mobile';
import { useReportPagination } from '../../components/use-report-pagination';

type Props = {
  certifications: ProvidersReportData['certifications'];
  alertCount: number;
};

const CertificationComplianceSection: React.FC<Props> = ({
  certifications,
  alertCount,
}) => {
  const isMobile = useReportMobile();

  const {
    pageRows,
    mobileRows,
    hasMoreMobile,
    loadMoreMobile,
    totalCount,
    pagination,
  } = useReportPagination(certifications, String(certifications.length));

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 sm:px-5">
      <DisclosureSection
        title={`Staff certification compliance (${certifications.length})`}
        heading="h2"
        defaultOpen={alertCount > 0}
        preview={
          alertCount > 0
            ? `${alertCount} certification alerts require renewal attention.`
            : 'Expand to inspect staff credentials, issuers, and expiry dates.'
        }
      >
        {certifications.length === 0 ? (
          <p className="py-4 text-xs text-slate-600">
            No staff certifications recorded yet.
          </p>
        ) : isMobile ? (
          <div className="mt-3">
            <ReportInfiniteList
              itemCount={mobileRows.length}
              hasMore={hasMoreMobile}
              isLoading={false}
              isError={false}
              errorMessage=""
              emptyTitle="No certifications recorded"
              emptyDescription="No staff certifications have been added yet."
              hasActiveFilters={false}
              onClearFilters={() => {}}
              onLoadMore={loadMoreMobile}
              onRetry={() => {}}
            >
              {mobileRows.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-lg border border-gray-200 p-3 space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {cert.staffName}
                    </span>
                    <span
                      className={cn(
                        'inline-flex rounded-md border px-2 py-0.5 font-medium shrink-0',
                        lookupText(
                          CERT_STATUS_STYLES,
                          cert.complianceStatus,
                          'bg-slate-100 text-slate-700 border-slate-200',
                        ),
                      )}
                    >
                      {lookupText(CERT_STATUS_LABELS, cert.complianceStatus)}
                    </span>
                  </div>
                  <p className="text-slate-700">{cert.name}</p>
                  <p className="text-slate-600">
                    {cert.issuer} · Expiry: {formatShortDate(cert.expiryDate)}
                  </p>
                </div>
              ))}
            </ReportInfiniteList>
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                  <TableHead className="text-xs font-semibold uppercase text-slate-600">
                    Staff Member
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-slate-600">
                    Certification
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-slate-600">
                    Issuer
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-slate-600">
                    Expiry Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase text-slate-600">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell className="font-medium text-slate-900">
                      {cert.staffName}
                    </TableCell>
                    <TableCell className="text-slate-700">
                      {cert.name}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {cert.issuer}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-slate-700">
                      {formatShortDate(cert.expiryDate)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium',
                          lookupText(
                            CERT_STATUS_STYLES,
                            cert.complianceStatus,
                            'bg-slate-100 text-slate-700 border-slate-200',
                          ),
                        )}
                      >
                        {lookupText(CERT_STATUS_LABELS, cert.complianceStatus)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Paginate
              listCount={totalCount}
              pagination={pagination}
              className="mt-3 border-t border-gray-100 pt-3"
            />
          </div>
        )}
      </DisclosureSection>
    </div>
  );
};

export default CertificationComplianceSection;
