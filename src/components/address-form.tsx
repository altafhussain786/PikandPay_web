"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Address } from "@/lib/types";
import { inputCls } from "./account-bits";
import { useShop } from "./providers";
import { Btn, Icon, cx } from "./ui";

/** Areas used when the customer cannot share a GPS position. The point is approximate, the landmark tells the driver the rest. */
const AREAS: [string, number, number][] = [
  ["Kariakoo", -6.8187, 39.2745], ["Upanga", -6.8062, 39.2779], ["City Centre", -6.8161, 39.2894], ["Ilala", -6.8269, 39.2607],
  ["Kinondoni", -6.7855, 39.2663], ["Magomeni", -6.8029, 39.2536], ["Sinza", -6.7779, 39.2244], ["Mikocheni", -6.7727, 39.2467],
  ["Msasani", -6.7522, 39.2712], ["Masaki", -6.7425, 39.2793], ["Mwenge", -6.7689, 39.2302], ["Temeke", -6.8556, 39.2627],
];

export function AddressForm({ onSaved, onCancel }: { onSaved: (a: Address) => void; onCancel?: () => void }) {
  const { session } = useShop();
  const [label, setLabel] = useState("Home");
  const [landmark, setLandmark] = useState("");
  const [text, setText] = useState("");
  const [phone, setPhone] = useState(session?.user.phone ?? "");
  const [area, setArea] = useState("");
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function locate() {
    if (!navigator.geolocation) return setError("Your browser cannot share its location. Choose your area instead.");
    setLocating(true); setError(null);
    navigator.geolocation.getCurrentPosition(
      (p) => { setGps({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocating(false); },
      () => { setLocating(false); setError("Location was not allowed. Choose your area instead."); },
      { timeout: 8000 },
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const a = AREAS.find((x) => x[0] === area);
    const point = gps ?? (a ? { lat: a[1], lng: a[2] } : null);
    if (!point) return setError("Share your location or choose your area.");
    setBusy(true); setError(null);
    try {
      onSaved(await api.mine.post<Address>("/me/addresses", { label, ...point, text: [text.trim(), area].filter(Boolean).join(", ") || undefined, landmark: landmark.trim(), contactPhone: phone }));
    } catch (er) { setError(er instanceof Error ? er.message : "Could not save the address"); }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <div className="flex gap-2">{["Home", "Work", "Other"].map((l) => <button type="button" key={l} onClick={() => setLabel(l)} className={cx("rounded-full border-[1.5px] px-4 py-1.5 text-[13px] font-bold", label === l ? "border-pink bg-pink-soft text-pink-deep" : "border-line-2")}>{l}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Btn variant="soft" icon={gps ? "check_circle" : "my_location"} onClick={locate} disabled={locating}>{gps ? "Location added" : locating ? "Finding you…" : "Use my location"}</Btn>
        <select aria-label="Area" value={area} onChange={(e) => setArea(e.target.value)} className={inputCls + " !h-11"}>
          <option value="">{gps ? "Area (optional)" : "Or choose your area"}</option>
          {AREAS.map(([n]) => <option key={n}>{n}</option>)}
        </select>
      </div>
      <input required minLength={3} maxLength={255} value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Landmark, e.g. blue gate next to the pharmacy *" aria-label="Landmark" className={inputCls} />
      <input maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Street, building, floor (optional)" aria-label="Street and building" className={inputCls} />
      <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone for the driver *" aria-label="Phone for the driver" inputMode="tel" className={inputCls} />
      {error ? <div className="flex items-center gap-1.5 text-[13px] font-bold text-red"><Icon name="error" size={16} fill />{error}</div> : null}
      <div className="flex gap-2">
        <Btn type="submit" variant="green" disabled={busy}>{busy ? "Saving…" : "Save address"}</Btn>
        {onCancel ? <Btn variant="ghost" onClick={onCancel}>Cancel</Btn> : null}
      </div>
    </form>
  );
}
