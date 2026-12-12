"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Branch } from "@/lib/types";
import { useShop } from "./providers";
import { openState } from "@/lib/format";
import { Btn, Icon, Modal, cx } from "./ui";

export function LocationModal() {
  const { ui, branches, branch, setBranch, toast, nm } = useShop();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  function locate() {
    if (!navigator.geolocation) return setNote("Your browser cannot share its location.");
    setBusy(true);
    setNote(null);
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const r = await api.get<(Branch & { distanceKm: number })[]>(`/shop/resolve-store?lat=${p.coords.latitude}&lng=${p.coords.longitude}`);
          if (r[0]) { setBranch(r[0].id); toast(`Delivering from ${nm(r[0].name)} (${r[0].distanceKm.toFixed(1)} km away)`); ui.setLocOpen(false); }
          else setNote("Sorry, we do not deliver to your location yet.");
        } catch { setNote("We could not check your location. Please pick a store below."); }
        setBusy(false);
      },
      () => { setBusy(false); setNote("Location was not allowed. Please pick a store below."); },
      { timeout: 8000 },
    );
  }

  return (
    <Modal open={ui.locOpen} onClose={() => ui.setLocOpen(false)} title="Deliver to">
      <div className="flex flex-col gap-5">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-pink-soft text-pink"><Icon name="location_on" size={30} fill /></div>
        <div><h2 className="text-[24px] font-extrabold leading-tight">Where should we deliver?</h2><p className="mt-1.5 text-[14px] text-muted">Prices and stock come from the store nearest to you.</p></div>
        <Btn variant="soft" size="lg" icon="my_location" onClick={locate} disabled={busy}>{busy ? "Finding you…" : "Use my current location"}</Btn>
        {note ? <div className="rounded-xl bg-amber-soft px-3.5 py-2.5 text-[13px] font-semibold text-[#8a5a00]">{note}</div> : null}
        <div className="flex flex-col gap-2.5">
          {branches.map((b) => {
            const on = b.id === branch?.id;
            const st = openState(b.openingHours);
            return (
              <button key={b.id} onClick={() => { setBranch(b.id); ui.setLocOpen(false); toast(`Now shopping at ${nm(b.name)}`); }} className={cx("flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-colors", on ? "border-pink bg-pink-soft/50" : "border-line-2 hover:border-pink")}>
                <span className={cx("flex size-11 items-center justify-center rounded-xl", on ? "bg-pink text-white" : "bg-page text-muted")}><Icon name="storefront" fill /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-extrabold">{nm(b.name)}</span><span className="block text-[12.5px] text-muted"><StatusPill s={st} /> {b.address ?? "Dar es Salaam"}{b.radiusKm ? ` · delivers up to ${b.radiusKm} km` : ""}</span></span>
                {on ? <Icon name="check_circle" fill className="text-pink" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

export function StatusPill({ s }: { s: { open: boolean | null; text: string } }) {
  const tone = s.open === null ? "bg-page text-muted" : s.open ? "bg-green-soft text-green-deep" : "bg-red-100 text-red-700";
  return <span className={cx("mr-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-bold", tone)}><span className={cx("size-1.5 rounded-full", s.open === null ? "bg-muted" : s.open ? "bg-green" : "bg-red-500")} />{s.open === null ? "Open" : s.text}</span>;
}
