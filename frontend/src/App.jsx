import { Suspense, lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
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
import HomePage from "@/pages/HomePage.jsx";

const SignInModal = lazy(() => import("@/components/auth/SignInModal"));
const UserProfileModal = lazy(() => import("@/components/auth/UserProfileModal"));
const AboutPage = lazy(() => import("@/pages/AboutPage.jsx"));
const SkillsPage = lazy(() => import("@/pages/SkillsPage.jsx"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage.jsx"));
const JourneyPage = lazy(() => import("@/pages/JourneyPage.jsx"));
const ProjectDetailsPage = lazy(() => import("@/pages/ProjectDetailsPage.jsx"));
const ExperimentsPage = lazy(() => import("@/pages/ExperimentsPage.jsx"));
const SecurityPage = lazy(() => import("@/pages/SecurityPage.jsx"));
const TerminalPage = lazy(() => import("@/pages/TerminalPage.jsx"));
const CyberToolsPage = lazy(() => import("@/pages/CyberToolsPage.jsx"));
const DsaLabPage = lazy(() => import("@/pages/DsaLabPage.jsx"));
const SystemDesignPage = lazy(() => import("@/pages/SystemDesignPage.jsx"));
const MethodologyPage = lazy(() => import("@/pages/MethodologyPage.jsx"));
const ServicesPage = lazy(() => import("@/pages/ServicesPage.jsx"));
const SupportPage = lazy(() => import("@/pages/SupportPage.jsx"));
const PaymentSuccessPage = lazy(() => import("@/pages/PaymentSuccessPage.jsx"));
const ReceiptPortalPage = lazy(() => import("@/pages/ReceiptPortalPage.jsx"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage.jsx"));
const RefundPolicyPage = lazy(() => import("@/pages/RefundPolicyPage.jsx"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicyPage.jsx"));
const TermsPage = lazy(() => import("@/pages/TermsPage.jsx"));
const CancellationPolicyPage = lazy(
  () => import("@/pages/CancellationPolicyPage.jsx"),
);
const DeliveryPolicyPage = lazy(() => import("@/pages/DeliveryPolicyPage.jsx"));
const BlogPage = lazy(() => import("@/pages/BlogPage.jsx"));
const BlogDetailsPage = lazy(() => import("@/pages/BlogDetailsPage.jsx"));
const ContactPage = lazy(() => import("@/pages/ContactPage.jsx"));
const AIPage = lazy(() => import("@/pages/AIPage.jsx"));
const AdminLoginPage = lazy(() => import("@/pages/AdminLoginPage.jsx"));
const AdminDashboardPage = lazy(() => import("@/pages/AdminDashboardPage.jsx"));
const AuthCallbackPage = lazy(() => import("@/pages/AuthCallbackPage.jsx"));
import NotFoundPage from "@/pages/NotFoundPage.jsx";

const MotionDiv = motion.div;

const RouteFallback = () => (
  <div className="min-h-[85vh] w-full" aria-hidden="true" />
);

const LegacyRedirect = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

function App() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { isSignInModalOpen, isProfileModalOpen, user } = useUserAuth();
  const [signInMounted, setSignInMounted] = useState(isSignInModalOpen);
  const [profileMounted, setProfileMounted] = useState(Boolean(isProfileModalOpen && user));

  if (isSignInModalOpen && !signInMounted) {
    setSignInMounted(true);
  }
  if (isProfileModalOpen && user && !profileMounted) {
    setProfileMounted(true);
  }
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isAIRoute = location.pathname === "/ai";
  const showLoader = false;

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, showLoader]);

  useEffect(() => {
    if (isAdminRoute || showLoader) {
      return undefined;
    }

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
        <div className="relative z-10 flex min-h-screen flex-col">
          {!isAdminRoute && !isAIRoute ? <Navbar /> : null}
          <main className={isAIRoute ? "flex-1 w-full" : "flex-1 min-h-[85vh]"} style={mainStyle}>
            <AnimatePresence mode="wait">
              <MotionDiv
                key={location.pathname}
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.15,
                  ease: "easeOut",
                }}
                className="w-full"
              >
                {/* Route-Level Error Boundary + Invisible Suspense Fallback (Zero Dotted Flash) */}
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteFallback />}>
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
                      <Route path="/experiments" element={<ExperimentsPage />} />
                      <Route path="/security" element={<SecurityPage />} />
                      <Route path="/experiments/security-labs" element={<SecurityPage />} />
                      <Route path="/terminal" element={<TerminalPage />} />
                      <Route path="/experiments/terminal" element={<TerminalPage />} />
                      <Route path="/cyber-tools" element={<CyberToolsPage />} />
                      <Route path="/experiments/tools" element={<CyberToolsPage />} />
                      <Route path="/dsa-lab" element={<DsaLabPage />} />
                      <Route path="/experiments/dsa" element={<DsaLabPage />} />
                      <Route path="/system-design" element={<SystemDesignPage />} />
                      <Route path="/system-design/:id" element={<SystemDesignPage />} />
                      <Route path="/experiments/system-design" element={<SystemDesignPage />} />
                      <Route path="/experiments/system-design/:id" element={<SystemDesignPage />} />
                      <Route path="/methodology" element={<MethodologyPage />} />
                      <Route path="/experiments/methodology" element={<MethodologyPage />} />
                      <Route path="/blog" element={<BlogPage />} />
                      <Route path="/blog/:slug" element={<BlogDetailsPage />} />
                      <Route path="/services" element={<ServicesPage />} />
                      <Route path="/support" element={<SupportPage />} />
                      <Route path="/payment/success" element={<PaymentSuccessPage />} />
                      <Route path="/payment-success" element={<LegacyRedirect to="/payment/success" />} />
                      <Route path="/receipts" element={<ReceiptPortalPage />} />
                      <Route path="/receipt-portal" element={<LegacyRedirect to="/receipts" />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/activity" element={<LegacyRedirect to="/profile" />} />
                      <Route path="/refund-policy" element={<RefundPolicyPage />} />
                      <Route
                        path="/privacy-policy"
                        element={<PrivacyPolicyPage />}
                      />
                      <Route path="/terms-and-conditions" element={<TermsPage />} />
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
                      <Route path="/chat" element={<Navigate to="/ai" replace />} />
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute>
                            <AdminDashboardPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/dashboard"
                        element={<Navigate to="/admin" replace />}
                      />
                      <Route path="/auth/callback" element={<AuthCallbackPage />} />
                      <Route path="/home" element={<Navigate to="/" replace />} />

                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </RouteErrorBoundary>
              </MotionDiv>
            </AnimatePresence>
          </main>
          {!isAdminRoute && !isAIRoute ? <Footer /> : null}
        </div>
        {signInMounted || isSignInModalOpen ? (
          <Suspense fallback={null}>
            <SignInModal />
          </Suspense>
        ) : null}
        {profileMounted || (isProfileModalOpen && user) ? (
          <Suspense fallback={null}>
            <UserProfileModal />
          </Suspense>
        ) : null}
        {/* Nikhil AI — Portfolio AI assistant widget */}
        <NikhilAI />
        {import.meta.env.PROD ? <Analytics /> : null}
      </div>
    </LenisProvider>
  );
}

export default App;