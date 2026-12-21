import { Badge, Card, CardContent, CardHeader } from '@repo/ui/components';
import { Banknote } from 'lucide-react';
import React from 'react';

import type { Service } from './__employee-data-types';

type Props = {
  services: Service[];
};

const AssignedServicesCard: React.FC<Props> = ({ services }) => {
  return (
    <Card className="h-fit">
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Banknote className="size-5" />
          Assigned Services
        </h3>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {services.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No services assigned
            </p>
          ) : (
            services.map((service) => (
              <Badge key={service.id} variant="outline">
                {service.name}
              </Badge>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AssignedServicesCard;
