import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import OfflineBanner from "./components/layout/OfflineBanner";
import AccessibilityPanel from "./components/accessibility/AccessibilityPanel";
import VisualAlertToast from "./components/accessibility/VisualAlertToast";
import LandingPage from "./pages/Landing/LandingPage";
import OnboardingPage from "./pages/Onboarding/OnboardingPage";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import PlannerPage from "./pages/Planner/PlannerPage";
import SafetyPage from "./pages/Safety/SafetyPage";

function App() {
  const [panelOpen, setPanelOpen] = useState(false);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  return (
    <div className="min-h-screen bg-app text-app">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <OfflineBanner />
      <Navbar onOpenA11y={() => setPanelOpen(true)} />

      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/safety" element={<SafetyPage />} />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </main>

      <Footer />
      <AccessibilityPanel open={panelOpen} onClose={closePanel} />
      <VisualAlertToast />
    </div>
  );
}

export default App;