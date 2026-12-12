export interface Name { en: string; sw?: string }
export interface Branch { id: string; name: Name; address: string | null; lat: number | null; lng: number | null; radiusKm: number | null; openingHours?: Record<string, [string, string] | null> | null }
export interface Variant {
  id: string; sku: string; name: Name | null; unit: string; sellType: string; packSize: number | null; weightStep: number | null; minQty: number;
  price: number; oldPrice: number | null; onSale: boolean; maxQty: number | null; available: number; inStock: boolean;
}
export interface Product {
  id: string; name: Name; description: Name | null; categoryId: string; categoryPath: string[]; brand: string | null; images: { url: string }[];
  taxClass: string; variants: Variant[]; fromPrice: number; anySale: boolean; anyInStock: boolean;
}
export interface Category { id: string; name: Name; imageKey: string | null; level: number; productCount: number; children: Category[] }
export interface PricedLine {
  variantId: string; sku: string; name: { product: Name | null; variant: Name | null }; unit: string; sellType: string; unitPrice: number;
  onSale: boolean; qty: number; lineTotal: number; available: number; issues: { code: string; message: string }[];
}
export interface Quote {
  storeId: string; lines: PricedLine[]; subtotal: number; coupon: { code: string; discount: number } | null; couponError: string | null;
  deliveryFee: number; distanceKm: number | null; pointsUsed: number; pointsDiscount: number; pointsBalance: number; rounding: number; total: number;
  issues: { code: string; message: string }[]; canPlace: boolean;
}
export interface Address { id: string; label: string | null; lat: number; lng: number; text: string | null; landmark: string; contactPhone: string; isDefault: boolean }
export interface Slot { id: string; name: string | null; startTime: string; endTime: string; date: string; remaining?: number; capacity?: number; available?: boolean; label?: string }
export interface OrderRow {
  id: string; number: string; status: string; total: number; createdAt: string; slotLabel?: string | null; storeId: string; itemCount?: number;
}
