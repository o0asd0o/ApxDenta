import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { Award, ExternalLink } from 'lucide-react';
import React from 'react';

import { formatMonthYear } from '@/lib/utils';

import type { Certification } from './__overview-types';

type Props = {
  isLoading: boolean;
  certifications: Certification[];
};

const CertificationsCard: React.FC<Props> = ({ isLoading, certifications }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Award className="size-5" />
          Certifications
        </h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isLoading ? (
            <>
              {[1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </>
          ) : certifications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No certifications added
            </p>
          ) : (
            certifications.map((cert) => (
              <div
                key={cert.id}
                className="pb-4 border-b last:border-b-0 last:pb-0"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{cert.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {cert.issuer}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Issued: {formatMonthYear(cert.issueDate)}
                      {cert.expiryDate && (
                        <>
                          {' • Expires: '}
                          {formatMonthYear(cert.expiryDate)}
                        </>
                      )}
                    </p>
                  </div>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  )}
                </div>
                {cert.credentialId && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Credential ID: {cert.credentialId}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CertificationsCard;
