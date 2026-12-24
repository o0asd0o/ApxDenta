import type { GlobalSearchEntityKind } from '@repo/schemas';
import {
  CalendarCheck,
  CircleUserRound,
  CreditCard,
  Layers,
  type LucideIcon,
  PackagePlus,
  PillBottle,
  Receipt,
  ReceiptText,
  ShoppingCart,
  Stethoscope,
  Store,
  UserRound,
  UsersRound,
  WalletCards,
  Wrench,
} from 'lucide-react';

export const GLOBAL_SEARCH_ENTITY_ICONS: Record<
  GlobalSearchEntityKind,
  LucideIcon
> = {
  patient: CircleUserRound,
  doctor: UserRound,
  staff: UsersRound,
  bill: Receipt,
  reservation: CalendarCheck,
  treatment: Stethoscope,
  stock: PillBottle,
  stockOrder: PackagePlus,
  peripheral: Wrench,
  peripheralSet: Layers,
  expense: ReceiptText,
  purchase: ShoppingCart,
  vendor: Store,
  clinicAccount: WalletCards,
  paymentMethod: CreditCard,
};
