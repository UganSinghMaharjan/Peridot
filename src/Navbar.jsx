import { useEffect, useRef, useState } from "react";
import logo from "./assets/logo.png";
import { useSiteData } from "./lib/SiteData.jsx";

function Navbar({ currentPage = "home", onNavigate }) {
  const [open, setOpen] = useState(false);
  const [fragrancesOpen, setFragrancesOpen] = useState(false);
  const { products } = useSiteData();
  // With many perfumes the desktop bar groups them under one menu.
  const groupProducts = products.length > 4;
  const productActive = products.some((p) => p.slug === currentPage);
  const fragrancesRef = useRef(null);

  useEffect(() => {
    if (!fragrancesOpen) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !fragrancesRef.current?.contains(e.target)) {
        setFragrancesOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [fragrancesOpen]);
  const links = [
    { label: "About", id: "about" },
    ...products.map((p) => ({ label: p.name, id: p.slug })),
    { label: "Contact", id: "contact" },
  ];

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(id);
    }
    setOpen(false);
    setFragrancesOpen(false);
  };

  const isLinkActive = (id) => {
    return currentPage === id;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-bg bg-box-dark/90 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-screen-2xl items-center justify-between px-6 sm:px-10 py-1"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            if (onNavigate) onNavigate("home");
          }}
        >
          <img src={logo} alt="Peridot by LWE" className="h-16 w-auto md:h-24" />
        </a>

        <ul className="hidden items-center gap-8 lg:gap-12 text-box-light/80 md:flex">
          {(groupProducts
            ? links.filter((l) => !products.some((p) => p.slug === l.id))
            : links
          ).map(({ label, id }) => {
            const isSelected = isLinkActive(id);
            const item = (
              <li key={label}>
                <a
                  href={`/${id}`}
                  onClick={(e) => handleLinkClick(e, id)}
                  aria-current={isSelected ? "page" : undefined}
                  className={`transition-colors ${
                    isSelected
                      ? "font-bold text-amber-300 underline underline-offset-8 decoration-2 decoration-amber-400"
                      : "hover:text-amber-300"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
            if (!groupProducts || id !== "contact") return item;
            return [
              <li key="fragrances" className="relative" ref={fragrancesRef}>
                <button
                  type="button"
                  aria-expanded={fragrancesOpen}
                  aria-haspopup="true"
                  onClick={() => setFragrancesOpen(!fragrancesOpen)}
                  className={`transition-colors hover:text-amber-300 ${
                    productActive ? "font-bold text-amber-300" : ""
                  }`}
                >
                  Fragrances ▾
                </button>
                {fragrancesOpen && (
                  <ul className="absolute right-0 top-full mt-3 min-w-48 rounded-xl border border-white/10 bg-box-dark p-2 shadow-2xl">
                    {products.map((p) => (
                      <li key={p.slug}>
                        <a
                          href={`/${p.slug}`}
                          onClick={(e) => handleLinkClick(e, p.slug)}
                          className={`block rounded-lg px-4 py-2.5 hover:bg-white/5 hover:text-amber-300 ${
                            currentPage === p.slug ? "text-amber-300" : ""
                          }`}
                        >
                          {p.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>,
              item,
            ];
          })}
        </ul>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="-mr-2 p-2 text-box-light/80 hover:text-amber-300 md:hidden"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col gap-1 border-t border-bg px-6 py-3 text-box-light/80 md:hidden">
          {links.map(({ label, id }) => {
            const isSelected = isLinkActive(id);
            const destinationUrl = `/${id}`;

            return (
              <li key={label}>
                <a
                  href={destinationUrl}
                  onClick={(e) => handleLinkClick(e, id)}
                  aria-current={isSelected ? "page" : undefined}
                  className={`block py-3 transition-colors ${
                    isSelected
                      ? "font-bold text-amber-300 underline underline-offset-4 decoration-2 decoration-amber-400"
                      : "hover:text-amber-300"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </header>
  );
}

export default Navbar;
