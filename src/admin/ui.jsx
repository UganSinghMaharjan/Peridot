/* eslint-disable react/only-export-components */
// Small building blocks shared by the admin screens.

export const inputClass =
  "w-full rounded-lg border border-white/10 bg-bg/80 px-3 py-2.5 text-sm text-box-light focus:outline-none focus:ring-1 focus:ring-amber-400";

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-box-light/70">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-box-light/50">{hint}</span>}
    </label>
  );
}

export function TextInput({ label, hint, value, onChange, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className={inputClass}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({ label, hint, value, onChange, rows = 3, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        className={inputClass}
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </Field>
  );
}

const variants = {
  primary: "bg-amber-400 text-box-dark hover:bg-amber-300",
  secondary: "border border-white/15 text-box-light hover:border-amber-300 hover:text-amber-300",
  danger: "border border-red-400/40 text-red-300 hover:bg-red-500/10",
};

export function Button({ variant = "primary", className = "", ...rest }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}

export function Card({ className = "", ...rest }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-box-dark p-5 sm:p-6 ${className}`}
      {...rest}
    />
  );
}

export function Notice({ kind = "info", children }) {
  const tone =
    kind === "error"
      ? "border-red-400/40 bg-red-500/10 text-red-200"
      : kind === "success"
        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
        : "border-white/10 bg-white/5 text-box-light/80";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${tone}`}>
      {children}
    </div>
  );
}
