import React from 'react';

import StackProvider from '@/components/dialog/stacked/StackProvider';

import type { Reservation } from '../components/types';
import { ReservationStack } from './ReservationStack';

type Props = {
  reservation: Reservation;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ReservationDetail: React.FC<Props> = ({ reservation, open, setOpen }) => {
  return (
    <StackProvider stackCount={2}>
      <ReservationStack
        reservation={reservation}
        open={open}
        setOpen={setOpen}
      />
    </StackProvider>
  );
};

export { ReservationDetail };

export default ReservationDetail;
