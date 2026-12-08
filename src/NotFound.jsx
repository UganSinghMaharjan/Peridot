function NotFound({ onNavigate }) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-amber-400">
        Page not found
      </p>
      <h1 className="mb-6 font-heading text-4xl text-box-light">
        This fragrance has drifted away.
      </h1>
      <button
        type="button"
        onClick={() => onNavigate("home")}
        className="rounded-lg bg-amber-400 px-6 py-3 text-xs font-bold uppercase tracking-wider text-box-dark transition-colors hover:bg-amber-300"
      >
        Back to Home
      </button>
    </section>
  );
}

export default NotFound;
