import { OrderStatus } from "../types/models";

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", { dateStyle: "medium" });

// "2026-12" becomes "Dec 2026"
export const monthName = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const statusColor: Record<OrderStatus, string> = {
  Processing: "red",
  Shipped: "green",
  Delivered: "purple",
};

// Steps around the colour wheel so that neighbours look different.
export const categoryColor = (index: number) =>
  `hsl(${(index * 137) % 360}, 65%, 50%)`;
