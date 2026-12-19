import type { PaginationState } from '@/components/__types';
import type {
  PeripheralCategory,
  PeripheralUnitLifecycleStatus,
  ReservationStatus,
} from '@repo/domain/db';
import type { PeripheralUnit } from '@repo/schemas';
import type {
  PeripheralDisplayStatus,
  PeripheralUnitDisplayStatus,
} from '@repo/schemas';
import type { SortingState } from '@tanstack/react-table';
import type React from 'react';

export type PeripheralProductColumnUnit = PeripheralUnit & {
  setName?: string | null;
  identifier: string;
  serialNumber: string | null;
  barcode: string | null;
  createdAt: Date;
  updatedAt: Date;
  organizationId: string | null;
};

export type PeripheralProductColumnType = {
  imageUrl?: string | null;
  id: string;
  name: string;
  sku: string;
  category: PeripheralCategory;
  barcode: string | null;
  price: number;
  quantity: number;
  invoiceNumber: string | null;
  purchaseDate: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: PeripheralDisplayStatus;
  assetValue: number;
  units: PeripheralProductColumnUnit[];
  organizationId: string | null;
};

export type PeripheralInventoryFilterType = {
  search?: string;
  category?: PeripheralCategory;
  statusIn?: PeripheralUnitLifecycleStatus[];
};

export type InventoryLayoutProps = {
  filters: PeripheralInventoryFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

export type PeripheralViewReservation = {
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: ReservationStatus;
  note: string | null;
  peripheralSetId: string | null;
  doctor: {
    id: string;
    firstName: string;
    lastName: string;
    position: string;
  } | null;
  patient: { id: string; name: string } | null;
  treatment: { id: string; name: string } | null;
};

export type PeripheralViewUnit = PeripheralUnit & {
  identifier: string;
  serialNumber: string | null;
  barcode: string | null;
  displayStatus: PeripheralUnitDisplayStatus;
  assignedSet: {
    id: string;
    name: string;
    isActive: boolean;
  } | null;
};

export type PeripheralViewPayload = {
  series: string | null;
  tags: string | null;
  description: string | null;
  attachment: { url: string; name: string } | null;
  id: string;
  name: string;
  sku: string;
  category: PeripheralCategory;
  barcode: string | null;
  weight: number;
  purchaseDate: Date | null;
  invoiceNumber: string | null;
  price: number;
  quantity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: PeripheralDisplayStatus;
  assetValue: number;
  file: { id: string; url: string; thumb: string | null } | null;
  room: { id: string; name: string; description: string | null } | null;
  vendor: {
    id: string;
    name: string;
    shortName: string | null;
    contactPerson: string | null;
    contactNumber: string | null;
    email: string | null;
    address: string | null;
  } | null;
  staff: {
    id: string;
    firstName: string;
    lastName: string;
    position: string;
  } | null;
  units: PeripheralViewUnit[];
  reservationCount: number;
  reservationPreview: PeripheralViewReservation[];
};
