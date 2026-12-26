import { Tooltip, TooltipContent, TooltipTrigger } from '@repo/ui/components';
import { Mail, Phone } from 'lucide-react';
import React from 'react';

type Props = {
  fullName: string;
  email: string;
  phoneNumber: string;
};

const PatientCardContactLinks: React.FC<Props> = ({
  fullName,
  email,
  phoneNumber,
}) => (
  <div className="-ml-2.5 sm:-ml-1 flex items-center gap-0 mt-0 sm:mt-1">
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={`mailto:${email}`}
          aria-label={`Email ${fullName}`}
          className="inline-flex size-11 sm:size-7 items-center justify-center rounded-full hover:bg-primary-50 transition-colors"
        >
          <Mail
            aria-hidden="true"
            className="size-4 sm:size-3.5 text-primary-600"
          />
        </a>
      </TooltipTrigger>
      <TooltipContent side="bottom">{email}</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={`tel:${phoneNumber}`}
          aria-label={`Call ${fullName}`}
          className="inline-flex size-11 sm:size-7 items-center justify-center rounded-full hover:bg-primary-50 transition-colors"
        >
          <Phone
            aria-hidden="true"
            className="size-4 sm:size-3.5 text-primary-600"
          />
        </a>
      </TooltipTrigger>
      <TooltipContent side="bottom">{phoneNumber}</TooltipContent>
    </Tooltip>
  </div>
);

export default PatientCardContactLinks;
