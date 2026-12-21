export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const regions = {
  North: [42, 55, 47, 72, 65, 91],
  South: [31, 37, 42, 48, 55, 59],
  West: [38, 44, 40, 58, 51, 63],
};
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export type RecordRow = {
  id: number;
  month: string;
  region: string;
  value: string;
};
export type Sale = RecordRow & { amount: number };
const original = Object.entries(regions).flatMap(([region, sales], r) =>
  sales.map((v, i) => ({
    id: r * 6 + i + 1,
    month: months[i],
    region: i % 2 ? region : region.toLowerCase(),
    value: money(v * 1000),
  })),
);
export const source = [...original, { ...original[0], id: 19 }];
export function inspect(records: RecordRow[]) {
  const seen = new Map<string, Sale>();
  const conflicts = new Set<number>(),
    duplicates = new Set<number>();
  const parsed = records.map((row) => {
    const region =
      row.region.slice(0, 1).toUpperCase() + row.region.slice(1).toLowerCase();
    const sale = {
      ...row,
      region,
      amount: Number(row.value.replace(/[₹,]/g, "")),
    };
    const key = region + "-" + row.month;
    const first = seen.get(key);
    if (!first) seen.set(key, sale);
    else if (first.amount === sale.amount) duplicates.add(sale.id);
    else {
      conflicts.add(first.id);
      conflicts.add(sale.id);
    }
    return sale;
  });
  return {
    parsed,
    conflicts,
    duplicates,
    clean: parsed.filter((row) => !duplicates.has(row.id)),
  };
}
export const review = inspect(source);
export const sum = (rows: Sale[]) => rows.reduce((s, r) => s + r.amount, 0);
export const rawTotal = sum(review.parsed),
  cleanTotal = sum(review.clean);
export const difference = rawTotal - cleanTotal;
export function group(rows: Sale[], field: "region" | "month") {
  return Array.from(new Set(rows.map((r) => r[field])), (name) => ({
    name,
    total: sum(rows.filter((r) => r[field] === name)),
  }));
}
