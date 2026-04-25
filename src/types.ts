export interface SalesData {
  "Distributor Name": string;
  "Invoice Number": string;
  "Order Booker Code": string;
  "Outlet Code": string;
  "Channel": string;
  "Category": string;
  "SKU Code": string;
  "Date": string;
  "Sales CTN": number;
}

export interface DailyKPI {
  date: string;
  formattedDate: string;
  obWorked: number;
  billsMade: number;
  cartonsSold: number;
  lpo: number;
  week: string;
}

export interface DashboardStats {
  totalCartons: number;
  totalBills: number;
  totalOBs: number;
  avgLPO: number;
}

export type KPSSystem = "Cartons Sold" | "Bills Made" | "LPO" | "OB Worked";
