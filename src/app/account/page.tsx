"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Panel, SignInNeeded, inputCls } from "@/components/account-bits";
import { AddressForm } from "@/components/address-form";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import type { Address } from "@/lib/types";

export default function AccountPage() {
  const { session, ready, login, logout, toast } = useShop();
  const [name, setName] = useState<string | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [adding, setAdding] = useState(false);

  const loadAddresses = useCallback(() => api.mine.get<Address[]>("/me/addresses").then(setAddresses).catch((e: Error) => toast(e.message)), [toast]);
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    void loadAddresses();
    api.mine.get<{ balance: number }>("/me/loyalty").then((l) => setPoints(l.balance)).catch(() => {});
  }, [userId, loadAddresses]);

  if (!ready) return null;
  if (!session) return <SignInNeeded what="see your account" />;

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    const v = (name ?? "").trim();
    if (!v || !session) return;
    try { await api.mine.patch("/me", { name: v }); login({ ...session, user: { ...session.user, name: v } }); toast("Saved"); }
    catch (er) { toast(er instanceof Error ? er.message : "Could not save"); }
  }
  async function remove(id: string) {
    try { await api.mine.del(`/me/addresses/${id}`); await loadAddresses(); } catch (er) { toast(er instanceof Error ? er.message : "Could not delete"); }
  }

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-5 px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-extrabold">My account</h1>
      <Panel title="Your details" icon="person">
        <form onSubmit={saveName} className="flex flex-col gap-3 sm:flex-row">
          <input aria-label="Your name" placeholder="Your name" value={name ?? session.user.name ?? ""} onChange={(e) => setName(e.target.value)} className={inputCls} />
          <Btn type="submit" variant="green">Save</Btn>
        </form>
        <p className="mt-2 text-[13px] text-muted">{session.user.phone}{points !== null ? ` · ${points} loyalty points` : ""}</p>
      </Panel>
      <Panel title="Addresses" icon="location_on">
        {!addresses ? <Skeleton className="h-20" /> : (
          <div className="flex flex-col gap-2.5">
            {addresses.map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-2xl border border-line p-4">
                <span className="min-w-0 flex-1"><span className="block text-[14.5px] font-extrabold">{a.label ?? "Address"} · {a.landmark}</span><span className="block text-[12.5px] text-muted">{[a.text, a.contactPhone].filter(Boolean).join(" · ")}</span></span>
                <button aria-label={`Delete ${a.landmark}`} onClick={() => remove(a.id)} className="flex size-9 items-center justify-center rounded-full text-faint hover:bg-red-100 hover:text-red-700"><Icon name="delete" size={19} /></button>
              </div>
            ))}
            {adding ? <AddressForm onCancel={() => setAdding(false)} onSaved={() => { setAdding(false); void loadAddresses(); }} /> : <Btn variant="ghost" icon="add" onClick={() => setAdding(true)}>New address</Btn>}
          </div>
        )}
      </Panel>
      <div className="flex flex-wrap gap-2">
        <Link href="/orders"><Btn variant="ghost" icon="receipt_long">My orders</Btn></Link>
        <Btn variant="ghost" icon="logout" onClick={logout}>Sign out</Btn>
      </div>
    </div>
  );
}
