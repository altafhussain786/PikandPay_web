"use client";

import { useShop } from "./providers";
import { StatusPill } from "./location-modal";
import { openState } from "@/lib/format";
import { Icon, Logo } from "./ui";

/** First visit: pick the branch before anything else. Shows every branch with Open / Closed. */
export function BranchGate() {
  const { branches, branchChosen, branchesLoaded, setBranch, nm, ui } = useShop();
  if (!branchesLoaded || branchChosen || !branches.length) return null;
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-page p-4" role="dialog" aria-modal="true" aria-label="Choose your branch">
      <div style={{ animation: "pp-pop 0.25s ease both" }} className="w-full max-w-[560px]">
        <div className="mb-6 flex justify-center"><Logo h={64} /></div>
        <h1 className="text-center text-[28px] font-extrabold leading-tight">Choose your Pik&amp;Pay branch</h1>
        <p className="mx-auto mt-2 max-w-[420px] text-center text-[14px] text-muted">Prices, stock and delivery come from the branch you pick. You can change it any time.</p>
        <div className="mt-6 flex flex-col gap-3">
          {branches.map((b) => {
            const st = openState(b.openingHours);
            return (
              <button key={b.id} onClick={() => { setBranch(b.id); ui.setLocOpen(false); }} className="flex items-center gap-4 rounded-2xl border-2 border-line-2 bg-white p-4 text-left transition-colors hover:border-pink">
                <span className="flex size-12 flex-none items-center justify-center rounded-xl bg-pink-soft text-pink"><Icon name="storefront" fill /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-extrabold">{nm(b.name)}</span>
                  <span className="mt-0.5 block text-[12.5px] text-muted">{b.address ?? "Dar es Salaam"}{b.radiusKm ? ` · delivers up to ${b.radiusKm} km` : ""}</span>
                  <span className="mt-1.5 block"><StatusPill s={st} /></span>
                </span>
                <Icon name="chevron_right" className="text-muted" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
