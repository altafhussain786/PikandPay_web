"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductImage } from "@/components/product-card";
import { ProductRow } from "@/components/product-row";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton, Stepper, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { fmt, pct } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { branch, cart, nm, t, ui } = useShop();
  const [p, setP] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [qty, setQty] = useState<number | null>(null);

  useEffect(() => {
    if (!branch) return;
    let off = false;
    api.get<Product>(`/shop/products/${id}?storeId=${branch.id}`).then((r) => { if (!off) { setP(r); setError(null); } }).catch((e: Error) => !off && setError(e.message));
    return () => { off = true; };
  }, [id, branch]);

  if (error) return <div className="mx-auto max-w-[700px] px-6 py-24 text-center"><Icon name="search_off" size={56} className="text-faint" /><h1 className="mt-3 text-[26px] font-extrabold">We could not find that product</h1><p className="mt-1 text-muted">{error}</p><Link href="/"><Btn className="mt-6" variant="green">Back to the shop</Btn></Link></div>;
  if (!p) return <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2"><Skeleton className="aspect-square" /><div className="flex flex-col gap-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-24" /></div></div>;

  const v = p.variants.find((x) => x.id === pick) ?? p.variants.find((x) => x.inStock) ?? p.variants[0];
  const step = v.sellType === "weight" ? (v.weightStep ?? 0.25) : 1;
  const start = Math.max(v.minQty || step, step);
  const inCart = cart.qtyOf(v.id);
  const amount = qty ?? start;
  const off = v.oldPrice ? pct(v.price, v.oldPrice) : 0;
  const max = Math.min(v.available, v.maxQty ?? Infinity);

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-12 px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-semibold text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-pink">Home</Link>
        {p.categoryPath.map((c) => <span key={c} className="flex items-center gap-1.5"><Icon name="chevron_right" size={16} />{c}</span>)}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative overflow-hidden rounded-[32px] border border-line bg-white">
          <ProductImage p={p} className="w-full" />
          {off > 0 ? <span className="absolute left-5 top-5 rounded-full bg-pink px-3.5 py-1.5 text-[13px] font-extrabold text-white shadow">-{off}%</span> : null}
        </div>

        <div className="flex flex-col gap-5">
          <div>
            {p.brand ? <div className="text-[13px] font-extrabold uppercase tracking-wider text-pink">{p.brand}</div> : null}
            <h1 className="mt-1 text-[36px] font-extrabold leading-[1.1] tracking-tight">{nm(p.name)}</h1>
          </div>
          <div className="flex items-end gap-3">
            <span className={cx("text-[34px] font-extrabold leading-none", v.onSale && "text-pink")}>{fmt(v.price)}</span>
            {v.oldPrice ? <span className="pb-1 text-[16px] text-faint line-through">{fmt(v.oldPrice)}</span> : null}
            <span className="pb-1 text-[13.5px] font-semibold text-muted">{v.sellType === "weight" ? `per ${v.unit}` : v.name ? `· ${nm(v.name)}` : ""}</span>
          </div>

          {p.variants.length > 1 ? (
            <div>
              <div className="mb-2 text-[13px] font-extrabold text-muted">Choose a size</div>
              <div className="flex flex-wrap gap-2.5">
                {p.variants.map((x) => (
                  <button key={x.id} onClick={() => { setPick(x.id); setQty(null); }} className={cx("flex min-w-[96px] flex-col items-start rounded-2xl border-2 px-4 py-2.5 text-left transition-colors", x.id === v.id ? "border-pink bg-pink-soft/50" : "border-line-2 bg-white hover:border-pink", !x.inStock && "opacity-50")}>
                    <span className="text-[14px] font-extrabold">{x.name ? nm(x.name) : x.unit}</span>
                    <span className="text-[12.5px] font-semibold text-muted">{x.inStock ? fmt(x.price) : t("outOfStock")}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-line">
            {v.inStock ? (
              <>
                <Stepper label="Quantity" value={amount} step={step} min={start} max={max} onChange={(n) => setQty(Math.max(n, start))} />
                <Btn size="lg" variant="green" icon="add_shopping_cart" className="flex-1" onClick={() => { cart.add(v, inCart ? step : amount); ui.setCartOpen(true); }}>{inCart ? `Add more · in cart: ${inCart}` : `${t("add")} · ${fmt(Math.round(v.price * amount))}`}</Btn>
              </>
            ) : <div className="flex items-center gap-2 text-[15px] font-extrabold text-red"><Icon name="inventory_2" fill />{t("outOfStock")} at {branch ? nm(branch.name) : "this store"}</div>}
          </div>
          {v.inStock && v.available <= 10 ? <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#b07a00]"><Icon name="warning" size={18} fill />Only {v.available} left</div> : null}

          {p.description?.en ? <div><div className="mb-1.5 text-[13px] font-extrabold text-muted">About this product</div><p className="text-[15px] leading-relaxed text-ink-2">{nm(p.description)}</p></div> : null}
          <div className="grid grid-cols-2 gap-3 text-[13px]">
            {[["bolt", "Delivered in 30–45 min"], ["payments", "Pay cash on delivery"], ["eco", "Freshness checked"], ["swap_horiz", "Substitution choices"]].map(([ic, l]) => <span key={l} className="flex items-center gap-2 font-semibold text-ink-2"><Icon name={ic} size={20} className="text-green" fill />{l}</span>)}
          </div>
        </div>
      </div>

      <ProductRow title="You may also like" query={`categoryId=${p.categoryId}&limit=6`} href={`/c/${p.categoryId}`} />
    </div>
  );
}
