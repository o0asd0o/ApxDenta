import { Button } from '@repo/ui/components';
import { PlusIcon } from 'lucide-react';
import React from 'react';

type Props = React.ComponentProps<typeof Button>;

const AddPatientTrigger: React.FC<Props> = (props) => (
  <Button
    type="button"
    variant="primary"
    aria-label="Add Patient"
    className="ml-auto max-sm:size-11 max-sm:p-0"
    {...props}
  >
    <span className="hidden sm:inline">Add Patient</span>
    <PlusIcon aria-hidden="true" className="size-5 sm:hidden" />
  </Button>
);

export default AddPatientTrigger;
