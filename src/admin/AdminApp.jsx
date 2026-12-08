import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { isCurrentUserAdmin } from "../lib/api.js";
import Login from "./Login.jsx";
import ProductsAdmin from "./ProductsAdmin.jsx";
import SettingsAdmin from "./SettingsAdmin.jsx";
import EnquiriesAdmin from "./EnquiriesAdmin.jsx";
import { Button, Card, Notice } from "./ui.jsx";
import logo from "../assets/logo.png";

const TABS = [
  { id: "products", label: "Products" },
  { id: "enquiries", label: "Enquiries" },
  { id: "settings", label: "Contact & Social" },
];

function Shell({ children }) {
  return (
    <div className="min-h-screen bg-bg text-box-light">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}

function AdminApp() {
  const [session, setSession] = useState(undefined); // undefined = checking
  const [isAdmin, setIsAdmin] = useState(null);
  const [tab, setTab] = useState("products");

  useEffect(() => {
    document.title = "Admin — Peridot by LWE";
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    isCurrentUserAdmin()
      .then((ok) => !cancelled && setIsAdmin(ok))
      .catch(() => !cancelled && setIsAdmin(false));
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (!supabase) {
    return (
      <Shell>
        <Notice kind="error">
          The backend is not connected. Set <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_ANON_KEY</code> (see README) and rebuild.
        </Notice>
      </Shell>
    );
  }

  if (session === undefined) return <Shell />;

  if (!session) {
    return (
      <Shell>
        <Login />
      </Shell>
    );
  }

  const signOut = () => {
    setIsAdmin(null);
    supabase.auth.signOut();
  };

  if (isAdmin === null) return <Shell />;

  if (!isAdmin) {
    return (
      <Shell>
        <Card className="mx-auto max-w-md space-y-4 text-center">
          <p className="text-sm">
            <strong>{session.user.email}</strong> is signed in but is not an
            admin of this site.
          </p>
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="h-12 w-12" />
          <div>
            <p className="font-heading text-xl text-amber-400">Peridot Admin</p>
            <p className="text-xs text-box-light/60">{session.user.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            className="inline-flex items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-amber-300 hover:text-amber-300"
          >
            View site
          </a>
          <Button variant="secondary" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </header>

      <nav aria-label="Admin sections" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
            className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              tab === t.id
                ? "bg-amber-400 text-box-dark"
                : "border border-white/10 bg-box-dark text-box-light/70 hover:text-amber-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "products" && <ProductsAdmin />}
      {tab === "enquiries" && <EnquiriesAdmin />}
      {tab === "settings" && <SettingsAdmin />}
    </Shell>
  );
}

export default AdminApp;
