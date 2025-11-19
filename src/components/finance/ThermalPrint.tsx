
import { DailySummary } from "@/types";
import { format } from "date-fns";

export function ThermalPrint({ summary }: { summary: DailySummary }) {
    return (
      <div className="print-area hidden">
        <div className="text-center mb-4">
          <h1 className="text-lg font-bold">4u care</h1>
          <p className="text-xs">Day-End Report</p>
          <p className="text-xs">{format(new Date(summary.date), 'PPP')}</p>
        </div>
        <hr className="border-dashed border-black my-2" />
        <table className="w-full text-xs">
          <tbody>
            <tr><td>Opening Balance:</td><td className="text-right">₹{summary.oldBalance.toFixed(2)}</td></tr>
            <tr><td>Total Profit:</td><td className="text-right">₹{summary.profit.toFixed(2)}</td></tr>
            <tr><td>Total Expense:</td><td className="text-right">₹{summary.expense.toFixed(2)}</td></tr>
            <tr className="font-bold"><td >Net for Today:</td><td className="text-right">₹{summary.todaysBalance.toFixed(2)}</td></tr>
          </tbody>
        </table>
        <hr className="border-dashed border-black my-2" />
        <table className="w-full text-xs">
          <tbody>
            <tr><td>Online Collection:</td><td className="text-right">₹{summary.onlineTotal.toFixed(2)}</td></tr>
            <tr><td>Cash Collection:</td><td className="text-right">₹{summary.offlineTotal.toFixed(2)}</td></tr>
            <tr><td>Credit Sales:</td><td className="text-right">₹{summary.creditGiven.toFixed(2)}</td></tr>
            <tr><td>Credit Purchases:</td><td className="text-right">₹{summary.creditReceived.toFixed(2)}</td></tr>
          </tbody>
        </table>
        <hr className="border-dashed border-black my-2" />
        <div className="text-lg font-bold flex justify-between">
          <span>Closing Balance:</span>
          <span>₹{summary.closingBalance.toFixed(2)}</span>
        </div>
        <hr className="border-dashed border-black my-2" />
        <div className="text-center mt-4 text-xs">
            <p>Thank you!</p>
        </div>
      </div>
    );
  }
  
