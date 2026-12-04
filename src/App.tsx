import { useCallback, useEffect, useRef, useState } from 'react';
import BookingSection from './components/BookingSection';
import CalculatorSection from './components/CalculatorSection';
import CheckoutSection from './components/CheckoutSection';
import FaqSection from './components/FaqSection';
import FeastsSection from './components/FeastsSection';
import FloatingCartBar from './components/FloatingCartBar';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import LocationSection from './components/LocationSection';
import MenuSection from './components/MenuSection';
import PaymentMethodsSection from './components/PaymentMethodsSection';
import OrderDrawer from './components/OrderDrawer';
import PinModal from './components/PinModal';
import ReviewsSection from './components/ReviewsSection';
import StoryStrip from './components/StoryStrip';
import Toasts from './components/Toasts';
import Dashboard from './components/admin/Dashboard';
import { useApp } from './state/useApp';

export default function App() {
  const { lang, view, toggleLang } = useApp();
  const [page, setPage] = useState<'home' | 'faq' | 'reviews'>('home');
  const [contentVisible, setContentVisible] = useState(true);
  const firstContentRender = useRef(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const closePin = useCallback(() => setPinOpen(false), []);
  const openPin = useCallback(() => setPinOpen(true), []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  useEffect(() => {
    if (view !== 'store') {
      // Reset the optional FAQ page when leaving the storefront.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage('home');
    }
  }, [view]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  const handleToggleLang = useCallback(() => {
    setContentVisible(false);
    const toggleTimer = window.setTimeout(() => {
      toggleLang();
      const showTimer = window.setTimeout(() => setContentVisible(true), 180);
      return () => window.clearTimeout(showTimer);
    }, 180);
    return () => window.clearTimeout(toggleTimer);
  }, [toggleLang]);

  useEffect(() => {
    if (firstContentRender.current) {
      firstContentRender.current = false;
      return;
    }
    setContentVisible(false);
    const timer = window.setTimeout(() => setContentVisible(true), 180);
    return () => window.clearTimeout(timer);
  }, [view, page]);

  return (
    <>
      <div
        className={`transition-opacity duration-200 ease-out ${
          contentVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {view === 'dashboard' ? (
          <Dashboard />
        ) : page === 'faq' ? (
          <>
            <Header
              onOpenFaq={() => setPage('faq')}
              onOpenHome={() => setPage('home')}
              onOpenReviews={() => setPage('reviews')}
              onToggleLang={handleToggleLang}
            />
            <main>
              <FaqSection />
            </main>
            <Footer onSecretTap={openPin} />
            {!drawerOpen && <FloatingCartBar onOpenOrder={openDrawer} />}
            <OrderDrawer open={drawerOpen} onClose={closeDrawer} onGoHome={() => setPage('home')} />
          </>
        ) : page === 'reviews' ? (
          <>
            <Header
              onOpenFaq={() => setPage('faq')}
              onOpenHome={() => setPage('home')}
              onOpenReviews={() => setPage('reviews')}
              onToggleLang={handleToggleLang}
            />
            <main>
              <ReviewsSection />
            </main>
            <Footer onSecretTap={openPin} />
            {!drawerOpen && <FloatingCartBar onOpenOrder={openDrawer} />}
            <OrderDrawer open={drawerOpen} onClose={closeDrawer} onGoHome={() => setPage('home')} />
          </>
        ) : (
          <>
            <Header
              onOpenFaq={() => setPage('faq')}
              onOpenHome={() => setPage('home')}
              onOpenReviews={() => setPage('reviews')}
              onToggleLang={handleToggleLang}
            />
            <main>
              <Hero />
              <StoryStrip />
              <MenuSection />
              <BookingSection />
              <FeastsSection />
              <CalculatorSection />
              <CheckoutSection />
              <PaymentMethodsSection />
              <LocationSection />
            </main>
            <Footer onSecretTap={openPin} />
            {!drawerOpen && <FloatingCartBar onOpenOrder={openDrawer} />}
            <OrderDrawer open={drawerOpen} onClose={closeDrawer} onGoHome={() => setPage('home')} />
          </>
        )}
      </div>

      <PinModal key={pinOpen ? 'pin-open' : 'pin-closed'} open={pinOpen} onClose={closePin} />
      <Toasts />
    </>
  );
}
