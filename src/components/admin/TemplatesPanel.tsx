import { useRef, useState } from 'react';
import { useApp } from '../../state/useApp';

const variables = ['{name}', '{items}', '{total}', '{date}'];

export default function TemplatesPanel() {
  const { waTemplate, saveWaTemplate } = useApp();
  const [text, setText] = useState(waTemplate);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const insert = (variable: string) => {
    const field = textarea.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const next = `${text.slice(0, start)}${variable}${text.slice(end)}`;
    setText(next);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + variable.length, start + variable.length);
    });
  };

  return (
    <div className="panel max-w-3xl space-y-5 p-5 sm:p-6">
      <div>
        <h3 className="font-ruqaa text-2xl text-cream-50">قالب رسالة واتساب</h3>
        <p className="mt-2 text-xs leading-6 text-cream-300/65">
          اكتبي الصياغة المفضلة واستخدمي المتغيرات دي — هتُستبدل تلقائياً ببيانات العميل والطلب.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {variables.map((variable) => (
          <button
            key={variable}
            type="button"
            onClick={() => insert(variable)}
            className="rounded-lg border border-gold-400/30 bg-espresso-800 px-3 py-1.5 font-mono text-xs text-gold-300 hover:bg-gold-400/10"
          >
            {variable}
          </button>
        ))}
      </div>

      <textarea
        ref={textarea}
        rows={9}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="field resize-y leading-7"
        aria-label="قالب الرسالة"
      />

      <button type="button" onClick={() => saveWaTemplate(text)} className="primary-btn">
        حفظ قالب الرسالة
      </button>
    </div>
  );
}
