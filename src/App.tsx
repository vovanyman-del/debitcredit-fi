import { bookkeepingCheckPath } from './i18n/checkLink';
import { freeInvoicePath } from './i18n/freeInvoiceLink';
import { Navigate, Routes, Route, useLocation, useParams, type Location } from 'react-router-dom';
import { EstimateContext, initialEstimate } from './signature/estimate';
import { lazy, Suspense, useEffect, useState } from 'react';
import { I18nProvider, useI18n } from './i18n/context';
import { pageMeta } from './pageMeta';
import { guides } from './data/guideCards';
import type { Guide } from './data/guides/types';
import ReadingPosition from './components/ReadingPosition';
import { pointerLight } from './signature/pointerLight';
import Header from './components/Header';
import Footer from './components/Footer';
import ContactDock from './components/ContactDock';

import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';

import VaavoPage from './pages/VaavoPage';
import AboutPage from './pages/AboutPage';

import HowWeWorkPage from './pages/HowWeWorkPage';
import EntrepreneurGuidePage from './pages/EntrepreneurGuidePage';
import SwitchAccountantPage from './pages/SwitchAccountantPage';
import PrivacyPage, { ContactPrivacy } from './pages/PrivacyPage';

import ToiminimiCalculatorPage from './pages/ToiminimiCalculatorPage';
import NotFoundPage from './pages/NotFoundPage';

// The prerenderer pipes onAllReady, keeping complete article HTML without JS.
// Each guide module is named after its slug and exports a single Guide.
const PricingPage = lazy(() => import('./pages/PricingPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const CheckPage = lazy(() => import('./pages/CheckPage'));
const FreeInvoicePage = lazy(() => import('./pages/FreeInvoicePage'));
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
  <div className="min-h-screen grid justify-center pt-20" aria-busy="true" data-route-loading="">
    <div className="h-10 w-10 rounded-full border-4 border-warm-200 border-t-brand-600 motion-safe:animate-spin" />
  </div>
);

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

function AppRoutes(rememberContact: (page: Location) => void) {
  return (
    <>
      <Route index element={<HomePage />} />
      <Route path="palvelut" element={<ServicesPage />} />
      <Route path={bookkeepingCheckPath.slice(1)} element={<Suspense fallback={loading}><CheckPage /></Suspense>} />
      <Route path={freeInvoicePath.slice(1)} element={<Suspense fallback={loading}><FreeInvoicePage /></Suspense>} />
      <Route path="hinnasto" element={<Suspense fallback={loading}><PricingPage /></Suspense>} />
      <Route path="vaavo" element={<VaavoPage />} />
      <Route path="meista" element={<AboutPage />} />
      <Route path="yhteystiedot" element={<Suspense fallback={loading}><ContactPage rememberContact={rememberContact} /></Suspense>} />
      <Route path="nain-toimimme" element={<HowWeWorkPage />} />
      <Route path="tilitoimistoille" element={<LegacyPageRedirect />} />
      <Route path="yrittajaksi" element={<EntrepreneurGuidePage />} />
      <Route path="vaihda-tilitoimistoa" element={<SwitchAccountantPage />} />
      <Route path="tietosuoja" element={<PrivacyPage />} />
      <Route path="kayttoehdot" element={<Suspense fallback={loading}><TermsPage /></Suspense>} />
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
  const location = useLocation();
  // Keep the live form mounted while reading the policy. Only the routing key
  // goes into browser history; a direct link or refresh shows the full page.
  const [contact, rememberContact] = useState<Location>();
  const policy = contact && location.pathname.endsWith('/tietosuoja') &&
    location.state?.policyOrigin === contact.key;
  const page = policy ? contact : location;
  return (
    <I18nProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <DocumentHead />
          <Routes location={page}>
            <Route path="/*">{AppRoutes(rememberContact)}</Route>
          </Routes>
          <ReadingPosition page={page} />
          {policy && <ContactPrivacy />}
        </main>
        <Footer rememberContact={rememberContact} />
        <ContactDock />
      </div>
    </I18nProvider>
  );
}

export default function App() {
  const [estimate,change] = useState(initialEstimate);
  useEffect(pointerLight, []);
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
