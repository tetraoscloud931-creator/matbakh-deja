import { useCallback, useEffect, useRef, useState } from 'react';
import AnnouncementBanner from './components/AnnouncementBanner';
import BookingSection from './components/BookingSection';
import CalculatorSection from './components/CalculatorSection';
import CheckoutSection from './components/CheckoutSection';
import FaqSection from './components/FaqSection';
import FeastsSection from './components/FeastsSection';
import FloatingCartBar from './components/FloatingCartBar';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import WelcomeIntro from './components/WelcomeIntro';
import MenuSection from './components/MenuSection';
import OrderDrawer from './components/OrderDrawer';
import PinModal from './components/PinModal';
import SocialSection from './components/SocialSection';
import StoryStrip from './components/StoryStrip';
import Toasts from './components/Toasts';
import Dashboard from './components/admin/Dashboard';
import { useApp } from './state/useApp';

export default function App() {
  const { lang, view, toggleLang } = useApp();
  const [page, setPage] = useState<'home' | 'faq'>('home');
  const [contentVisible, setContentVisible] = useState(true);
  const firstContentRender = useRef(true);
  const [introDone, setIntroDone] = useState(() => {
    try {
      return sessionStorage.getItem('matbakh-intro') === '1';
    } catch {
      return false;
    }
  });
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

  useEffect(() => {
    if (view !== 'store') return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'));
    sections.forEach((section) => section.classList.add('reveal-section'));

    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -24px 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [view]);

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
            <AnnouncementBanner />
            <Header
              onOpenOrder={openDrawer}
              onOpenFaq={() => setPage('faq')}
              onOpenHome={() => setPage('home')}
              onToggleLang={handleToggleLang}
            />
            <main>
              <FaqSection />
            </main>
            <Footer onSecretTap={openPin} />
            {!drawerOpen && <FloatingCartBar onOpenOrder={openDrawer} />}
            <OrderDrawer open={drawerOpen} onClose={closeDrawer} />
          </>
        ) : (
          <>
            <AnnouncementBanner />
            <Header
              onOpenOrder={openDrawer}
              onOpenFaq={() => setPage('faq')}
              onOpenHome={() => setPage('home')}
              onToggleLang={handleToggleLang}
            />
            <main>
              <Hero />
              <StoryStrip />
              <MenuSection />
              <BookingSection />
              <FeastsSection />
              <CalculatorSection />
              <SocialSection />
              <CheckoutSection />
            </main>
            <Footer onSecretTap={openPin} />
            {!drawerOpen && <FloatingCartBar onOpenOrder={openDrawer} />}
            <OrderDrawer open={drawerOpen} onClose={closeDrawer} />
          </>
        )}
      </div>

      {!introDone && (
        <WelcomeIntro
          onDone={() => {
            try {
              sessionStorage.setItem('matbakh-intro', '1');
            } catch {
              // Ignore storage errors.
            }
            setIntroDone(true);
          }}
        />
      )}
      <PinModal key={pinOpen ? 'pin-open' : 'pin-closed'} open={pinOpen} onClose={closePin} />
      <Toasts />
    </>
  );
}
