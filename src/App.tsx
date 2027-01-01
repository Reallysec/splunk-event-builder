import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useAppStore } from "./store/useAppStore";
import { useGenerator } from "./useGenerator";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Connection } from "./pages/Connection";
import { LogSelector } from "./pages/LogSelector";
import { Monitor } from "./pages/Monitor";
import { Settings } from "./pages/Settings";
import { EventLog } from "./pages/EventLog";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"           element={<Dashboard />} />
        <Route path="/connection" element={<Connection />} />
        <Route path="/logs"       element={<LogSelector />} />
        <Route path="/monitor"    element={<Monitor />} />
        <Route path="/settings"   element={<Settings />} />
        <Route path="/eventlog"   element={<EventLog />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const theme = useAppStore((s) => s.theme);
  useGenerator();

  // Apply theme on mount and whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </BrowserRouter>
  );
}
