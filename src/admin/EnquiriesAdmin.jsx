import { useCallback, useEffect, useState } from "react";
import { deleteEnquiry, fetchEnquiries, setEnquiryStatus } from "../lib/api.js";
import { whatsappLink } from "../lib/contact.js";
import { Button, Card, Notice } from "./ui.jsx";

const when = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

function EnquiriesAdmin() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("new");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetchEnquiries()
      .then(setItems)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn) => {
    setError("");
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !items) return <Notice kind="error">{error}</Notice>;
  if (!items) return null;

  const newCount = items.filter((e) => e.status === "new").length;
  const shown = filter === "new" ? items.filter((e) => e.status === "new") : items;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button variant={filter === "new" ? "primary" : "secondary"} onClick={() => setFilter("new")}>
            New ({newCount})
          </Button>
          <Button variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>
            All ({items.length})
          </Button>
        </div>
        <Button variant="secondary" onClick={load}>
          Refresh
        </Button>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {shown.length === 0 && (
        <Notice>
          {filter === "new"
            ? "No new enquiries. Messages from the contact form appear here."
            : "No enquiries yet."}
        </Notice>
      )}

      {shown.map((e) => (
        <Card key={e.id} className={e.status === "handled" ? "opacity-60" : ""}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-white">{e.name}</p>
              <p className="text-xs text-box-light/60">{when(e.created_at)}</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                e.status === "new" ? "bg-amber-400 text-box-dark" : "bg-white/10 text-box-light/70"
              }`}
            >
              {e.status}
            </span>
          </div>

          <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-box-light/50">Phone</dt>
            <dd>{e.phone}</dd>
            {e.email && (
              <>
                <dt className="text-box-light/50">Email</dt>
                <dd>
                  <a className="underline hover:text-amber-300" href={`mailto:${e.email}`}>
                    {e.email}
                  </a>
                </dd>
              </>
            )}
            <dt className="text-box-light/50">Interested in</dt>
            <dd>{e.product_interest || "—"}</dd>
          </dl>
          {e.message && (
            <p className="mt-3 whitespace-pre-wrap rounded-lg bg-bg/60 p-3 text-sm text-box-light/85">
              {e.message}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={whatsappLink(e.phone, `Hello ${e.name}, thank you for contacting Peridot!`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg bg-enquiry px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0b221d] hover:bg-[#20ba59]"
            >
              Reply on WhatsApp
            </a>
            {e.status === "new" ? (
              <Button variant="secondary" onClick={() => act(() => setEnquiryStatus(e.id, "handled"))}>
                Mark handled
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => act(() => setEnquiryStatus(e.id, "new"))}>
                Mark as new
              </Button>
            )}
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm(`Delete the enquiry from ${e.name}? This cannot be undone.`)) {
                  act(() => deleteEnquiry(e.id));
                }
              }}
            >
              Delete
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default EnquiriesAdmin;
