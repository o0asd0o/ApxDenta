import React, { useState } from 'react';

import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { SaveAccount } from '@/features/accounts/SaveAccount';
import { CreatePatientProvider } from '@/features/patients/add/context/CreatePatientProvider';
import CreatePatient from '@/features/patients/add/CreatePatient';
import SaveVendorSheet from '@/features/purchases/vendors/SaveVendorSheet';
import BillDrawer from '@/features/sales/BillDrawer';
import IssueBill from '@/features/sales/IssueBill';
import { CreateStaffProvider } from '@/features/staff/add/context/CreateStaffProvider';
import CreateStaff from '@/features/staff/add/CreateStaff';
import CreateTreatment from '@/features/treatments/add/CreateTreatment';

import type { GlobalAddSheetActionId } from './global-actions';
import GlobalBankAccountSheet from './GlobalBankAccountSheet';
import GlobalExpenseSheet from './GlobalExpenseSheet';
import GlobalPurchaseSheet from './GlobalPurchaseSheet';

type Props = {
  activeAction: GlobalAddSheetActionId | null;
  onClose: () => void;
};

const GlobalAddSheetHost: React.FC<Props> = ({ activeAction, onClose }) => {
  const [issued, setIssued] = useState<number>();
  const { drawerProps } = useSheetDismiss(onClose);

  if (!activeAction) {
    return null;
  }

  const handleTreatmentOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  if (activeAction === 'patient') {
    return (
      <CreatePatientProvider>
        <CreatePatient
          open={drawerProps.open}
          onOpenChange={drawerProps.setOpen}
          onCloseComplete={drawerProps.onCloseComplete}
          hideTrigger
        />
      </CreatePatientProvider>
    );
  }

  if (activeAction === 'doctor') {
    return (
      <CreateStaffProvider type="DOCTOR">
        <CreateStaff
          open={drawerProps.open}
          onOpenChange={drawerProps.setOpen}
          onCloseComplete={drawerProps.onCloseComplete}
          hideTrigger
        />
      </CreateStaffProvider>
    );
  }

  if (activeAction === 'staff') {
    return (
      <CreateStaffProvider type="STAFF">
        <CreateStaff
          open={drawerProps.open}
          onOpenChange={drawerProps.setOpen}
          onCloseComplete={drawerProps.onCloseComplete}
          hideTrigger
        />
      </CreateStaffProvider>
    );
  }

  if (activeAction === 'treatment') {
    return (
      <CreateTreatment
        open
        onOpenChange={handleTreatmentOpenChange}
        hideTrigger
      />
    );
  }

  if (activeAction === 'bill') {
    return issued === undefined ? (
      <IssueBill close={onClose} issued={setIssued} />
    ) : (
      <BillDrawer billId={issued} close={onClose} />
    );
  }

  if (activeAction === 'account') {
    return <SaveAccount onClose={onClose} />;
  }

  if (activeAction === 'vendor') {
    return <SaveVendorSheet onClose={onClose} />;
  }

  if (activeAction === 'expense') {
    return <GlobalExpenseSheet onClose={onClose} />;
  }

  if (activeAction === 'purchase') {
    return <GlobalPurchaseSheet onClose={onClose} />;
  }

  if (activeAction === 'bank-account') {
    return <GlobalBankAccountSheet onClose={onClose} />;
  }

  return null;
};

export default GlobalAddSheetHost;
