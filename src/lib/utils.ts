
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { utils, writeFileXLSX } from "xlsx";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function exportToCsv(data: any[], fileName: string) {
  const ws = utils.json_to_sheet(data);
  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, "Data");
  writeFileXLSX(wb, `${fileName}.xlsx`);
};
