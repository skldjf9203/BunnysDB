import { SalesData, DailyKPI, DashboardStats } from "../types";
import { getWeekOfMonth, formatDateShort } from "../lib/utils";

export function processDashboardData(data: SalesData[]): { dailyKPIs: DailyKPI[]; stats: DashboardStats } {
  const groupedByDate: Record<string, SalesData[]> = {};

  data.forEach((row) => {
    if (!groupedByDate[row.Date]) {
      groupedByDate[row.Date] = [];
    }
    groupedByDate[row.Date].push(row);
  });

  const dailyKPIs: DailyKPI[] = Object.keys(groupedByDate)
    .sort()
    .map((date) => {
      const rows = groupedByDate[date];
      const uniqueOBs = new Set(rows.map((r) => r["Order Booker Code"])).size;
      const uniqueInvoices = new Set(rows.map((r) => r["Invoice Number"])).size;
      const totalCartons = rows.reduce((sum, r) => sum + (r["Sales CTN"] || 0), 0);
      const lpo = uniqueInvoices > 0 ? rows.length / uniqueInvoices : 0;

      return {
        date,
        formattedDate: formatDateShort(date),
        obWorked: uniqueOBs,
        billsMade: uniqueInvoices,
        cartonsSold: totalCartons,
        lpo: lpo,
        week: getWeekOfMonth(date),
      };
    });

  const totalCartonsTotal = data.reduce((sum, r) => sum + (r["Sales CTN"] || 0), 0);
  const totalInvoicesTotal = new Set(data.map((r) => r["Invoice Number"])).size;
  const totalOBsTotal = new Set(data.map((r) => r["Order Booker Code"])).size;
  const avgLPOTotal = totalInvoicesTotal > 0 ? data.length / totalInvoicesTotal : 0;

  const stats: DashboardStats = {
    totalCartons: totalCartonsTotal,
    totalBills: totalInvoicesTotal,
    totalOBs: totalOBsTotal,
    avgLPO: avgLPOTotal,
  };

  return { dailyKPIs, stats };
}

export function filterData(
  data: SalesData[],
  selectedDistributors: string[],
  selectedCategories: string[],
  selectedWeek: string
): SalesData[] {
  return data.filter((row) => {
    const distMatch = selectedDistributors.length === 0 || selectedDistributors.includes(row["Distributor Name"]);
    const catMatch = selectedCategories.length === 0 || selectedCategories.includes(row.Category);
    const weekMatch = selectedWeek === "All Weeks" || getWeekOfMonth(row.Date) === selectedWeek;
    return distMatch && catMatch && weekMatch;
  });
}
