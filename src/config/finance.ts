type SummaryStat = {
  key: string;
  label: string;
  color: 'profit' | 'expense' | 'balance' | 'online' | 'offline' | 'credit';
};

export const financeSummaryConfig: SummaryStat[] = [
  { key: 'openingBalance', label: 'Opening Balance', color: 'balance' },
  { key: 'todayProfit', label: "Today's Profit", color: 'profit' },
  { key: 'todayExpense', label: "Today's Expense", color: 'expense' },
  { key: 'todayNet', label: "Today's Net", color: 'balance' },
  { key: 'cash', label: 'Cash', color: 'offline' },
  { key: 'online', label: 'Online', color: 'online' },
  { key: 'credit', label: 'Credit', color: 'credit' },
  { key: 'closingBalance', label: 'Closing Balance', color: 'balance' },
];
