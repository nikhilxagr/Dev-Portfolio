import { createElement, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Analytics } from "@vercel/analytics/react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundGrid from "@/components/layout/BackgroundGrid";
import ScrollProgressBar from "@/components/layout/ScrollProgressBar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import NikhilAI from "@/components/ai/NikhilAI";
import LenisProvider from "@/components/layout/LenisProvider";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import { prewarmBackendForCheckout } from "@/services/payment.service";
import { useUserAuth } from "@/context/UserAuthContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { lazyWithRetry } from "@/utils/lazyWithRetry";
import {
  getPreloadedAdminDashboard,
  prefetchAllRoutesIdle,
} from "@/utils/prefetchRoute";
import {
  getRouteKey,
  getSavedScrollPosition,
  prepareRouteTransition,
  releaseScrollTransitionLock,
  updateActiveScrollSnapshot,
} from "@/utils/navigationState";

// Primary portfolio pages loaded cleanly without lazy suspense flashes on refresh
import HomePage from "@/pages/HomePage.jsx";
import AboutPage from "@/pages/AboutPage.jsx";
import SkillsPage from "@/pages/SkillsPage.jsx";
import ProjectsPage from "@/pages/ProjectsPage.jsx";
import JourneyPage from "@/pages/JourneyPage.jsx";
import BlogPage from "@/pages/BlogPage.jsx";
import ServicesPage from "@/pages/ServicesPage.jsx";
import ContactPage from "@/pages/ContactPage.jsx";
import ProjectDetailsPage from "@/pages/ProjectDetailsPage.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";

// Heavy or account/admin views loaded on demand with automatic chunk-retry recovery
const UserProfileModal = lazyWithRetry(
  () => import("@/components/auth/UserProfileModal"),
);
const SeasonalAmbience = lazyWithRetry(
  () => import("@/components/layout/SeasonalAmbience"),
);
const NewYearGreetingPopup = lazyWithRetry(
  () => import("@/components/layout/NewYearGreetingPopup"),
);
const BlogDetailsPage = lazyWithRetry(
  () => import("@/pages/BlogDetailsPage.jsx"),
);
const SupportPage = lazyWithRetry(() => import("@/pages/SupportPage.jsx"));
const LoginPage = lazyWithRetry(() => import("@/pages/LoginPage.jsx"));
const PaymentSuccessPage = lazyWithRetry(
  () => import("@/pages/PaymentSuccessPage.jsx"),
);
const ReceiptPortalPage = lazyWithRetry(
  () => import("@/pages/ReceiptPortalPage.jsx"),
);
const ProfilePage = lazyWithRetry(() => import("@/pages/ProfilePage.jsx"));
const RefundPolicyPage = lazyWithRetry(
  () => import("@/pages/RefundPolicyPage.jsx"),
);
const PrivacyPolicyPage = lazyWithRetry(
  () => import("@/pages/PrivacyPolicyPage.jsx"),
);
const TermsPage = lazyWithRetry(() => import("@/pages/TermsPage.jsx"));
const CancellationPolicyPage = lazyWithRetry(
  () => import("@/pages/CancellationPolicyPage.jsx"),
);
const DeliveryPolicyPage = lazyWithRetry(
  () => import("@/pages/DeliveryPolicyPage.jsx"),
);
const AIPage = lazyWithRetry(() => import("@/pages/AIPage.jsx"));
const AdminLoginPage = lazyWithRetry(
  () => import("@/pages/AdminLoginPage.jsx"),
);
const AdminDashboardPage = lazyWithRetry(
  () => import("@/pages/AdminDashboardPage.jsx"),
);
const AuthCallbackPage = lazyWithRetry(
  () => import("@/pages/AuthCallbackPage.jsx"),
);

const MotionDiv = motion.div;

