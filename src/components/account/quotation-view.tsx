import type { Item } from "@/components/admin/quote-items";
import { inr } from "@/lib/format";

export function QuotationTable({ items, total }: { items: Item[]; total: number }) {
  return (
    <table className="w-full text-left">
      <thead className="text-sm text-muted"><tr><th className="py-2 font-medium">Item</th><th className="hidden py-2 text-right font-medium sm:table-cell">Quantity</th><th className="hidden py-2 text-right font-medium sm:table-cell">Rate</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
      <tbody className="tnum">{items.map((i, n) => (
        <tr key={n} className="border-t border-line align-top">
          <td className="py-3 pr-4">{i.description}<span className="block text-sm text-muted sm:hidden">{i.qty} at {inr(i.rate)}</span></td>
          <td className="hidden py-3 text-right sm:table-cell">{i.qty}</td><td className="hidden py-3 text-right sm:table-cell">{inr(i.rate)}</td><td className="py-3 text-right">{inr(i.qty * i.rate)}</td>
        </tr>))}</tbody>
      <tfoot className="tnum font-display text-2xl font-extrabold"><tr className="border-t-[3px] border-clay"><th scope="row" className="py-4">Total</th><td colSpan={3} className="py-4 text-right">{inr(total)}</td></tr></tfoot>
    </table>
  );
}
