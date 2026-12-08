import { createContext, useContext, useEffect, useState } from "react";
import { backendConfigured, fetchSettings, fetchVisibleProducts } from "./rest.js";
import { fallbackProducts, fallbackSettings } from "./fallbackData.js";

const SiteDataContext = createContext({
  products: fallbackProducts,
  settings: fallbackSettings,
  loading: false,
});

async function loadSiteData() {
  const [products, settings] = await Promise.all([
    fetchVisibleProducts(),
    fetchSettings(),
  ]);
  return {
    products,
    settings: { ...fallbackSettings, ...(settings || {}) },
  };
}

// The server (api/page.js) puts the data it already loaded into the page,
// so the first screen shows current products without a second request.
function readEmbedded() {
  if (typeof document === "undefined") return null;
  const el = document.getElementById("site-data");
  if (!el) return null;
  try {
    const d = JSON.parse(el.textContent);
    return Array.isArray(d.products) ? d : null;
  } catch {
    return null;
  }
}

export function SiteDataProvider({ children }) {
  const [data, setData] = useState(() => {
    const embedded = readEmbedded();
    if (embedded) {
      return {
        products: embedded.products,
        settings: { ...fallbackSettings, ...(embedded.settings || {}) },
        loading: false,
        fromServer: true,
      };
    }
    return {
      products: fallbackProducts,
      settings: fallbackSettings,
      loading: backendConfigured,
    };
  });

  useEffect(() => {
    if (!backendConfigured || data.fromServer) return;
    let cancelled = false;
    loadSiteData()
      .then((loaded) => {
        if (!cancelled) setData({ ...loaded, loading: false });
      })
      .catch((err) => {
        // Keep showing the bundled data rather than an empty site.
        console.warn("Could not load site data:", err.message);
        if (!cancelled) setData((d) => ({ ...d, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, [data.fromServer]);

  return (
    <SiteDataContext.Provider value={data}>{children}</SiteDataContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useSiteData() {
  return useContext(SiteDataContext);
}