const RouteFallback = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`mx-auto w-full max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-10 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="space-y-4">
        <div className="h-4 w-32 rounded bg-black/[0.06] dark:bg-white/[0.06]" />
        <div className="h-10 w-72 max-w-full rounded bg-black/[0.06] dark:bg-white/[0.06]" />
        <div className="h-4 w-96 max-w-full rounded bg-black/[0.05] dark:bg-white/[0.05]" />
      </div>
    </div>
  );
};

const applyScrollTarget = (targetY) => {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
  if (window.__activeLenis?.scrollTo) {
    window.__activeLenis.scrollTo(targetY, { immediate: true });
  }
};

const RouteReveal = ({
  enableAnimation,
  routeKey,
  historyKey,
  restoreY,
  shouldRestore,
  onScrollSettled,
  children,
}) => {
  useLayoutEffect(() => {
    const targetY = shouldRestore ? Math.max(0, Number(restoreY) || 0) : 0;
    applyScrollTarget(targetY);

    if (!shouldRestore || targetY === 0) {
      const rafId = window.requestAnimationFrame(() => {
        applyScrollTarget(0);
        onScrollSettled?.();
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let userInteracted = false;
    const cancelOnUserScroll = () => {
      userInteracted = true;
      onScrollSettled?.();
    };

    window.addEventListener("wheel", cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener("touchstart", cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener("pointerdown", cancelOnUserScroll, { passive: true, once: true });

    let rafId1 = null;
    let rafId2 = null;
    let settleTimer = null;

    rafId1 = window.requestAnimationFrame(() => {
      if (!userInteracted) {
        applyScrollTarget(targetY);
      }
      rafId2 = window.requestAnimationFrame(() => {
        if (!userInteracted && Math.abs(window.scrollY - targetY) > 4) {
          applyScrollTarget(targetY);
        }
      });
    });

    settleTimer = window.setTimeout(() => {
      if (!userInteracted && Math.abs(window.scrollY - targetY) > 4) {
        applyScrollTarget(targetY);
      }
      onScrollSettled?.();
    }, 140);

    return () => {
      window.removeEventListener("wheel", cancelOnUserScroll);
      window.removeEventListener("touchstart", cancelOnUserScroll);
      window.removeEventListener("pointerdown", cancelOnUserScroll);
      if (rafId1 !== null) window.cancelAnimationFrame(rafId1);
      if (rafId2 !== null) window.cancelAnimationFrame(rafId2);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [routeKey, historyKey, restoreY, shouldRestore, onScrollSettled]);

  return (
    <div className={enableAnimation && !shouldRestore ? "page-enter w-full" : "w-full"}>
      {children}
    </div>
  );
};

const LegacyRedirect = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const prefersReducedMotion = useReducedMotion();
  const { isProfileModalOpen, user } = useUserAuth();
  const { newYear, siteContentReady } = useSiteContent();
  const [profileMounted, setProfileMounted] = useState(
    Boolean(isProfileModalOpen && user),
  );

  if (isProfileModalOpen && user && !profileMounted) {
    setProfileMounted(true);
  }
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isAIRoute = location.pathname === "/ai";
  const showLoader = false;
  const routeKey = getRouteKey(location);
  const [initialPath] = useState(location.pathname);
  const [hasNavigated, setHasNavigated] = useState(false);

  if (!hasNavigated && location.pathname !== initialPath) {
    setHasNavigated(true);
  }
  const animateRouteEnter = hasNavigated && !prefersReducedMotion;

  prepareRouteTransition(location);

  const shouldRestoreScroll =
    navigationType === "POP" || Boolean(location.state?.restoreScroll);
  const savedRestoreY = shouldRestoreScroll
    ? getSavedScrollPosition(location.key, routeKey)
    : null;
  const targetRestoreY = savedRestoreY !== null ? savedRestoreY : 0;

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const recordScroll = () => {
      updateActiveScrollSnapshot(window.scrollY);
    };

    window.addEventListener("scroll", recordScroll, { passive: true });
    window.addEventListener("pagehide", recordScroll);
    return () => {
      window.removeEventListener("scroll", recordScroll);
      window.removeEventListener("pagehide", recordScroll);
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute || showLoader) {
      return undefined;
    }

    // Warm remaining lazy chunks & public CMS lists into browser/localStorage cache once
    prefetchAllRoutesIdle();

    let idleId = null;
    let timerId = null;
    const warmBackend = () => {
      prewarmBackendForCheckout({ includeCashfreeScript: false }).catch(
        () => undefined,
      );
    };

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(warmBackend, { timeout: 4000 });
    } else {
      timerId = window.setTimeout(warmBackend, 3500);
    }

    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [isAdminRoute, showLoader]);

  const mainStyle =
    isAdminRoute || isAIRoute
      ? { paddingTop: 0 }
      : { paddingTop: "var(--site-top-offset, 4rem)" };

  return (
    <LenisProvider>
      <div className="relative min-h-screen overflow-x-clip">
        {!isAIRoute ? <ScrollProgressBar /> : null}
        {!isAIRoute ? <BackgroundGrid /> : null}
        {!isAdminRoute && !isAIRoute ? (
          <Suspense fallback={null}>
            <SeasonalAmbience />
          </Suspense>
        ) : null}
        <div className="relative z-10 flex min-h-screen flex-col">
          {!isAdminRoute && !isAIRoute ? <Navbar /> : null}
          <main
            className={
              isAIRoute
                ? "flex-1 w-full"
                : "mx-auto flex-1 min-h-[85vh] w-full"
            }
            style={mainStyle}
          >
            <AnimatePresence mode="wait" initial={false}>
              <MotionDiv
                key={location.pathname}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.18,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full"
              >
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteFallback />}>
                    <RouteReveal
                      enableAnimation={animateRouteEnter}
                      routeKey={routeKey}
                      historyKey={location.key}
                      restoreY={targetRestoreY}
                      shouldRestore={shouldRestoreScroll}
                      onScrollSettled={releaseScrollTransitionLock}
                    >
                      <Routes location={location}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/skills" element={<SkillsPage />} />
                        <Route path="/projects" element={<ProjectsPage />} />
                        <Route
                          path="/projects/:slug"
                          element={<ProjectDetailsPage />}
                        />
                        <Route path="/journey" element={<JourneyPage />} />
                        <Route path="/blog" element={<BlogPage />} />
                        <Route
                          path="/blog/:slug"
                          element={<BlogDetailsPage />}
                        />
                        <Route path="/services" element={<ServicesPage />} />
                        <Route path="/support" element={<SupportPage />} />
                        <Route
                          path="/payment/success"
                          element={<PaymentSuccessPage />}
                        />
                        <Route
                          path="/payment-success"
                          element={<LegacyRedirect to="/payment/success" />}
                        />
                        <Route
                          path="/receipts"
                          element={<ReceiptPortalPage />}
                        />
                        <Route
                          path="/receipt-portal"
                          element={<LegacyRedirect to="/receipts" />}
                        />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route
                          path="/signin"
                          element={<Navigate to="/login" replace />}
                        />
                        <Route
                          path="/activity"
                          element={<LegacyRedirect to="/profile" />}
                        />
                        <Route
                          path="/refund-policy"
                          element={<RefundPolicyPage />}
                        />
                        <Route
                          path="/privacy-policy"
                          element={<PrivacyPolicyPage />}
                        />
                        <Route
                          path="/terms-and-conditions"
                          element={<TermsPage />}
                        />
                        <Route
                          path="/cancellation-policy"
                          element={<CancellationPolicyPage />}
                        />
                        <Route
                          path="/delivery-policy"
                          element={<DeliveryPolicyPage />}
                        />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/ai" element={<AIPage />} />
                        <Route
                          path="/chat"
                          element={<Navigate to="/ai" replace />}
                        />
                        <Route
                          path="/admin/login"
                          element={<AdminLoginPage />}
                        />
                        <Route
                          path="/admin"
                          element={
                            <ProtectedRoute>
                              {getPreloadedAdminDashboard() ? (
                                createElement(getPreloadedAdminDashboard())
                              ) : (
                                <AdminDashboardPage />
                              )}
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/dashboard"
                          element={<Navigate to="/admin" replace />}
                        />
                        <Route
                          path="/auth/callback"
                          element={<AuthCallbackPage />}
                        />
                        <Route path="/home" element={<Navigate to="/" replace />} />

                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </RouteReveal>
                  </Suspense>
                </RouteErrorBoundary>
              </MotionDiv>
            </AnimatePresence>
          </main>
          {!isAdminRoute && !isAIRoute ? <Footer /> : null}
        </div>
        {profileMounted || (isProfileModalOpen && user) ? (
          <Suspense fallback={null}>
            <UserProfileModal />
          </Suspense>
        ) : null}
        <NikhilAI />
        {!isAdminRoute && !isAIRoute && siteContentReady && newYear?.enabled ? (
          <Suspense fallback={null}>
            <NewYearGreetingPopup settings={newYear} />
          </Suspense>
        ) : null}
        {import.meta.env.PROD ? <Analytics /> : null}
      </div>
    </LenisProvider>
  );
}

export default App;
