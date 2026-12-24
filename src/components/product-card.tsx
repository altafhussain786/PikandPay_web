"use client";

import Link from "next/link";
import { fmt, pct } from "@/lib/format";
import type { Product, Variant } from "@/lib/types";
import { useShop } from "./providers";
import { Icon, Stepper, cx, looks } from "./ui";

export function ProductImage({ p, className, ratio = "aspect-square" }: { p: Product; className?: string; ratio?: string }) {
  const { icon, tint } = looks(p.categoryPath.length ? p.categoryPath : [p.name.en]);
  return (
    <div className={cx("relative overflow-hidden", ratio, className)} style={{ background: p.images[0] ? "#fff" : tint }}>
      {p.images[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.images[0].url} alt={p.name.en} loading="lazy" className="size-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.05]" />
      ) : (
        <div className="flex size-full items-center justify-center"><Icon name={icon} size={64} fill className="text-ink/25" /></div>
      )}
    </div>
  );
}

/** The size shown on a card: the first one in stock (or the first). */
export const defaultVariant = (p: Product): Variant => p.variants.find((v) => v.inStock) ?? p.variants[0];

export function ProductCard({ p }: { p: Product }) {
  const { cart, nm, t, ui } = useShop();
  const v = defaultVariant(p);
  const qty = cart.qtyOf(v.id);
  const step = v.sellType === "weight" ? (v.weightStep ?? 0.25) : 1;
  const off = v.oldPrice ? pct(v.price, v.oldPrice) : 0;
  return (
    <div className="group pp-in flex flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-[0_18px_40px_-18px_rgba(16,23,15,0.3)]">
      <Link href={`/p/${p.id}`} className="relative block">
        <ProductImage p={p} />
        {off > 0 ? <span className="absolute left-3 top-3 rounded-full bg-pink px-2.5 py-1 text-[11.5px] font-extrabold text-white shadow">-{off}%</span> : null}
        {!p.anyInStock ? <span className="absolute inset-0 flex items-center justify-center bg-white/65 text-[13px] font-extrabold text-ink-2">{t("outOfStock")}</span> : null}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="text-[11.5px] font-semibold text-muted">{p.brand ?? p.categoryPath[p.categoryPath.length - 1]}</div>
        <Link href={`/p/${p.id}`} className="line-clamp-2 min-h-[2.6em] text-[15px] font-extrabold leading-snug hover:text-pink">{nm(p.name)}</Link>
        <div className="flex items-center gap-1.5 text-[12.5px] text-muted">
          <span className="rounded-md bg-page px-2 py-0.5 font-semibold">{v.name ? nm(v.name) : v.unit}</span>
          {p.variants.length > 1 ? <span>+{p.variants.length - 1} {p.variants.length === 2 ? "size" : "sizes"}</span> : null}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col leading-tight">
            {v.oldPrice ? <span className="text-[12px] text-faint line-through">{fmt(v.oldPrice)}</span> : null}
            <span className={cx("text-[17px] font-extrabold", v.onSale && "text-pink")}>{fmt(v.price)}</span>
          </div>
          {!v.inStock ? null : qty > 0 ? (
            <Stepper size="sm" label={nm(p.name)} value={qty} step={step} max={Math.min(v.available, v.maxQty ?? Infinity)} onChange={(n) => cart.setQty(v.id, n)} />
          ) : (
            <button type="button" aria-label={`Add ${nm(p.name)} to cart`} onClick={() => { cart.add(v); ui.setCartOpen(true); }} className="flex size-11 items-center justify-center rounded-2xl bg-green text-white shadow-[0_8px_18px_-8px_rgba(31,138,53,0.7)] transition-transform hover:scale-105 active:scale-95">
              <Icon name="add" size={24} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductSkeletons({ n = 8 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-[22px] border border-line bg-white">
          <div className="pp-skel aspect-square" />
          <div className="flex flex-col gap-2 p-4"><div className="pp-skel h-3 w-1/3 rounded" /><div className="pp-skel h-4 w-4/5 rounded" /><div className="pp-skel h-4 w-2/5 rounded" /></div>
        </div>
      ))}
    </>
  );
}
