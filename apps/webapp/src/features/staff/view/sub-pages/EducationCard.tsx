import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import { GraduationCap } from 'lucide-react';
import React from 'react';

import { formatYear } from '@/lib/utils';

import type { Education } from './__overview-types';

type Props = {
  isLoading: boolean;
  educations: Education[];
};

const EducationCard: React.FC<Props> = ({ isLoading, educations }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="size-5" />
          Education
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
          ) : educations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No education added
            </p>
          ) : (
            educations.map((edu) => (
              <div
                key={edu.id}
                className="pb-4 border-b last:border-b-0 last:pb-0"
              >
                <p className="font-medium">{edu.degree}</p>
                <p className="text-sm text-muted-foreground">
                  {edu.institution}
                  {edu.field && ` • ${edu.field}`}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {edu.startDate && formatYear(edu.startDate)}
                  {edu.startDate && ' - '}
                  {edu.isCurrent
                    ? 'Present'
                    : edu.endDate
                      ? formatYear(edu.endDate)
                      : ''}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default EducationCard;
