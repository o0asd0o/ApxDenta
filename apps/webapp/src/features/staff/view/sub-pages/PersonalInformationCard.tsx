import { Card, CardContent, CardHeader } from '@repo/ui/components';
import { Mail, MapPin, Phone, User } from 'lucide-react';
import React from 'react';

import type { StaffData } from './__employee-data-types';

type Props = {
  staff: StaffData;
};

const PersonalInformationCard: React.FC<Props> = ({ staff }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <User className="size-5" />
          Personal Information
        </h3>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 grid grid-cols-1 lg:grid-cols-2">
          <div>
            <div className="flex items-start gap-3">
              <User className="size-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Full Name
                </p>
                <p className="text-sm font-medium">
                  {staff.firstName} {staff.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="size-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Email
                </p>
                <p className="text-sm font-medium">{staff.email}</p>
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-start gap-3">
              <Phone className="size-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Phone
                </p>
                <p className="text-sm font-medium">{staff.contactNumber}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="size-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Address
                </p>
                <p className="text-sm font-medium">{staff.address || '-'}</p>
              </div>
            </div>
          </div>
        </div>

        {(staff.emergencyContactName || staff.emergencyContactPhone) && (
          <div className="pt-4 border-t">
            <p className="text-sm font-semibold mb-3">Emergency Contact</p>
            <div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm font-medium">
                  {staff.emergencyContactName || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-sm text-muted-foreground">
                  Relationship
                </span>
                <span className="text-sm font-medium">
                  {staff.emergencyContactRelation || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-sm text-muted-foreground">Phone</span>
                <span className="text-sm font-medium">
                  {staff.emergencyContactPhone || '-'}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalInformationCard;
