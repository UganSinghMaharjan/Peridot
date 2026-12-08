import { useState } from "react";
import { saveProduct, uploadProductImage } from "../lib/api.js";
import { Button, Card, Field, Notice, TextArea, TextInput, inputClass } from "./ui.jsx";

const RESERVED = ["admin", "about", "contact", "home"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const EMPTY = {
  name: "",
  slug: "",
  tagline: "",
  subtitle: "",
  vibeNotes: "",
  desc1: "",
  desc2: "",
  desc3: "",
  bottleNote: "",
  packagingNote:
    "Every order comes packed safely in a handmade gift box with a free 2ml sample spray. You can try the small sample first. If you don't love it, you can return the unopened full bottle within 7 days for a full refund. We ship worldwide for free.",
  topNotes: "",
  heartNotes: "",
  baseNotes: "",
  heritageNote: "",
  mainImg: "",
  detailImg1: "",
  detailImg2: "",
  thumbTop: "",
  thumbBottom: "",
  isVisible: true,
};

function ImageField({ label, hint, value, onChange, slug, onError }) {
  const [uploading, setUploading] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      onError("That photo is over 5 MB. Please use a smaller one.");
      return;
    }
    setUploading(true);
    try {
      onChange(await uploadProductImage(file, slug));
    } catch (err) {
      onError(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5">
          {value && <img src={value} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <span className="inline-flex">
            <span className="relative inline-flex cursor-pointer items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-amber-300 hover:text-amber-300">
              {uploading ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={pick}
                disabled={uploading}
                aria-label={`${label}: choose a photo`}
              />
            </span>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="ml-2 text-xs text-box-light/60 underline hover:text-red-300"
              >
                Remove
              </button>
            )}
          </span>
        </div>
      </div>
    </Field>
  );
}

function ProductForm({ initial, nextSortOrder, takenSlugs, onDone }) {
  const isNew = !initial.id;
  const [p, setP] = useState({ ...EMPTY, ...initial });
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (value) => setP((cur) => ({ ...cur, [key]: value }));

  const setName = (name) =>
    setP((cur) => ({ ...cur, name, slug: slugTouched ? cur.slug : slugify(name) }));

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const slug = slugify(p.slug || p.name);
    if (!p.name.trim()) return setError("Please give the perfume a name.");
    if (!slug) return setError("The web address needs at least one letter or number.");
    if (RESERVED.includes(slug)) return setError(`"${slug}" is used by another page. Pick a different web address.`);
    if (takenSlugs.includes(slug)) return setError(`Another perfume already uses /${slug}.`);
    if (!p.mainImg) return setError("Please upload the main photo.");

    setBusy(true);
    try {
      await saveProduct({
        ...p,
        name: p.name.trim(),
        slug,
        ...(isNew ? { sortOrder: nextSortOrder } : {}),
      });
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const imageProps = { slug: slugify(p.slug || p.name), onError: setError };

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl text-amber-400">
          {isNew ? "Add a perfume" : `Edit ${initial.name}`}
        </h2>
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>

      <Card className="grid gap-4 sm:grid-cols-2">
        <h3 className="font-heading text-lg text-white sm:col-span-2">Basics</h3>
        <TextInput label="Name *" required maxLength={80} value={p.name} onChange={setName} />
        <TextInput
          label="Web address"
          hint={`peridotbylwe.com/${slugify(p.slug || p.name) || "…"}${
            isNew ? "" : " — changing this breaks links people already saved"
          }`}
          value={p.slug}
          onChange={(v) => {
            setSlugTouched(true);
            set("slug")(v);
          }}
        />
        <TextInput label="Tagline" hint="e.g. A Scent of Quiet Strength." value={p.tagline} onChange={set("tagline")} />
        <TextInput label="Subtitle" hint="e.g. Fresh Alpine Extrait de Parfum" value={p.subtitle} onChange={set("subtitle")} />
        <TextInput label="Vibe" hint="e.g. Fresh • Fruity • Smoky • Woody" value={p.vibeNotes} onChange={set("vibeNotes")} />
        <TextInput label="Inspiration line" hint="e.g. INSPIRED BY MOUNT MANASLU (8,163M)" value={p.heritageNote} onChange={set("heritageNote")} />
        <Field label="On the website">
          <select
            className={inputClass}
            value={p.isVisible ? "shown" : "hidden"}
            onChange={(e) => set("isVisible")(e.target.value === "shown")}
          >
            <option value="shown">Shown</option>
            <option value="hidden">Hidden</option>
          </select>
        </Field>
      </Card>

      <Card className="grid gap-4">
        <h3 className="font-heading text-lg text-white">Story</h3>
        <TextArea label="Description — first paragraph" value={p.desc1} onChange={set("desc1")} />
        <TextArea label="Description — second paragraph" value={p.desc2} onChange={set("desc2")} />
        <TextInput label="Closing line" hint="Shown in italics" value={p.desc3} onChange={set("desc3")} />
        <TextArea label="About the bottle" value={p.bottleNote} onChange={set("bottleNote")} />
        <TextArea label="Packaging & returns" value={p.packagingNote} onChange={set("packagingNote")} />
      </Card>

      <Card className="grid gap-4 sm:grid-cols-3">
        <h3 className="font-heading text-lg text-white sm:col-span-3">Scent notes</h3>
        <TextInput label="Top notes" value={p.topNotes} onChange={set("topNotes")} />
        <TextInput label="Heart notes" value={p.heartNotes} onChange={set("heartNotes")} />
        <TextInput label="Base notes" value={p.baseNotes} onChange={set("baseNotes")} />
      </Card>

      <Card className="grid gap-5 sm:grid-cols-2">
        <h3 className="font-heading text-lg text-white sm:col-span-2">Photos</h3>
        <p className="-mt-3 text-xs text-box-light/60 sm:col-span-2">
          JPG, PNG or WebP up to 5 MB. Any photo left empty uses the main photo.
        </p>
        <ImageField label="Main photo *" hint="Product card and gallery" value={p.mainImg} onChange={set("mainImg")} {...imageProps} />
        <ImageField label="Story photo" hint="Next to the description" value={p.detailImg1} onChange={set("detailImg1")} {...imageProps} />
        <ImageField label="Packaging photo" hint="Next to the bottle text" value={p.detailImg2} onChange={set("detailImg2")} {...imageProps} />
        <ImageField label="Gallery — small top" value={p.thumbTop} onChange={set("thumbTop")} {...imageProps} />
        <ImageField label="Gallery — small bottom" value={p.thumbBottom} onChange={set("thumbBottom")} {...imageProps} />
      </Card>

      {error && <Notice kind="error">{error}</Notice>}

      <div className="flex gap-3">
        <Button type="submit" disabled={busy} className="py-3">
          {busy ? "Saving…" : isNew ? "Add perfume" : "Save changes"}
        </Button>
        <Button variant="secondary" onClick={onDone} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default ProductForm;
