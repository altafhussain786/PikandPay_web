"use client";

import { useShop } from "./providers";
import { Btn, Icon } from "./ui";

export const inputCls = "h-12 w-full rounded-xl border-[1.5px] border-line-2 bg-white px-4 text-[14.5px] outline-none focus:border-pink";

export function Panel({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2.5 text-[17px] font-extrabold"><Icon name={icon} fill className="text-green" />{title}</h2>
      {children}
    </section>
  );
}

export function SignInNeeded({ what }: { what: string }) {
  const { ui } = useShop();
  return (
    <div className="mx-auto max-w-[520px] px-6 py-24 text-center">
      <Icon name="lock" size={52} className="text-faint" />
      <h1 className="mt-3 text-[26px] font-extrabold">Sign in to {what}</h1>
      <p className="mt-1 text-muted">We only need your phone number.</p>
      <Btn variant="green" size="lg" className="mt-6" onClick={() => ui.setAuthOpen(true)}>Sign in</Btn>
    </div>
  );
}

export const STATUS_TEXT: Record<string, string> = {
  placed: "Order placed", confirmed: "Confirmed", picking: "Being packed", picked: "Packed", ready_for_dispatch: "Ready to leave",
  assigned: "Driver assigned", out_for_delivery: "On the way", delivered: "Delivered", cancelled: "Cancelled", failed_delivery: "Delivery failed", returned: "Returned",
};

export function StatusBadge({ status }: { status: string }) {
  const bad = ["cancelled", "failed_delivery", "returned"].includes(status);
  return <span className={`rounded-full px-3 py-1 text-[12.5px] font-extrabold ${bad ? "bg-red-100 text-red-700" : status === "delivered" ? "bg-green-soft text-green-deep" : "bg-pink-soft text-pink-deep"}`}>{STATUS_TEXT[status] ?? status}</span>;
}
