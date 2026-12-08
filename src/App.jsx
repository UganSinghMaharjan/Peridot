import { useState, useEffect, lazy, Suspense } from "react";
import Navbar from "./Navbar.jsx";
import Landing from "./Landing.jsx";
import ProductModal from "./ProductModal.jsx";
import ProductPage from "./ProductPage.jsx";
import AboutPage from "./AboutPage.jsx";
import ContactPage from "./ContactPage.jsx";
import Footer from "./Footer.jsx";
import NotFound from "./NotFound.jsx";
import { useSiteData } from "./lib/SiteData.jsx";
import { pageMeta } from "./lib/seo.js";
import { applyMeta } from "./lib/head.js";

// Visitors never download the admin code.
const AdminApp = lazy(() => import("./admin/AdminApp.jsx"));

const FIXED_PAGES = ["home", "about", "contact", "admin"];

const readPage = () => {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
  if (path) return path.split("/")[0];
  // Old links used #manaslu style
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  if (hash && hash !== "products") return hash;
  return "home";
};

function App() {
  const [currentPage, setCurrentPage] = useState(readPage);
  const [modalProduct, setModalProduct] = useState(null);
  const { products, settings, loading } = useSiteData();

  useEffect(() => {
    if (currentPage === "admin" || loading) return;
    applyMeta(pageMeta(currentPage, products, settings));
  }, [currentPage, products, settings, loading]);

  useEffect(() => {
    const handlePopState = () => setCurrentPage(readPage());
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  const navigateTo = (page, hash = "") => {
    if (page === "home") {
      setCurrentPage("home");
      window.history.pushState({}, "", hash ? `/${hash}` : "/");

      if (hash) {
        setTimeout(() => {
          const el = document.querySelector(hash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      setCurrentPage(page);
      window.history.pushState({}, "", `/${page}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (currentPage === "admin") {
    return (
      <Suspense
        fallback={<div className="min-h-screen bg-bg" aria-busy="true" />}
      >
        <AdminApp />
      </Suspense>
    );
  }

  const isProduct =
    !FIXED_PAGES.includes(currentPage) &&
    products.some((p) => p.slug === currentPage);

  let page;
  if (currentPage === "home") {
    page = <Landing onOpenModal={(slug) => setModalProduct(slug)} />;
  } else if (currentPage === "about") {
    page = <AboutPage onNavigate={navigateTo} />;
  } else if (currentPage === "contact") {
    page = <ContactPage onNavigate={navigateTo} />;
  } else if (isProduct) {
    page = <ProductPage productKey={currentPage} onNavigate={navigateTo} />;
  } else if (loading) {
    page = <div className="min-h-[60vh]" aria-busy="true" />;
  } else {
    page = <NotFound onNavigate={navigateTo} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar currentPage={currentPage} onNavigate={navigateTo} />

      <main className="flex-1">{page}</main>

      {/* Pop-up modal for individual products opened from the landing page */}
      <ProductModal
        isOpen={Boolean(modalProduct)}
        productKey={modalProduct}
        onClose={() => setModalProduct(null)}
        onNavigateToPage={(slug) => navigateTo(slug)}
      />

      <Footer onNavigate={navigateTo} />
    </div>
  );
}

export default App;
