"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SignInNeeded, StatusBadge } from "@/components/account-bits";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import { fmt, when } from "@/lib/format";
import type { OrderRow } from "@/lib/types";

export default function OrdersPage() {
  const { session, ready } = useShop();
  const [rows, setRows] = useState<OrderRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!session) return;
    api.mine.get<OrderRow[]>("/orders?limit=50").then(setRows).catch((e: Error) => setError(e.message));
  }, [session]);

  if (!ready) return null;
  if (!session) return <SignInNeeded what="see your orders" />;
  return (
    <div className="mx-auto max-w-[820px] px-4 py-8 sm:px-6">
      <h1 className="mb-5 text-[28px] font-extrabold">My orders</h1>
      {error ? <p className="font-bold text-red">{error}</p> : !rows ? <div className="flex flex-col gap-3"><Skeleton className="h-20" /><Skeleton className="h-20" /></div> : !rows.length ? (
        <div className="py-16 text-center"><Icon name="receipt_long" size={52} className="text-faint" /><p className="mt-2 text-muted">You have not ordered yet.</p><Link href="/"><Btn variant="green" className="mt-5">Start shopping</Btn></Link></div>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4 hover:border-pink">
              <div className="min-w-0 flex-1"><div className="text-[15px] font-extrabold">{o.number}</div><div className="text-[12.5px] text-muted">{when(o.createdAt)} · {o.itemCount} item{o.itemCount === 1 ? "" : "s"}</div></div>
              <StatusBadge status={o.status} />
              <div className="w-[120px] text-right text-[15px] font-extrabold">{fmt(o.total)}</div>
              <Icon name="chevron_right" className="text-faint" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
