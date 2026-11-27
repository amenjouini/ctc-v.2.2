import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "@/pages/Home";
import { Solo } from "@/pages/Solo";
import { Daily } from "@/pages/Daily";
import { Room } from "@/pages/Room";
import { Legal } from "@/pages/Legal";
import { Scene, Weather } from "@/components/Scene";
import { AvailableThemes, useTheme } from "@/hooks/useTheme";
import { trackPage } from "@/telemetry";

// The admin dashboard is only downloaded by whoever opens /admin.
const Admin = lazy(() => import("@/pages/Admin").then((m) => ({ default: m.Admin })));

export default function App() {
  const { theme, setTheme, themes } = useTheme();
  const { pathname } = useLocation();
  useEffect(trackPage, [pathname]);

  return (
    <>
      <Scene theme={theme} />
      <div className="bloom" aria-hidden="true" />
      <Weather theme={theme} />

      <AvailableThemes.Provider value={themes}>
      <Routes>
        <Route path="/" element={<Home theme={theme} setTheme={setTheme} />} />
        <Route path="/solo" element={<Solo theme={theme} setTheme={setTheme} />} />
        <Route path="/daily" element={<Daily theme={theme} setTheme={setTheme} />} />
        <Route path="/privacy" element={<Legal page="privacy" theme={theme} setTheme={setTheme} />} />
        <Route path="/terms" element={<Legal page="terms" theme={theme} setTheme={setTheme} />} />
        <Route path="/room/:code" element={<Room theme={theme} setTheme={setTheme} />} />
        <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
        <Route path="*" element={<Home theme={theme} setTheme={setTheme} />} />
      </Routes>
      </AvailableThemes.Provider>
    </>
  );
}
