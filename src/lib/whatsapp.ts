import { TIME_SLOTS, WHATSAPP_NUMBER } from '../data/constants';
import type { CustomerDetails, Lang, OrderLine } from '../types';
import { formatNumber } from './format';
import { translate } from '../data/i18n';

export function buildOrderMessage(
  lines: OrderLine[],
  details: CustomerDetails,
  template: string,
  total: number,
  lang: Lang,
): string {
  const itemsText =
    lines.length > 0
      ? lines
          .map((line) => {
            const extras = line.nuts ? ' (+ زبيب ومكسرات)' : '';
            const price = line.priceOnWa
              ? translate(lang, 'priceOnWhatsapp')
              : `${formatNumber(line.lineTotal)} ${translate(lang, 'currency')}`;
            return `• ${line.qty} × ${line.name}${extras} — (${price})`;
          })
          .join('\n')
      : '• طلب خاص / استفسار من المنيو';

  const quoteOnly = !lines.some((line) => !line.priceOnWa);
  const totalValue = quoteOnly ? translate(lang, 'priceOnWhatsapp') : formatNumber(total);

  const message = template
    .replace(
      /\{name\}/g,
      details.name.trim() || (lang === 'ar' ? 'عميل مطبخ ديجا' : 'Matbkh Deja customer'),
    )
    .replace(/\{total\}/g, totalValue)
    .replace(
      /\{date\}/g,
      details.date.trim() || (lang === 'ar' ? 'يُحدد على واتساب' : 'Confirmed on WhatsApp'),
    )
    .replace(/\{items\}/g, itemsText);

  const extras: string[] = [];
  if (details.area.trim()) extras.push(`${translate(lang, 'areaLabel')}: ${details.area.trim()}`);
  const slot = TIME_SLOTS.find((entry) => entry.id === details.time);
  if (slot)
    extras.push(
      `${translate(lang, 'timeLabel')}: ${lang === 'ar' ? `${slot.ar} (${slot.rangeAr})` : `${slot.en} (${slot.rangeEn})`}`,
    );
  if (details.phone.trim())
    extras.push(`${translate(lang, 'phoneLabel')}: ${details.phone.trim()}`);
  if (details.notes.trim())
    extras.push(`${translate(lang, 'notesLabel')}: ${details.notes.trim()}`);
  if (lang === 'ar') extras.push('(حجز مسبق قبل الموعد بـ 48 ساعة)');
  else extras.push('(48h advance booking)');

  const body = `${message}\n\n${extras.join('\n')}`;
  if (!quoteOnly) return body;

  const quoteLabel = translate(lang, 'priceOnWhatsapp');
  return body.split(`${quoteLabel} ${translate(lang, 'currency')}`).join(quoteLabel);
}

export function whatsappLink(message: string, phone = WHATSAPP_NUMBER): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function normalizeEgyptianPhone(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (!digits) return null;
  const withCountry = digits.startsWith('20') ? digits : `20${digits.replace(/^0+/, '')}`;
  return /^20\d{10}$/.test(withCountry) ? withCountry : null;
}
