import { Badge, Card, CardContent, CardHeader } from '@repo/ui/components';
import React from 'react';

type Props = {
  services: { id: string; name: string }[];
};

const SkillsCard: React.FC<Props> = ({ services }) => {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Skills & Expertise</h3>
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

export default SkillsCard;
