"use client";

import Link from "next/link";
import { fmt } from "@/lib/format";
import { useShop } from "./providers";
import { Btn, Icon, Stepper } from "./ui";

export const FREE_DELIVERY_ABOVE = 50_000;

export function CartDrawer() {
  const { ui, cart, t, nm, session } = useShop();
  if (!ui.cartOpen) return null;
  const left = Math.max(0, FREE_DELIVERY_ABOVE - cart.subtotal);
  const pct = Math.min(100, (cart.subtotal / FREE_DELIVERY_ABOVE) * 100);
  const close = () => ui.setCartOpen(false);
  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={t("yourCart")}>
      <button aria-label="Close cart" onClick={close} className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" style={{ animation: "pp-fade 0.2s ease both" }} />
      <aside style={{ animation: "pp-slide 0.3s cubic-bezier(.2,.8,.2,1) both" }} className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-white shadow-[-30px_0_80px_rgba(0,0,0,0.25)]">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div className="flex items-center gap-2.5"><Icon name="shopping_basket" fill className="text-green" /><span className="text-[19px] font-extrabold">{t("yourCart")}</span>{cart.count ? <span className="rounded-full bg-page px-2.5 py-0.5 text-[12.5px] font-bold text-muted">{cart.count}</span> : null}</div>
          <button aria-label="Close" onClick={close} className="flex size-10 items-center justify-center rounded-full text-muted hover:bg-page"><Icon name="close" /></button>
        </div>

        {cart.count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="flex size-24 items-center justify-center rounded-full bg-page"><Icon name="shopping_basket" size={46} className="text-faint" /></span>
            <div className="text-[19px] font-extrabold">{t("emptyCart")}</div>
            <p className="text-[14px] text-muted">{t("emptyCartHint")}</p>
            <Btn variant="green" onClick={close}>{t("continueShopping")}</Btn>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-page px-6 py-3.5">
              <div className="mb-2 flex items-center gap-2 text-[13px] font-bold">
                <Icon name="local_shipping" size={18} className={left ? "text-pink" : "text-green"} fill />
                {left ? <span>Add <b className="text-pink">{fmt(left)}</b> more for free delivery</span> : <span className="text-green-deep">You get free delivery 🎉</span>}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-gradient-to-r from-pink to-green transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              {cart.lines.map((l) => {
                const step = l.sellType === "weight" ? 0.25 : 1;
                return (
                  <div key={l.variantId} className="flex gap-3 border-b border-line py-4">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="truncate text-[14.5px] font-extrabold">{nm(l.name.product ?? undefined)}</div>
                      <div className="text-[12.5px] text-muted">{l.name.variant ? nm(l.name.variant) : l.unit} · {fmt(l.unitPrice)}{l.onSale ? <span className="ml-1.5 font-bold text-pink">Deal</span> : null}</div>
                      {l.issues.map((i) => <div key={i.code} className="flex items-center gap-1 text-[12px] font-bold text-red"><Icon name="error" size={15} fill />{i.message}</div>)}
                      <div className="mt-1.5 flex items-center justify-between">
                        <Stepper size="sm" label={nm(l.name.product ?? undefined)} value={l.qty} step={step} max={l.available || undefined} onChange={(n) => cart.setQty(l.variantId, n)} />
                        <span className="text-[15px] font-extrabold">{fmt(l.lineTotal)}</span>
                      </div>
                    </div>
                    <button aria-label="Remove" onClick={() => cart.remove(l.variantId)} className="flex size-8 flex-none items-center justify-center rounded-full text-faint hover:bg-red-soft hover:text-red"><Icon name="delete" size={19} /></button>
                  </div>
                );
              })}
              {cart.loading && cart.lines.length < cart.count ? <div className="py-6 text-center text-[13px] text-muted">Checking today&apos;s prices…</div> : null}
            </div>
            <div className="flex flex-col gap-3 border-t border-line bg-white px-6 py-5">
              <div className="flex items-center justify-between text-[15px]"><span className="font-semibold text-muted">{t("subtotal")}</span><span className="text-[20px] font-extrabold">{fmt(cart.subtotal)}</span></div>
              <div className="text-[12.5px] text-muted">{t("delivery")} and any coupon are shown at checkout. {t("payCash")}.</div>
              <Link href="/checkout" onClick={() => { close(); if (!session) ui.setAuthOpen(true); }}><Btn size="lg" variant="green" className="w-full" icon="lock">{t("checkout")} · {fmt(cart.subtotal)}</Btn></Link>
              <button onClick={close} className="text-[13.5px] font-bold text-muted hover:text-ink">{t("continueShopping")}</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
