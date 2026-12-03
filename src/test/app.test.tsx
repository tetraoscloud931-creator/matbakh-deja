import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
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

  it('shows a clearly sized illustrative image on menu cards', () => {
    renderApp();

    const menuImages = screen.getAllByRole('img', { name: /صورة توضيحية لصنف/ });

    expect(menuImages.length).toBeGreaterThanOrEqual(3);
    expect(menuImages[0]).toHaveClass('aspect-[16/10]');
  });

  it('shows the saved WhatsApp contact name in the order card', () => {
    localStorage.setItem(
      'matbakh-deja:v1:contact',
      JSON.stringify({ photoUrl: '', nameAr: 'مريم', nameEn: 'Mariam' }),
    );

    renderApp();

    const label = screen.getByText('بتكلّمي مع');
    expect(label.parentElement).toHaveTextContent('مريم');
  });
});
