import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider } from "./components/auth/AuthProvider";
import { ThemeProvider } from "./components/theme/ThemeProvider";
import { SiteNavbar } from "./components/layout/SiteNavbar";
import { SiteFooter } from "./components/layout/SiteFooter";

import Home from "./routes/Home";
import About from "./routes/About";
import Addons from "./routes/Addons";
import CampaignPackages from "./routes/CampaignPackages";
import Blog from "./routes/Blog";
import BlogDetails from "./routes/BlogDetails";
import Browse from "./routes/Browse";
import CategoriesPage from "./routes/CategoriesPage";
import Careers from "./routes/Careers";
import Connections from "./routes/Connections";
import Contact from "./routes/Contact";
import Faq from "./routes/FAQ";
import Help from "./routes/Help";
import HowItWorks from "./routes/HowItWorks";
import InfluencerDetails from "./routes/InfluencerDetails";
import PortfolioPage from "./routes/PortfolioPage";
import Login from "./routes/Login";
import Messages from "./routes/Messages";
import Privacy from "./routes/Privacy";
import Terms from "./routes/Terms";
import ProtectionInfo from "./routes/ProtectionInfo";
import Register from "./routes/Register";
import ResetPassword from "./routes/Reset-Password";
import Reviews from "./routes/Reviews";
import Tips from "./routes/Tips";
import Notifications from "./routes/Notifications";
import OAuthCallback from "./routes/OAuthCallback";

import DashboardCustomer from "./routes/DashboardCustomer";
import CampaignWorkspace from "./routes/CampaignWorkspace";
import DashboardInfluencer from "./routes/DashboardInfluencer";
import CreatorMediaKit from "./routes/CreatorMediaKit";
import Referrals from "./routes/Referrals";
import Collaborations from "./routes/Collaborations";
import Unsubscribe from "./routes/Unsubscribe";
import PayoutProcessedModal from "./components/collaboration/PayoutProcessedModal";
import ProfileCompletionPrompt from "./components/auth/ProfileCompletionPrompt";
import CreatorMedalPopup from "./components/common/CreatorMedalPopup";
import PravixoAssistant from "./components/common/PravixoAssistant";

import { SmoothScrollProvider } from "./components/layout/SmoothScrollProvider";
import { ScrollToTopButton } from "./components/layout/ScrollToTopButton";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-7xl font-bold text-gradient-sunset">
          404
        </h1>

        <p className="mt-3 text-muted-foreground">
          Page not found.
        </p>
      </div>
    </div>
  );
}

function Layout() {
  const { pathname } = useLocation();
  const isMessagesPage = pathname.startsWith('/messages');

  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />
      <ProfileCompletionPrompt />
      <CreatorMedalPopup />
      {!isMessagesPage && <PravixoAssistant />}
      {/* Spacer for fixed announcement bar (36px) + navbar (64px) */}
      <div className="h-[104px] shrink-0" />

      <main className={`flex-1 ${isMessagesPage ? "flex flex-col" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`flex-1 ${isMessagesPage ? "flex flex-col h-full" : ""}`}
          >
            <Routes location={useLocation()}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/addons" element={<Addons />} />
              <Route path="/campaign-packages" element={<CampaignPackages />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogDetails />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/connections" element={<Connections />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/help" element={<Help />} />
              <Route path="/how-it-works" element={<HowItWorks />} />

              <Route
                path="/influencer/:id"
                element={<InfluencerDetails />}
              />

              <Route
                path="/influencer/:id/portfolio"
                element={<PortfolioPage />}
              />

              <Route
                path="/brand/:id"
                element={<InfluencerDetails />}
              />

              <Route
                path="/brand/:id/portfolio"
                element={<PortfolioPage />}
              />

              <Route
                path="/c/:handle"
                element={<CreatorMediaKit />}
              />

              <Route
                path="/creator/:handle"
                element={<CreatorMediaKit />}
              />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/reset-password"
                element={<ResetPassword />}
              />

              <Route path="/messages" element={<Messages />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/terms-and-conditions" element={<Terms />} />
              <Route path="/unsubscribe" element={<Unsubscribe />} />

              <Route
                path="/protection-info"
                element={<ProtectionInfo />}
              />

              <Route path="/reviews" element={<Reviews />} />
              <Route path="/tips" element={<Tips />} />

              <Route path="/notifications" element={<Notifications />} />
              <Route path="/admin/notifications" element={<Notifications />} />

              <Route
                path="/dashboard/brand"
                element={<DashboardCustomer />}
              />

              <Route
                path="/dashboard/creator"
                element={<DashboardInfluencer />}
              />

              {/* Backwards compatibility & alias redirects */}
              <Route
                path="/dashboard/customer"
                element={<Navigate to="/dashboard/brand" replace />}
              />

              <Route
                path="/dashboard/influencer"
                element={<Navigate to="/dashboard/creator" replace />}
              />

              <Route
                path="/referrals"
                element={<Referrals />}
              />

              <Route
                path="/collaborations"
                element={<Collaborations />}
              />

              <Route
                path="/dashboard/brand/campaigns/:id"
                element={<CampaignWorkspace />}
              />

              <Route
                path="/dashboard"
                element={
                  <Navigate
                    to="/dashboard/creator"
                    replace
                  />
                }
              />

              <Route
                path="/oauth/callback"
                element={<OAuthCallback />}
              />

              <Route
                path="/social-callback"
                element={<OAuthCallback />}
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {!isMessagesPage && <SiteFooter />}
    </div>
  );
}

function ThemedToaster() {
  return <Toaster position="top-center" closeButton richColors={false} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ThemeProvider>
        <AuthProvider>
          <SmoothScrollProvider>
            <Layout />
            <ScrollToTopButton />
            <PayoutProcessedModal />
            <ThemedToaster />
          </SmoothScrollProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}