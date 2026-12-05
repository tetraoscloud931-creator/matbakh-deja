import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { DEFAULT_MENU } from '../data/menu';
import { AppProvider } from '../state/AppContext';

function renderApp() {
  return render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

describe('storefront', () => {
  beforeEach(() => localStorage.clear());

  it('adds a menu item and opens the order drawer', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(screen.getByRole('button', { name: /افتح واتساب بالطلب/ })).toBeDisabled();

    const addButtons = screen.getAllByRole('button', { name: /أضف للطلب/ });
    await user.click(addButtons[0]);

    const floatingCart = await screen.findByRole('button', { name: /شوف طلبك \(1\)/ });
    await user.click(floatingCart);

    expect(screen.getByRole('dialog', { name: 'طلبك' })).toBeInTheDocument();
    expect(screen.getAllByText(/إجمالي الأصناف/).length).toBeGreaterThan(0);
  });

  it('shows a friendly empty state when search has no matches', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByPlaceholderText(/دوّر على صنف/), 'zzzz-no-dish');

    expect(screen.getByText(/لا توجد أصناف مطابقة لبحثك/)).toBeInTheDocument();
  });

  it('shows a small product thumbnail and opens a larger preview', async () => {
    const user = userEvent.setup();
    renderApp();

    const thumbnails = screen.getAllByRole('button', { name: /تكبير صورة/ });

    expect(thumbnails.length).toBeGreaterThanOrEqual(3);
    expect(thumbnails[0]).toHaveClass('h-11', 'w-11');

    await user.click(thumbnails[0]);

    expect(screen.getByRole('dialog', { name: /صورة صنف/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إغلاق الصورة' })).toBeInTheDocument();
  });

  it('changes text size with dropbar increase/decrease buttons', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'القائمة' }));

    expect(screen.getByRole('group', { name: /تغيير حجم الخط/ })).toBeInTheDocument();

    const decrease = screen.getByRole('button', { name: 'تصغير الخط' });
    const increase = screen.getByRole('button', { name: 'تكبير الخط' });

    expect(document.documentElement).toHaveAttribute('data-text-size', 'normal');
    expect(decrease).toBeEnabled();
    expect(increase).toBeEnabled();

    await user.click(increase);
    expect(document.documentElement).toHaveAttribute('data-text-size', 'large');
    expect(increase).toBeDisabled();

    await user.click(decrease);
    expect(document.documentElement).toHaveAttribute('data-text-size', 'normal');

    await user.click(decrease);
    expect(document.documentElement).toHaveAttribute('data-text-size', 'small');
    expect(decrease).toBeDisabled();
    expect(localStorage.getItem('matbakh-deja:v1:textSize')).toBe('small');
  });

  it('opens a separate reviews page without fake reviews', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'التقييمات' }));

    expect(screen.getByRole('heading', { name: /تقييمات مطبخ ديجا/ })).toBeInTheDocument();
    expect(screen.getByText(/لا توجد تقييمات بعد/)).toBeInTheDocument();

    await user.type(screen.getByLabelText('رأيك'), 'أكل لذيذ والخدمة ممتازة');
    await user.click(screen.getByRole('button', { name: 'أرسل التقييم' }));

    expect(screen.getByText('أكل لذيذ والخدمة ممتازة')).toBeInTheDocument();
  });

  it('shows payment methods and the Google Maps location section', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'إزاي تدفع طلبك؟' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'إنستا باي' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'الدفع عند الاستلام' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /نسخ رقم إنستا باي/ })).toBeInTheDocument();
    expect(screen.getAllByText('01038856644').length).toBeGreaterThan(0);

    const map = screen.getByTitle('خريطة موقع مطبخ ديجا على خرائط جوجل');
    expect(map.tagName).toBe('IFRAME');
    expect(map).toHaveAttribute('src', expect.stringContaining('google.com/maps/embed'));
    expect(map).toHaveAttribute('loading', 'lazy');
    expect(map).toHaveAttribute('allowfullscreen');
    expect(map).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

    expect(screen.getByText('ويوجد توصيل لحد المنزل في نطاق القاهرة فقط.')).toBeInTheDocument();
    const inquiry = screen.getByRole('link', { name: /للاستفسار تواصل واتساب/ });
    expect(inquiry).toHaveAttribute('href', expect.stringContaining('https://wa.me/201038856644'));
  });

  it('shows the saved WhatsApp contact name in the order card', () => {
    localStorage.setItem(
      'matbakh-deja:v1:contact',
      JSON.stringify({ photoUrl: '', nameAr: 'مريم', nameEn: 'Mariam' }),
    );

    renderApp();

    const label = screen.getByText('التواصل مع');
    expect(label.parentElement).toHaveTextContent('مريم');
  });

  it('folds the new dishes and confirmed prices into an older saved menu', async () => {
    localStorage.setItem(
      'matbakh-deja:v1:menu',
      JSON.stringify([
        {
          id: 'd2',
          category: 'desserts',
          ar: 'تيراميسو كلاسيك',
          en: 'Classic Espresso Tiramisu',
          unitAr: 'طاجن / قوالب',
          unitEn: 'Tray / Cups',
          price: null,
          available: true,
          bestSeller: false,
        },
        {
          id: 'c11',
          category: 'casseroles',
          ar: 'كيلو دجاج سويت أند ساور',
          en: '1 Kg Sweet & Sour Chicken',
          unitAr: 'كيلو',
          unitEn: '1 Kg',
          price: 550,
          available: true,
          bestSeller: false,
        },
      ]),
    );

    const user = userEvent.setup();
    renderApp();

    expect(screen.getAllByText('أم علي').length).toBeGreaterThan(0);
    expect(screen.getAllByText('كبسة لحم').length).toBeGreaterThan(0);
    expect(screen.getAllByText('350 جنيه').length).toBeGreaterThan(0);
    expect(screen.getAllByText('650 جنيه').length).toBeGreaterThan(0);

    await user.type(screen.getByPlaceholderText(/دوّر على صنف/), 'كبسة');
    expect(screen.getByText(/بيجي معاها دقوس/)).toBeInTheDocument();
  });

  it('keeps the portions and prices Mariam sent for the new dishes', () => {
    const byId = new Map(DEFAULT_MENU.map((entry) => [entry.id, entry]));

    expect(byId.get('g12')).toMatchObject({ price: 700, unitAr: 'تكفي فردين' });
    expect(byId.get('g13')).toMatchObject({ price: null });
    expect(byId.get('g14')).toMatchObject({ price: 100, unitAr: 'وجبة فردية' });
    expect(byId.get('c11')).toMatchObject({ price: 650 });
    expect(byId.get('c14')).toMatchObject({ price: 300, unitAr: 'يكفي فردين' });
    expect(byId.get('c15')).toMatchObject({ price: 300, unitAr: 'يكفي فردين' });
    expect(byId.get('c16')).toMatchObject({ price: 400 });
    expect(byId.get('c17')).toMatchObject({ price: 650, unitAr: 'كيلو' });
    expect(byId.get('c18')).toMatchObject({ price: 600 });
    expect(byId.get('c19')).toMatchObject({ price: 700 });
    expect(byId.get('d2')).toMatchObject({ price: 350, unitAr: 'يكفي فردين' });
    expect(byId.get('d3')).toMatchObject({ price: 75, unitAr: 'فرد واحد' });
    expect(byId.get('d4')).toMatchObject({ price: 200 });
    expect(byId.get('d5')).toMatchObject({ price: 120, unitAr: 'قطعة' });
    expect(byId.get('d6')).toMatchObject({ price: 800, unitAr: 'تكفي 6 أفراد' });
  });
});
