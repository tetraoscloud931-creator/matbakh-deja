import { translate } from '../data/i18n';
import { formatMoney, formatSummaryTotal } from '../lib/format';
import { useApp } from '../state/useApp';
import { TrashIcon } from './Icons';

interface OrderPreviewProps {
  editable?: boolean;
}

export default function OrderPreview({ editable = false }: OrderPreviewProps) {
  const { lang, summary, setQty, toggleNuts } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  if (summary.lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-cream-200/20 bg-espresso-950/40 px-4 py-8 text-center text-xs leading-relaxed text-cream-300/65">
        {t('previewEmpty')}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-cream-200/12 bg-espresso-950/40">
      <ul className="divide-y divide-cream-200/10">
        {summary.lines.map((line) => (
          <li
            key={line.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
          >
            <div className="min-w-0 flex-1">
              <p className="font-bold text-cream-100">
                {line.qty} × {line.name}
              </p>
              <p className="mt-0.5 text-[11px] text-cream-300/55">
                {line.priceOnWa ? t('priceOnWhatsapp') : formatMoney(line.lineTotal, lang)}
                {line.nuts ? ` · ${t('bookNuts')}` : ''}
              </p>
            </div>

            {editable && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQty(line.id, line.qty - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso-800 font-bold text-cream-100"
                  aria-label={`− ${line.name}`}
                >
                  −
                </button>
                <span className="w-5 text-center font-extrabold text-cream-50">{line.qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(line.id, line.qty + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-bold text-espresso-950"
                  aria-label={`+ ${line.name}`}
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setQty(line.id, 0)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-red-300"
                  aria-label={`${t('clearCart')}: ${line.name}`}
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {editable && summary.lines.some((line) => line.nuts) && (
        <button
          type="button"
          onClick={() => {
            const line = summary.lines.find((entry) => entry.nuts);
            if (line) toggleNuts(line.id);
          }}
          className="w-full border-t border-cream-200/10 px-4 py-2 text-start text-[11px] font-bold text-gold-300"
        >
          {t('nutsOption')} ✓
        </button>
      )}

      <div className="flex items-center justify-between border-t border-cream-200/12 bg-espresso-900/70 px-4 py-3">
        <div>
          <span className="block text-[10px] text-cream-200/85">{t('itemsTotal')}</span>
          <span className="block text-[10px] text-cream-200/75">{t('deliveryNote')}</span>
        </div>
        <span className="text-lg font-extrabold text-emerald-400">
          {formatSummaryTotal(summary.total, summary.lines, lang)}
        </span>
      </div>
    </div>
  );
}
