"use client";

import Link from "next/link";
import { useProducts } from "@/lib/use-shop-data";
import { ProductCard, ProductSkeletons } from "./product-card";
import { useShop } from "./providers";
import { Icon } from "./ui";

/** A titled strip of products, for the home page. */
export function ProductRow({ title, sub, query, href, icon }: { title: string; sub?: string; query: string; href: string; icon?: string }) {
  const { items, loading } = useProducts(query);
  const { t } = useShop();
  if (!loading && items.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          {icon ? <span className="flex size-11 items-center justify-center rounded-2xl bg-pink text-white"><Icon name={icon} fill /></span> : null}
          <div><h2 className="text-[24px] font-extrabold leading-tight tracking-tight">{title}</h2>{sub ? <p className="text-[13.5px] text-muted">{sub}</p> : null}</div>
        </div>
        <Link href={href} className="flex flex-none items-center gap-1 text-[14px] font-extrabold text-pink hover:underline">{t("seeAll")}<Icon name="arrow_forward" size={18} /></Link>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible">
        {loading ? <ProductSkeletons n={5} /> : items.slice(0, 5).map((p) => <div key={p.id} className="w-[200px] flex-none snap-start sm:w-[220px] lg:w-auto"><ProductCard p={p} /></div>)}
      </div>
    </section>
  );
}
