"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { STATUS_TEXT, SignInNeeded, StatusBadge } from "@/components/account-bits";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { day, fmt, num, when } from "@/lib/format";
import type { Name } from "@/lib/types";

interface Order {
  id: string; number: string; status: string; slotDate: string; slotLabel: string; createdAt: string; storeId: string;
  subtotal: number; couponCode: string | null; couponDiscount: number; deliveryFee: number; pointsDiscount: number; roundingAdjustment: number; total: number;
  address: { label: string | null; landmark: string; text: string | null; contactPhone: string };
  items: { id: string; variantId: string; name: { product: Name | null; variant: Name | null }; unitPrice: number; qtyOrdered: number; lineTotal: number; image: string | null }[];
  events: { to: string; at: string }[];
}
const STEPS = [
  { key: "placed", label: "Placed", icon: "receipt_long" },
  { key: "confirmed", label: "Confirmed", icon: "task_alt" },
  { key: "picking", label: "Packing", icon: "inventory_2" },
  { key: "out_for_delivery", label: "On the way", icon: "local_shipping" },
  { key: "delivered", label: "Delivered", icon: "home" },
];
const REACHED: Record<string, number> = { placed: 0, confirmed: 1, picking: 2, picked: 2, ready_for_dispatch: 2, assigned: 2, out_for_delivery: 3, delivered: 4, failed_delivery: 3 };
const HEADLINE: Record<string, string> = {
  placed: "We have your order", confirmed: "Your order is confirmed", picking: "We are packing your order", picked: "Your order is packed",
  ready_for_dispatch: "Your order is ready to leave", assigned: "A driver has your order", out_for_delivery: "Your order is on the way",
  delivered: "Your order was delivered", cancelled: "This order was cancelled", failed_delivery: "We could not deliver your order", returned: "This order was returned",
};
const card = "rounded-2xl border border-line bg-white";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { session, ready, nm, cart, branch, branches, setBranch, ui, toast } = useShop();
  const [o, setO] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [fresh, setFresh] = useState(false);
  useEffect(() => { const h = setTimeout(() => setFresh(window.location.search.includes("new=1")), 0); return () => clearTimeout(h); }, []);

  const load = useCallback(() => api.mine.get<Order>(`/orders/${id}`).then((r) => { setO(r); setError(null); }).catch((e: Error) => setError(e.message)), [id]);
  // the status moves on while the customer is watching
  useEffect(() => {
    if (!session) return;
    void load();
    const h = setInterval(load, 20_000);
    return () => clearInterval(h);
  }, [session, load]);

  async function cancel() {
    try { await api.mine.post(`/orders/${id}/cancel`, {}); toast("Order cancelled"); await load(); } catch (e) { toast(e instanceof Error ? e.message : "Could not cancel"); }
    setAsking(false);
  }
  function reorder() {
    if (!o) return;
    if (branch?.id !== o.storeId) { cart.clear(); setBranch(o.storeId); }
    cart.addMany(o.items.map((i) => ({ variantId: i.variantId, qty: i.qtyOrdered })));
    ui.setCartOpen(true);
  }

  if (!ready) return null;
  if (!session) return <SignInNeeded what="see this order" />;
  if (error && !o) return <div className="px-6 py-24 text-center"><h1 className="text-[24px] font-extrabold">We could not open this order</h1><p className="mt-1 text-muted">{error}</p><Link href="/orders"><Btn className="mt-5" variant="green">My orders</Btn></Link></div>;
  if (!o) return <div className="mx-auto max-w-[1080px] px-6 py-10"><Skeleton className="h-64" /></div>;

  const at = REACHED[o.status];
  const open = !["delivered", "cancelled", "returned"].includes(o.status);
  const time = o.slotLabel.match(/(\d\d:\d\d)-(\d\d:\d\d)/);
  const from = branches.find((b) => b.id === o.storeId);
  const bad = ["cancelled", "failed_delivery", "returned"].includes(o.status);
  const name = session.user.name?.split(" ")[0];

  return (
    <div className="mx-auto max-w-[1080px] px-4 py-7 sm:px-6">
      <Link href="/orders" className="inline-flex items-center gap-1 text-[13.5px] font-bold text-muted hover:text-ink"><Icon name="arrow_back" size={18} />My orders</Link>

      <section className={cx(card, "mt-3 overflow-hidden")}>
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="min-w-0">
            <h1 className="text-[24px] font-extrabold leading-tight sm:text-[28px]">{fresh && open ? `Thank you${name ? `, ${name}` : ""}! ${HEADLINE[o.status]}.` : HEADLINE[o.status] ?? STATUS_TEXT[o.status]}</h1>
            <p className="mt-1.5 text-[13.5px] text-muted">Order <b className="text-ink">{o.number}</b> · placed {when(o.createdAt)}</p>
          </div>
          {open && !bad ? (
            <div className="flex-none rounded-xl bg-green-soft px-5 py-3.5">
              <div className="text-[12px] font-bold uppercase tracking-wide text-green-deep">Arriving</div>
              <div className="text-[22px] font-extrabold leading-tight tabular-nums">{time ? `${time[1]} – ${time[2]}` : o.slotLabel}</div>
              <div className="text-[13px] font-semibold text-muted">{day(`${o.slotDate}T12:00:00`)}</div>
            </div>
          ) : <StatusBadge status={o.status} />}
        </div>

        {at !== undefined && !bad ? (
          <ol className="flex border-t border-line px-2 py-5 sm:px-5">
            {STEPS.map((s, i) => {
              const done = i <= at;
              const ev = o.events.find((e) => e.to === s.key);
              return (
                <li key={s.key} aria-current={i === at ? "step" : undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
                  {i > 0 ? <span className={cx("absolute right-1/2 top-5 h-[3px] w-full -translate-y-1/2", done ? "bg-green" : "bg-line")} /> : null}
                  <span className={cx("relative z-10 flex size-10 items-center justify-center rounded-full border-2", done ? "border-green bg-green text-white" : "border-line bg-white text-faint", i === at && open && "ring-4 ring-green-soft")}><Icon name={s.icon} size={20} /></span>
                  <span className={cx("text-[11.5px] leading-tight sm:text-[13px]", done ? "font-extrabold" : "font-semibold text-muted")}>{s.label}</span>
                  <span className="min-h-[14px] text-[11px] text-muted">{ev ? when(ev.at).split(/, | at /).pop() : ""}</span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </section>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <section className={card}>
          <h2 className="border-b border-line px-5 py-4 text-[16px] font-extrabold">{o.items.length} item{o.items.length === 1 ? "" : "s"}</h2>
          <ul className="divide-y divide-line px-5">
            {o.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-3.5">
                <span className="flex size-16 flex-none items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {i.image ? <img src={i.image} alt="" className="size-full object-contain p-1" /> : <Icon name="shopping_basket" className="text-faint" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-bold">{nm(i.name.product ?? undefined)}</span>
                  <span className="block text-[12.5px] text-muted">{i.name.variant ? `${nm(i.name.variant)} · ` : ""}{num(i.qtyOrdered)} × {fmt(i.unitPrice)}</span>
                </span>
                <span className="flex-none text-[14.5px] font-extrabold tabular-nums">{fmt(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-5 py-4">
            <Btn variant="ghost" icon="replay" onClick={reorder}>Order these again</Btn>
          </div>
        </section>

        <aside className="flex flex-col gap-5">
          <section className={cx(card, "p-5")}>
            <h2 className="mb-3 text-[16px] font-extrabold">Payment</h2>
            <dl className="flex flex-col gap-1.5 text-[14px] text-muted">
              <Line l="Subtotal" v={fmt(o.subtotal)} />
              {o.couponDiscount ? <Line l={`Coupon ${o.couponCode}`} v={`− ${fmt(o.couponDiscount)}`} /> : null}
              {o.pointsDiscount ? <Line l="Points" v={`− ${fmt(o.pointsDiscount)}`} /> : null}
              <Line l="Delivery" v={o.deliveryFee ? fmt(o.deliveryFee) : "Free"} />
              {o.roundingAdjustment ? <Line l="Rounding" v={fmt(o.roundingAdjustment)} /> : null}
            </dl>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[20px] font-extrabold"><span>Total</span><span className="tabular-nums">{fmt(o.total)}</span></div>
            {open ? <p className="mt-3 flex items-center gap-2 rounded-xl bg-page px-3.5 py-2.5 text-[13px] font-semibold"><Icon name="payments" size={19} fill className="text-green" />Pay the driver in cash on delivery</p> : null}
          </section>

          <section className={cx(card, "p-5 text-[14px]")}>
            <h2 className="mb-3 text-[16px] font-extrabold">Delivery details</h2>
            <div className="flex gap-3"><Icon name="location_on" size={20} fill className="flex-none text-green" /><div className="min-w-0"><b>{o.address.label ?? "Address"} · {o.address.landmark}</b><div className="text-[13px] text-muted">{o.address.text}</div></div></div>
            <div className="mt-3 flex gap-3"><Icon name="call" size={20} fill className="flex-none text-green" /><span>{o.address.contactPhone}</span></div>
            {from ? <div className="mt-3 flex gap-3"><Icon name="storefront" size={20} fill className="flex-none text-green" /><span>From {nm(from.name)}</span></div> : null}
          </section>

          {["placed", "confirmed"].includes(o.status) ? (asking
            ? <div className={cx(card, "p-4")}><p className="mb-3 text-[14px] font-bold">Cancel this order?</p><div className="flex gap-2"><Btn variant="dark" onClick={cancel}>Yes, cancel it</Btn><Btn variant="ghost" onClick={() => setAsking(false)}>Keep it</Btn></div></div>
            : <button onClick={() => setAsking(true)} className="self-center text-[13.5px] font-bold text-muted underline underline-offset-4 hover:text-red">Cancel order</button>) : null}
        </aside>
      </div>
    </div>
  );
}

function Line({ l, v }: { l: string; v: string }) {
  return <div className="flex justify-between gap-3"><dt>{l}</dt><dd className="tabular-nums">{v}</dd></div>;
}
