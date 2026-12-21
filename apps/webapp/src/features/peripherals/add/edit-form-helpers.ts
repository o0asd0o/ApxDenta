import type { PeripheralProductEditFormValues } from './form-schema';

export type DetailUnit = {
  id: string;
  identifier: string;
  serialNumber: string | null;
  barcode: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  peripheralSetId: string | null;
  assignedSet?: { name: string; isActive: boolean } | null;
};

export type ProductDetail = {
  id: string;
  name: string;
  category: 'MAIN_EQUIPMENT' | 'SUPPORT_EQUIPMENT' | 'DIAGNOSTIC_EQUIPMENT';
  sku: string;
  barcode: string | null;
  weight: number;
  purchaseDate: Date | null;
  invoiceNumber: string | null;
  price: number;
  quantity: number;
  vendorId: string;
  series: string | null;
  description: string | null;
  tags: string | null;
  file: { id: string; url: string } | null;
  attachment: { id: string; url: string; name: string } | null;
  fileId: string | null;
  units: DetailUnit[];
};

export const detailToFormValues = (
  detail: ProductDetail,
): PeripheralProductEditFormValues => {
  return {
    name: detail.name,
    category: detail.category,
    series: detail.series ?? '',
    sku: detail.sku,
    barcode: detail.barcode ?? '',
    weight: detail.weight,
    description: detail.description ?? '',
    purchaseDate: detail.purchaseDate
      ? new Date(detail.purchaseDate).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    invoiceNumber: detail.invoiceNumber ?? '',
    price: detail.price,
    quantity: detail.quantity,
    vendorId: detail.vendorId,
    tags: detail.tags ?? '',
    attachmentId: detail.attachment?.id ?? null,
    fileId: detail.fileId ?? '',
    units: detail.units
      .filter((unit) => unit.isActive && unit.lifecycleStatus !== 'ARCHIVED')
      .map((unit) => ({
        id: unit.id,
        identifier: unit.identifier,
        lifecycleStatus: unit.lifecycleStatus,
        serialNumber: unit.serialNumber ?? '',
        barcode: unit.barcode ?? '',
        peripheralSetId: unit.peripheralSetId ?? '',
      })),
  };
};
