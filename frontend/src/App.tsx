import { Suspense, lazy, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { RatesInfo, Session } from "./api";
import { api, fmtDate, postJson, readSession } from "./api";
import Calculator from "./Calculator";
import Landing from "./Landing";
import LoginPage, { ChangePasswordModal } from "./LoginPage";
import {
  ActivityIcon,
  Brand,
  CalculatorIcon,
  ChartIcon,
  HistoryIcon,
  KeyIcon,
  SettingsIcon,
  Spinner,
  TableIcon,
  UsersIcon,
} from "./Ui";
import type { Notice } from "./Ui";

// Admin pages (and the chart library) are only downloaded when an admin opens them
const Dashboard = lazy(() => import("./admin/Dashboard"));
const History = lazy(() => import("./admin/History"));
const RateCards = lazy(() => import("./admin/RateCards"));
const Users = lazy(() => import("./admin/Users"));
const SettingsPage = lazy(() => import("./admin/Settings"));
const ActivityPage = lazy(() => import("./admin/Settings").then((m) => ({ default: m.ActivityLog })));

type Tab = "dashboard" | "calculator" | "history" | "rates" | "users" | "settings" | "activity";

const ADMIN_TABS: [Tab, string, ReactNode][] = [
  ["dashboard", "Dashboard", <ChartIcon key="d" />],
  ["calculator", "Rate Calculator", <CalculatorIcon key="c" />],
  ["history", "History", <HistoryIcon key="h" />],
  ["rates", "Rate Cards", <TableIcon key="r" />],
  ["users", "Users", <UsersIcon key="u" />],
  ["settings", "Settings", <SettingsIcon key="s" />],
  ["activity", "Activity", <ActivityIcon key="a" />],
];

// ---------------------------------------------------------------------------
// Header and hero
// ---------------------------------------------------------------------------
function Header({
  info,
  session,
  onChangePassword,
  onSignOut,
}: {
  info: RatesInfo | null;
  session: Session;
  onChangePassword: () => void;
  onSignOut: () => void;
}) {
  return (
    <header className="border-b-2 border-ink bg-white">
      <div className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between gap-3 px-5 sm:px-8">
        <Brand />

        <div className="flex items-center gap-2 sm:gap-4">
          {info && <p className="hidden text-xs text-slate-500 lg:block">Rates updated {fmtDate(info.last_updated)}</p>}
          <div className="hidden text-right md:block">
            <p className="text-sm font-bold leading-tight text-ink">{session.name}</p>
            <p className="text-xs text-slate-500">{session.role === "admin" ? "Administrator" : "Staff"}</p>
          </div>
          <button
            type="button"
            onClick={onChangePassword}
            aria-label="Change password"
            title="Change password"
            className="grid h-10 w-10 place-items-center rounded-md text-ink transition-colors hover:bg-canvas"
          >
            <KeyIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-md border-[1.5px] border-ink px-4 text-sm font-bold text-ink transition-colors hover:bg-canvas"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}

// Greeting above the calculator, with what the current rate card covers
function Greeting({ info, name }: { info: RatesInfo | null; name: string }) {
  const first = name.split(" ")[0];
  return (
    <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <h1 className="font-wide text-2xl font-extrabold tracking-[-0.02em] text-ink sm:text-3xl">{first ? `Hi ${first}` : "Compare rates"}</h1>
      {info && (
        <p className="text-sm text-slate-600">
          {info.couriers} couriers, {info.services} services, {info.destinations} destinations
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// App shell
// ---------------------------------------------------------------------------
export default function App() {
  const [session, setSession] = useState<Session | null>(readSession);
  const [loginNotice, setLoginNotice] = useState<Notice>(null);
  const [screen, setScreen] = useState<"landing" | "login">("landing");
  const [tab, setTab] = useState<Tab>(() => (readSession()?.role === "admin" ? "dashboard" : "calculator"));
  const [ratesVersion, setRatesVersion] = useState(0);
  const [info, setInfo] = useState<RatesInfo | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const demoEnabled = __DEMO_MODE__; // set when the site is built, so the button shows at once

  // Wake the backend while a visitor reads the landing page, so "Try the demo" is quick to respond.
  // After a quiet period the server takes a few seconds to start; nothing waits for this request.
  const signedIn = session !== null;
  useEffect(() => {
    if (demoEnabled && !signedIn) fetch("/api/demo").catch(() => undefined);
  }, [demoEnabled, signedIn]);

  const signIn = (token: string) => {
    localStorage.setItem("token", token);
    const next = readSession();
    setLoginNotice(null);
    setSession(next);
    setTab(next?.role === "admin" ? "dashboard" : "calculator");
  };

  const signOut = (notice: Notice = null) => {
    localStorage.removeItem("token");
    setSession(null);
    setInfo(null);
    setLoginNotice(notice);
    setScreen(notice ? "login" : "landing"); // an expired session goes straight to the login form
  };

  // If the server says the session has ended, go back to the login page
  useEffect(() => {
    const onExpired = () => signOut({ type: "error", text: "Your session has ended. Please sign in again." });
    window.addEventListener("auth-expired", onExpired);
    return () => window.removeEventListener("auth-expired", onExpired);
  }, []);

  // Refresh the header/hero numbers after login and whenever the rate card changes
  const loggedIn = session !== null;
  useEffect(() => {
    if (!loggedIn) return;
    api<RatesInfo>("/api/rates-info")
      .then(setInfo)
      .catch(() => setInfo(null));
  }, [ratesVersion, loggedIn]);

  if (!session) {
    const tryDemo = demoEnabled
      ? async () => signIn((await postJson<{ token: string }>("/api/demo-login", {})).token)
      : undefined;
    return screen === "landing" ? (
      <Landing onSignIn={() => setScreen("login")} onDemo={tryDemo} />
    ) : (
      <LoginPage onSignIn={signIn} onBack={() => setScreen("landing")} notice={loginNotice} onDemo={tryDemo} />
    );
  }

  const isAdmin = session.role === "admin";
  const current: Tab = isAdmin ? tab : "calculator"; // staff only ever see the calculator

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header info={info} session={session} onChangePassword={() => setChangingPassword(true)} onSignOut={() => signOut()} />

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-7 sm:px-8 sm:py-10">
        {isAdmin && (
          <nav aria-label="Admin sections" className="mb-7 flex w-full gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-line)]">
            {ADMIN_TABS.map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                aria-current={current === id ? "page" : undefined}
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2 border-b-[3px] px-3 py-3 text-sm font-bold transition-colors ${
                  current === id ? "border-cobalt text-ink" : "border-transparent text-slate-500 hover:border-line hover:text-ink"
                }`}
              >
                {icon}
                {label}
              </button>
            ))}
          </nav>
        )}

        {current === "calculator" && <Greeting info={info} name={session.name} />}
        {current === "calculator" && <Calculator key={ratesVersion} />}
        <Suspense
          fallback={
            <div className="flex justify-center py-16">
              <Spinner className="border-cobalt/30 border-t-cobalt" />
            </div>
          }
        >
          {current === "dashboard" && <Dashboard onOpenRateCards={() => setTab("rates")} />}
          {current === "history" && <History />}
          {current === "rates" && <RateCards onChanged={() => setRatesVersion((v) => v + 1)} />}
          {current === "users" && <Users />}
          {current === "settings" && <SettingsPage />}
          {current === "activity" && <ActivityPage />}
        </Suspense>
      </main>

      <footer className="no-print border-t border-line py-6 text-center text-xs text-slate-500">
        Reindeers shipping rate portal. Built by Wafiy, 2026.
      </footer>

      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}
    </div>
  );
}
