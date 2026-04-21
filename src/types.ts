export interface SaleItem {
  date: string;
  sku: string;
  quantity: number;
  price: number;
  revenue: number;
  category: string;
}

export interface InventoryItem {
  sku: string;
  name: string;
  category: string;
  currentStock: number;
  unitCost: number;
  reorderPoint: number;
  leadTimeDays: number;
  lastRestockDate: string;
}

export interface ERPStats {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  inventoryTurnover: number;
  outOfStockCount: number;
  revenueByDate: { date: string; revenue: number }[];
  revenueByCategory: { name: string; value: number }[];
}

export const MOCK_INVENTORY: InventoryItem[] = [
  { sku: 'SKU-001', name: 'Precision Gear A', category: 'Mechanical', currentStock: 450, unitCost: 12.5, reorderPoint: 100, leadTimeDays: 5, lastRestockDate: '2024-03-15' },
  { sku: 'SKU-002', name: 'Optic Sensor Prime', category: 'Electronics', currentStock: 12, unitCost: 85.0, reorderPoint: 50, leadTimeDays: 14, lastRestockDate: '2024-02-28' },
  { sku: 'SKU-003', name: 'Thermal Shield V2', category: 'Aerospace', currentStock: 89, unitCost: 210.0, reorderPoint: 30, leadTimeDays: 21, lastRestockDate: '2024-03-20' },
  { sku: 'SKU-004', name: 'Coolant Unit X', category: 'Mechanical', currentStock: 5, unitCost: 45.0, reorderPoint: 20, leadTimeDays: 7, lastRestockDate: '2024-04-01' },
];

export const MOCK_SALES: SaleItem[] = Array.from({ length: 100 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (100 - i));
  const qty = Math.floor(Math.random() * 20) + 1;
  const price = [12.5, 85, 210, 45][Math.floor(Math.random() * 4)];
  return {
    date: date.toISOString().split('T')[0],
    sku: `SKU-00${(Math.floor(Math.random() * 4) + 1)}`,
    quantity: qty,
    price: price,
    revenue: qty * price,
    category: ['Mechanical', 'Electronics', 'Aerospace'][Math.floor(Math.random() * 3)]
  };
});
