"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Panel, SignInNeeded, inputCls } from "@/components/account-bits";
import { AddressForm } from "@/components/address-form";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { day, fmt, num } from "@/lib/format";
import type { Address, Quote } from "@/lib/types";

interface SlotChoice { slotId: string; date: string; name: string | null; startTime: string; endTime: string; open: boolean; capacityLeft: number }
const PREFS = [["call", "Call me first"], ["allow", "Pick a similar item"], ["remove", "Remove the item"]] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { session, ready, cart, branch, nm, toast } = useShop();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [addressId, setAddressId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [slots, setSlots] = useState<SlotChoice[] | null>(null);
  const [slot, setSlot] = useState<SlotChoice | null>(null);
  const [synced, setSynced] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [pref, setPref] = useState<(typeof PREFS)[number][0]>("call");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const idem = useRef<string>("");

  const cartKey = cart.items.map((i) => `${i.variantId}:${i.qty}`).join(",");
  const stamp = branch && session ? `${branch.id}|${session.user.id}|${cartKey}` : "";

  // saved addresses and delivery times
  useEffect(() => {
    if (!session) return;
    api.mine.get<Address[]>("/me/addresses").then((a) => { setAddresses(a); setAddressId((cur) => cur ?? a[0]?.id ?? null); setAdding(!a.length); }).catch((e: Error) => setError(e.message));
  }, [session]);
  useEffect(() => {
    if (!session || !branch) return;
    api.mine.get<SlotChoice[]>(`/stores/${branch.id}/slots`).then((s) => { setSlots(s); setSlot(s.find((x) => x.open) ?? null); }).catch((e: Error) => setError(e.message));
  }, [session, branch]);

  // the cart lives on this device: copy it to the account so the shop can price and reserve it
  const syncing = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    if (!stamp || !branch || !cart.items.length) return;
    let off = false;
    const items = cart.items;
    syncing.current = syncing.current.then(async () => {
      if (off) return;
      try {
        await api.mine.del("/cart");
        for (const i of items) await api.mine.put("/cart/items", { storeId: branch.id, variantId: i.variantId, qty: i.qty });
        if (!off) { setSynced(stamp); setError(null); }
      } catch (e) { if (!off) { setSynced(null); setError(e instanceof Error ? e.message : "Could not check your cart"); } }
    });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp]);

  const points = usePoints ? (quote?.pointsBalance ?? 0) : 0;
  const price = useCallback(async () => {
    if (!addressId) return;
    try {
      setQuote(await api.mine.post<Quote>("/checkout/preview", { addressId, couponCode: coupon || undefined, pointsToUse: points || undefined }));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not price your order"); }
  }, [addressId, coupon, points]);
  useEffect(() => {
    if (synced !== stamp || !stamp) return;
    const h = setTimeout(() => void price(), 0);
    return () => clearTimeout(h);
  }, [synced, stamp, price]);

  async function place() {
    if (!addressId || !slot || !quote) return;
    setBusy(true); setError(null);
    // the same key is sent again after a network failure, so one tap can never make two orders
    idem.current ||= crypto.randomUUID();
    try {
      const o = await api.mine.post<{ id: string }>("/orders", {
        addressId, slotId: slot.slotId, slotDate: slot.date, substitutionPref: pref, note: note.trim() || undefined,
        couponCode: quote.coupon?.code, pointsToUse: quote.pointsUsed || undefined,
      }, { "Idempotency-Key": idem.current });
      setDone(true);
      router.push(`/orders/${o.id}?new=1`);
      cart.clear();
      toast("Order placed");
    } catch (e) {
      const status = (e as { status?: number }).status;
      if (status && status < 500) idem.current = "";
      setError(e instanceof Error ? e.message : "Could not place the order");
      setBusy(false);
    }
  }

  if (!ready) return null;
  if (!session) return <SignInNeeded what="check out" />;
  if (done) return <div className="px-6 py-24 text-center text-muted">Opening your order…</div>;
  if (!cart.items.length) return <div className="mx-auto max-w-[520px] px-6 py-24 text-center"><Icon name="shopping_basket" size={52} className="text-faint" /><h1 className="mt-3 text-[26px] font-extrabold">Your cart is empty</h1><Link href="/"><Btn variant="green" className="mt-6">Back to the shop</Btn></Link></div>;

  const fresh = synced === stamp && !!quote;
  const blocker = !addressId ? "Add a delivery address" : !slot ? "Choose a delivery time" : !fresh ? "Checking your order…" : !quote.canPlace ? (quote.issues[0]?.message ?? "Some items need your attention") : null;
  const dates = [...new Set((slots ?? []).map((s) => s.date))];

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-[28px] font-extrabold">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_390px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Delivery address" icon="location_on">
            {!addresses ? <Skeleton className="h-24" /> : (
              <div className="flex flex-col gap-2.5">
                {addresses.map((a) => (
                  <button key={a.id} onClick={() => setAddressId(a.id)} className={cx("flex items-start gap-3 rounded-2xl border-2 p-4 text-left", a.id === addressId ? "border-pink bg-pink-soft/40" : "border-line-2 hover:border-pink")}>
                    <Icon name={a.id === addressId ? "radio_button_checked" : "radio_button_unchecked"} className="text-pink" />
                    <span className="min-w-0"><span className="block text-[14.5px] font-extrabold">{a.label ?? "Address"} · {a.landmark}</span><span className="block text-[12.5px] text-muted">{[a.text, a.contactPhone].filter(Boolean).join(" · ")}</span></span>
                  </button>
                ))}
                {adding ? <AddressForm onCancel={addresses.length ? () => setAdding(false) : undefined} onSaved={(a) => { setAddresses([a, ...addresses]); setAddressId(a.id); setAdding(false); }} />
                  : <Btn variant="ghost" icon="add" onClick={() => setAdding(true)}>New address</Btn>}
              </div>
            )}
          </Panel>

          <Panel title="Delivery time" icon="schedule">
            {!slots ? <Skeleton className="h-20" /> : !slots.some((s) => s.open) ? <p className="text-[14px] text-muted">No delivery times are open right now. Please try again later.</p> : (
              <div className="flex flex-col gap-4">
                {dates.map((d) => (
                  <div key={d}>
                    <div className="mb-2 text-[13px] font-extrabold text-muted">{day(`${d}T12:00:00`)}</div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {slots.filter((s) => s.date === d).map((s) => {
                        const on = slot?.slotId === s.slotId && slot.date === s.date;
                        return <button key={s.slotId} disabled={!s.open} onClick={() => setSlot(s)} className={cx("rounded-xl border-[1.5px] px-2 py-2.5 text-[13.5px] font-bold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-2", on ? "border-pink bg-pink text-white" : "border-line-2 hover:border-pink")}>{s.startTime}–{s.endTime}<span className="block text-[11px] font-semibold opacity-75">{s.open ? (s.name ?? "Available") : s.capacityLeft ? "Closed" : "Full"}</span></button>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="If something is out of stock" icon="swap_horiz">
            <div className="flex flex-wrap gap-2">{PREFS.map(([v, l]) => <button key={v} onClick={() => setPref(v)} className={cx("rounded-full border-[1.5px] px-4 py-2 text-[13.5px] font-bold", pref === v ? "border-pink bg-pink-soft text-pink-deep" : "border-line-2")}>{l}</button>)}</div>
            <textarea value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Note for the store or driver (optional)" aria-label="Order note" className={inputCls + " mt-3 !h-auto py-3"} />
          </Panel>

          <Panel title="Payment" icon="payments">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-green bg-green-soft p-4"><Icon name="payments" fill className="text-green" /><div><div className="text-[14.5px] font-extrabold">Cash on delivery</div><div className="text-[12.5px] text-muted">Pay the driver when your order arrives.</div></div></div>
          </Panel>
        </div>

        <div className="lg:sticky lg:top-4 lg:self-start">
          <Panel title="Your order" icon="receipt_long">
            <div className="flex max-h-[260px] flex-col gap-2 overflow-y-auto">
              {cart.lines.map((l) => <div key={l.variantId} className="flex justify-between gap-3 text-[13.5px]"><span className="min-w-0 truncate"><b>{num(l.qty)}×</b> {nm(l.name.product ?? undefined)}{l.name.variant ? ` ${nm(l.name.variant)}` : ""}</span><span className="flex-none font-bold">{fmt(l.lineTotal)}</span></div>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim().toUpperCase()); }} className="mt-4 flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" className={inputCls + " !h-11 min-w-0 uppercase placeholder:normal-case"} />
              <Btn type="submit" variant="dark">Apply</Btn>
            </form>
            {quote?.couponError ? <div className="mt-1.5 text-[12.5px] font-bold text-red">{quote.couponError}</div> : null}
            {quote && quote.pointsBalance > 0 ? <label className="mt-3 flex items-center gap-2 text-[13.5px] font-semibold"><input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />Use my loyalty points ({quote.pointsBalance})</label> : null}

            <div className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-[14px]">
              <Row l="Subtotal" v={fmt(quote?.subtotal ?? cart.subtotal)} />
              {quote?.coupon ? <Row l={`Coupon ${quote.coupon.code}`} v={`− ${fmt(quote.coupon.discount)}`} good /> : null}
              {quote?.pointsDiscount ? <Row l={`${quote.pointsUsed} points`} v={`− ${fmt(quote.pointsDiscount)}`} good /> : null}
              <Row l="Delivery" v={!quote ? "…" : quote.deliveryFee ? fmt(quote.deliveryFee) : "Free"} />
              {quote?.rounding ? <Row l="Rounding" v={fmt(quote.rounding)} /> : null}
              <div className="mt-2 flex items-center justify-between text-[19px] font-extrabold"><span>Total</span><span>{quote ? fmt(quote.total) : "…"}</span></div>
            </div>

            {error ? <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-red-100 px-3 py-2 text-[13px] font-bold text-red-700"><Icon name="error" size={17} fill />{error}</div> : null}
            {blocker && blocker !== "Checking your order…" ? <div className="mt-3 text-[13px] font-bold text-muted">{blocker}</div> : null}
            <Btn variant="green" size="lg" icon="check_circle" className="mt-4 w-full" disabled={!!blocker || busy} onClick={place}>{busy ? "Placing…" : blocker === "Checking your order…" ? blocker : "Place order"}</Btn>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Row({ l, v, good }: { l: string; v: string; good?: boolean }) {
  return <div className={cx("flex justify-between", good ? "font-bold text-green-deep" : "text-muted")}><span>{l}</span><span>{v}</span></div>;
}
