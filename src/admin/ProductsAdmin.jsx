import { useCallback, useEffect, useState } from "react";
import { deleteProduct, fetchAllProducts, saveProduct } from "../lib/api.js";
import ProductForm from "./ProductForm.jsx";
import { Button, Card, Notice } from "./ui.jsx";

function ProductsAdmin() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // product object, or {} for new
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchAllProducts()
      .then(setProducts)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const move = (index, delta) =>
    run(async () => {
      const list = [...products];
      const [item] = list.splice(index, 1);
      list.splice(index + delta, 0, item);
      const changed = list
        .map((p, i) => ({ ...p, sortOrder: i + 1 }))
        .filter((p, i) => products.find((o) => o.id === p.id)?.sortOrder !== i + 1);
      for (const p of changed) await saveProduct({ id: p.id, sortOrder: p.sortOrder });
    });

  if (editing) {
    return (
      <ProductForm
        initial={editing}
        nextSortOrder={(products?.length || 0) + 1}
        takenSlugs={(products || []).filter((p) => p.id !== editing.id).map((p) => p.slug)}
        onDone={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  if (!products) return error ? <Notice kind="error">{error}</Notice> : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-box-light/70">
          {products.length} perfume{products.length === 1 ? "" : "s"}. Hidden
          ones stay saved but do not show on the website.
        </p>
        <Button onClick={() => setEditing({})}>+ Add perfume</Button>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {products.map((p, i) => (
        <Card key={p.id} className="flex flex-wrap items-center gap-4">
          {p.mainImg ? (
            <img src={p.mainImg} alt="" className="h-16 w-16 rounded-lg object-cover" />
          ) : (
            <div className="h-16 w-16 rounded-lg bg-white/5" />
          )}
          <div className="min-w-40 flex-1">
            <p className="font-heading text-lg text-white">{p.name}</p>
            <p className="text-xs text-box-light/60">
              peridotbylwe.com/{p.slug}
              {!p.isVisible && (
                <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                  Hidden
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" aria-label={`Move ${p.name} up`} disabled={busy || i === 0} onClick={() => move(i, -1)}>
              ↑
            </Button>
            <Button
              variant="secondary"
              aria-label={`Move ${p.name} down`}
              disabled={busy || i === products.length - 1}
              onClick={() => move(i, 1)}
            >
              ↓
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => run(() => saveProduct({ id: p.id, isVisible: !p.isVisible }))}
            >
              {p.isVisible ? "Hide" : "Show"}
            </Button>
            <Button onClick={() => setEditing(p)}>Edit</Button>
            <Button
              variant="danger"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Delete ${p.name} for good? To keep it but take it off the site, use Hide instead.`)) {
                  run(() => deleteProduct(p.id));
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

export default ProductsAdmin;
