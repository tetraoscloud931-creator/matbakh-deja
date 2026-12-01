import type { Cart, Lang, MenuItem, OrderLine } from '../types';
import { localized } from './format';

export interface CartSummary {
  lines: OrderLine[];
  count: number;
  total: number;
  hasQuoteItems: boolean;
}

export function summarizeCart(items: MenuItem[], cart: Cart, lang: Lang): CartSummary {
  const lines: OrderLine[] = [];
  let count = 0;
  let total = 0;
  let hasQuoteItems = false;

  for (const item of items) {
    const entry = cart[item.id];
    if (!entry || entry.qty <= 0 || !item.available) continue;

    const priceOnWa = item.price === null;
    const unitPrice = item.price ?? 0;
    const lineTotal = unitPrice * entry.qty;
    count += entry.qty;
    total += lineTotal;
    if (priceOnWa) hasQuoteItems = true;

    lines.push({
      id: item.id,
      name: localized(lang, item.ar, item.en),
      qty: entry.qty,
      unitPrice,
      lineTotal,
      priceOnWa,
      nuts: Boolean(entry.nuts),
    });
  }

  return { lines, count, total, hasQuoteItems };
}
