import { useEffect, useState } from "react";
import { fetchSettings, saveSettings } from "../lib/api.js";
import { formatWhatsapp } from "../lib/contact.js";
import { Button, Card, Notice, TextInput } from "./ui.jsx";

function SettingsAdmin() {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchSettings()
      .then((s) => setSettings(s || {}))
      .catch((err) => setStatus({ kind: "error", text: err.message }));
  }, []);

  if (!settings) {
    return status ? <Notice kind="error">{status.text}</Notice> : null;
  }

  const set = (key) => (value) => setSettings({ ...settings, [key]: value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const cleaned = {
        ...settings,
        whatsappNumber: String(settings.whatsappNumber || "").replace(/\D/g, ""),
      };
      setSettings(await saveSettings(cleaned));
      setStatus({ kind: "success", text: "Saved. The website now shows these details." });
    } catch (err) {
      setStatus({ kind: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <Card className="grid gap-4 sm:grid-cols-2">
        <h2 className="font-heading text-xl text-amber-400 sm:col-span-2">Contact</h2>
        <TextInput
          label="WhatsApp number"
          hint={`With country code, numbers only. Shows as ${
            formatWhatsapp(settings.whatsappNumber) || "+977 98…"
          }`}
          inputMode="numeric"
          value={settings.whatsappNumber}
          onChange={set("whatsappNumber")}
        />
        <TextInput label="Email" type="email" value={settings.email} onChange={set("email")} />
        <TextInput
          label="Location title"
          hint="e.g. Lalitpur, Nepal"
          value={settings.locationTitle}
          onChange={set("locationTitle")}
        />
        <TextInput label="Address" value={settings.address} onChange={set("address")} />
        <TextInput label="Opening hours" value={settings.hours} onChange={set("hours")} />
      </Card>

      <Card className="grid gap-4 sm:grid-cols-2">
        <h2 className="font-heading text-xl text-amber-400 sm:col-span-2">Social links</h2>
        <p className="-mt-2 text-xs text-box-light/60 sm:col-span-2">
          Leave a link empty to hide that icon.
        </p>
        <TextInput label="Instagram" type="url" value={settings.instagramUrl} onChange={set("instagramUrl")} />
        <TextInput label="Facebook" type="url" value={settings.facebookUrl} onChange={set("facebookUrl")} />
        <TextInput label="TikTok" type="url" value={settings.tiktokUrl} onChange={set("tiktokUrl")} />
      </Card>

      {status && <Notice kind={status.kind}>{status.text}</Notice>}
      <Button type="submit" disabled={busy} className="py-3">
        {busy ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

export default SettingsAdmin;
