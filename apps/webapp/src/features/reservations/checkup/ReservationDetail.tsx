import React from 'react';

import StackProvider from '@/components/dialog/stacked/StackProvider';

import type { Reservation } from '../components/types';
import { ReservationStack } from './ReservationStack';

type Props = {
  resume?: 'record' | 'checkup';
  reservation: Reservation;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ReservationDetail: React.FC<Props> = ({
  resume,
  reservation,
  open,
  setOpen,
}) => {
  return (
    <StackProvider stackCount={2}>
      <ReservationStack
        resume={resume}
        reservation={reservation}
        open={open}
        setOpen={setOpen}
      />
    </StackProvider>
  );
};

export { ReservationDetail };

export default ReservationDetail;
