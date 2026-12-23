'use client';

import type React from 'react';

import type {
  PurchaseAccountOption,
  PurchaseFilterState,
  PurchaseRow,
  PurchaseVendorOption,
  SettlementTarget,
} from '../__types';
import FilterPurchasesDialog from './FilterPurchasesDialog';
import PayPurchaseDialog from './PayPurchaseDialog';
import PurchaseDetailDrawer from './PurchaseDetailDrawer';
import SavePurchaseSheet from './SavePurchaseSheet';

export type SavePurchaseState =
  | { mode: 'create' }
  | { mode: 'edit'; purchase: PurchaseRow };

type Props = {
  filterOpen: boolean;
  setFilterOpen: (open: boolean) => void;
  filters: PurchaseFilterState;
  onApplyFilters: (next: PurchaseFilterState) => void;
  viewingId?: string;
  setViewingId: (id?: string) => void;
  saving?: SavePurchaseState;
  setSaving: (next?: SavePurchaseState) => void;
  settling: SettlementTarget | null;
  setSettling: (next: SettlementTarget | null) => void;
  vendors: PurchaseVendorOption[];
  accounts: PurchaseAccountOption[];
  canUpdate: boolean;
  onPay: (purchase: PurchaseRow) => void;
  onCancel: (purchase: PurchaseRow) => void;
};

const PurchaseOverlays: React.FC<Props> = ({
  filterOpen,
  setFilterOpen,
  filters,
  onApplyFilters,
  viewingId,
  setViewingId,
  saving,
  setSaving,
  settling,
  setSettling,
  vendors,
  accounts,
  canUpdate,
  onPay,
  onCancel,
}) => {
  return (
    <>
      <FilterPurchasesDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        vendors={vendors}
        defaultFilters={filters}
        applyFilters={onApplyFilters}
      />

      {viewingId && (
        <PurchaseDetailDrawer
          purchaseId={viewingId}
          canUpdate={canUpdate}
          onClose={() => setViewingId(undefined)}
          onEdit={(purchase) => {
            setViewingId(undefined);
            setSaving({ mode: 'edit', purchase });
          }}
          onPay={(purchase) => {
            setViewingId(undefined);
            onPay(purchase);
          }}
          onCancel={onCancel}
        />
      )}

      {saving && (
        <SavePurchaseSheet
          key={saving.mode === 'edit' ? saving.purchase.id : 'create'}
          purchase={saving.mode === 'edit' ? saving.purchase : undefined}
          vendors={vendors}
          accounts={accounts}
          onClose={() => setSaving(undefined)}
        />
      )}

      <PayPurchaseDialog
        target={settling}
        accounts={accounts}
        onClose={() => setSettling(null)}
      />
    </>
  );
};

export default PurchaseOverlays;
