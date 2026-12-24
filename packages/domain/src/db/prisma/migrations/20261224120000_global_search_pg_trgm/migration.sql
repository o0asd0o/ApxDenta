CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "idx_patient_first_name_trgm" ON "Patient" USING gin ("firstName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_patient_last_name_trgm" ON "Patient" USING gin ("lastName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_patient_email_trgm" ON "Patient" USING gin ("email" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_patient_phone_trgm" ON "Patient" USING gin ("phoneNumber" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_staff_first_name_trgm" ON "Staff" USING gin ("firstName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_staff_last_name_trgm" ON "Staff" USING gin ("lastName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_staff_email_trgm" ON "Staff" USING gin ("email" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_staff_position_trgm" ON "Staff" USING gin ("position" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_specialists_record_title_trgm" ON "SpecialistsRecord" USING gin ("title" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_treatment_name_trgm" ON "Treatment" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_treatment_description_trgm" ON "Treatment" USING gin ("description" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_reservation_note_trgm" ON "Reservation" USING gin ("note" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_bill_method_name_trgm" ON "Bill" USING gin ("methodName" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_stock_name_trgm" ON "Stock" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_stock_sku_trgm" ON "Stock" USING gin ("sku" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_stock_order_number_trgm" ON "StockOrder" USING gin ("orderNumber" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_stock_order_note_trgm" ON "StockOrder" USING gin ("note" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_peripheral_name_trgm" ON "Peripheral" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_peripheral_sku_trgm" ON "Peripheral" USING gin ("sku" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_peripheral_barcode_trgm" ON "Peripheral" USING gin ("barcode" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_peripheral_invoice_trgm" ON "Peripheral" USING gin ("invoiceNumber" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_peripheral_series_trgm" ON "Peripheral" USING gin ("series" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_peripheral_set_name_trgm" ON "PeripheralSet" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_peripheral_set_description_trgm" ON "PeripheralSet" USING gin ("description" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_expense_number_trgm" ON "Expense" USING gin ("expenseNumber" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_expense_title_trgm" ON "Expense" USING gin ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_expense_invoice_trgm" ON "Expense" USING gin ("invoiceNumber" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_purchase_number_trgm" ON "Purchase" USING gin ("purchaseNumber" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_purchase_title_trgm" ON "Purchase" USING gin ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_purchase_invoice_trgm" ON "Purchase" USING gin ("invoiceNumber" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_vendor_name_trgm" ON "Vendor" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_vendor_short_name_trgm" ON "Vendor" USING gin ("shortName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_vendor_contact_person_trgm" ON "Vendor" USING gin ("contactPerson" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_vendor_email_trgm" ON "Vendor" USING gin ("email" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_asset_name_trgm" ON "Asset" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_asset_description_trgm" ON "Asset" USING gin ("description" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "idx_payment_method_name_trgm" ON "PaymentMethod" USING gin ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_payment_method_bank_name_trgm" ON "PaymentMethod" USING gin ("bankName" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "idx_payment_method_account_name_trgm" ON "PaymentMethod" USING gin ("accountName" gin_trgm_ops);
