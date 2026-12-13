import { bookkeepingCheckPath } from './i18n/checkLink';
import { Navigate, Routes, Route, useLocation, useNavigationType, useParams } from 'react-router-dom';
import { EstimateContext, initialEstimate } from './signature/estimate';
import { lazy, Suspense, useEffect, useState } from 'react';
import { I18nProvider, useI18n } from './i18n/context';
import { pageMeta } from './pageMeta';
import { guides } from './data/guideCards';
import type { Guide } from './data/guides/types';
import Header from './components/Header';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import PricingPage from './pages/PricingPage';
import VaavoPage from './pages/VaavoPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import HowWeWorkPage from './pages/HowWeWorkPage';
import EntrepreneurGuidePage from './pages/EntrepreneurGuidePage';
import SwitchAccountantPage from './pages/SwitchAccountantPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ToiminimiCalculatorPage from './pages/ToiminimiCalculatorPage';
import NotFoundPage from './pages/NotFoundPage';

// The prerenderer pipes onAllReady, keeping complete article HTML without JS.
// Each guide module is named after its slug and exports a single Guide.
const CheckPage = lazy(() => import('./pages/CheckPage'));
const GuideHubPage = lazy(() => import('./pages/GuideHubPage'));

async function loadGuide(slug: string) {
  if (import.meta.env.SSR) {
    // The SEO generator already loads the complete registry when prerendering.
    const { getGuide } = await import('./data/guides');
    return getGuide(slug);
  }
  const articleFiles = import.meta.glob<Record<string, Guide>>([
    './data/guides/*.ts',
    '!./data/guides/index.ts',
    '!./data/guides/types.ts',
  ]);
  const data = await articleFiles['./data/guides/' + slug + '.ts']();
  return Object.values(data).find((item) => item.slug === slug);
}

function loadArticle(slug: string) {
  const Article = lazy(async () => {
    const [{ default: GuidePage }, guide] = await Promise.all([import('./pages/GuidePage'), loadGuide(slug)]);
    if (!guide) throw new Error('Missing guide: ' + slug);
    return { default: () => <GuidePage guide={guide} /> };
  });
  return <Article />;
}

const articles = new Map(guides.map(({ slug }) => [slug, loadArticle(slug)]));

function GuideRoute() {
  const { slug = '' } = useParams();
  return articles.get(slug) ?? <NotFoundPage />;
}

const loading = (
  <div className="min-h-screen grid justify-center pt-20" aria-busy="true">
    <div className="h-10 w-10 rounded-full border-4 border-warm-200 border-t-brand-600 motion-safe:animate-spin" />
  </div>
);

function ScrollToTop() {
  const { pathname, hash, key, state } = useLocation();
  // Only a live example swap stays in place. Opening its URL still follows the chapter.
  const keepPosition = useNavigationType() === 'REPLACE' && state?.preserveExampleScroll === true;
  const draft = pathname.endsWith('/yhteystiedot') && (state?.serviceDraft || state?.enquiryPlan);
  useEffect(() => {
    if (keepPosition) return;
    const target = document.getElementById(hash ? hash.slice(1) : draft ? 'message' : '');
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key, draft, keepPosition]);
  return null;
}

// Keep the document <title> and meta description localized on client-side
// navigation (the prerendered head is correct on first load; this stops the
// previous locale's title lingering after an in-app language/page switch).
function DocumentHead() {
  const { pathname } = useLocation();
  const { t, locale } = useI18n();
  useEffect(() => {
    const basePath = pathname.replace(/^\/(en|ru|et|uk)(?=\/|$)/, '') || '/';
    const { title, description } = pageMeta(t, basePath, locale);
    if (title) document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute('content', description);
  }, [pathname, t, locale]);
  return null;
}

// Also support bookmarks in the portable HashRouter preview.
function LegacyPageRedirect() {
  const { localePath } = useI18n();
  const { search, hash } = useLocation();
  return <Navigate replace to={{ pathname: localePath('/nain-toimimme'), search, hash }} />;
}

function AppRoutes() {
  return (
    <>
      <Route index element={<HomePage />} />
      <Route path="palvelut" element={<ServicesPage />} />
      <Route path={bookkeepingCheckPath.slice(1)} element={<Suspense fallback={loading}><CheckPage /></Suspense>} />
      <Route path="hinnasto" element={<PricingPage />} />
      <Route path="vaavo" element={<VaavoPage />} />
      <Route path="meista" element={<AboutPage />} />
      <Route path="yhteystiedot" element={<ContactPage />} />
      <Route path="nain-toimimme" element={<HowWeWorkPage />} />
      <Route path="tilitoimistoille" element={<LegacyPageRedirect />} />
      <Route path="yrittajaksi" element={<EntrepreneurGuidePage />} />
      <Route path="vaihda-tilitoimistoa" element={<SwitchAccountantPage />} />
      <Route path="tietosuoja" element={<PrivacyPage />} />
      <Route path="kayttoehdot" element={<TermsPage />} />
      <Route
        path="opas"
        element={
          <Suspense fallback={loading}>
            <GuideHubPage />
          </Suspense>
        }
      />
      <Route
        path="opas/:slug"
        element={
          <Suspense fallback={loading}>
            <GuideRoute />
          </Suspense>
        }
      />
      <Route path="toiminimen-verolaskuri" element={<ToiminimiCalculatorPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </>
  );
}

function Layout() {
  return (
    <I18nProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <ScrollToTop />
          <DocumentHead />
          <Routes>
            <Route path="/*">{AppRoutes()}</Route>
          </Routes>
        </main>
        <Footer />
      </div>
    </I18nProvider>
  );
}

export default function App() {
  const [estimate,change] = useState(initialEstimate);
  return (
    <EstimateContext.Provider value={{estimate,change}}>
    <Routes>
      <Route path="/en/*" element={<Layout />} />
      <Route path="/ru/*" element={<Layout />} />
      <Route path="/et/*" element={<Layout />} />
      <Route path="/uk/*" element={<Layout />} />
      <Route path="/*" element={<Layout />} />
    </Routes>
    </EstimateContext.Provider>
  );
}
