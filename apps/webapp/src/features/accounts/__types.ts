import type { Asset, Selectable } from '@repo/domain/db';
import type { AssetTransferInput } from '@repo/schemas';

export type Account = Pick<
  Selectable<Asset>,
  | 'id'
  | 'name'
  | 'description'
  | 'currentAmount'
  | 'color'
  | 'icon'
  | 'isActive'
>;

export type AccountPanel =
  | { kind: 'form'; account?: Account }
  | { kind: 'detail'; id: string }
  | { kind: 'transfer'; fromId?: string };

export type AccountActions = {
  open: (panel: AccountPanel) => void;
  setActive: (account: Account) => void;
  changingId?: string;
  canTransfer: boolean;
  canUpdate: boolean;
};

export type TransferReview = {
  input: AssetTransferInput;
  from: Account;
  to: Account;
};
