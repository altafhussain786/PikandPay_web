"use client";

import { useEffect, useState } from "react";
import { useProducts } from "@/lib/use-shop-data";
import { ProductCard, ProductSkeletons } from "./product-card";
import { useShop } from "./providers";
import { Btn, Icon, cx } from "./ui";

const SORTS: [string, string][] = [["relevance", "Recommended"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["name", "Name A–Z"]];
const PAGE = 24;

/** A filterable, sortable product grid that loads more as you ask. `base` is the fixed part of the query. */
export function Listing({ base, empty }: { base: string; empty?: string }) {
  const { t } = useShop();
  const [sort, setSort] = useState("relevance");
  const [inStock, setInStock] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => { setTimeout(() => setLimit(PAGE), 0); }, [base]);
  const { items, total, loading, error } = useProducts(`${base}&sort=${sort}&inStock=${inStock}&limit=${limit}`);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[14px] font-bold text-muted">{loading ? "…" : `${total} ${total === 1 ? "product" : "products"}`}</span>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <button onClick={() => { setInStock((v) => !v); setLimit(PAGE); }} className={cx("flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-bold transition-colors", inStock ? "border-green bg-green-soft text-green-deep" : "border-line-2 bg-white text-ink-2 hover:bg-page")}>
            <Icon name={inStock ? "check_circle" : "radio_button_unchecked"} size={18} fill={inStock} />{t("inStockOnly")}
          </button>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-line-2 bg-white pl-3 text-[13px] font-bold">
            <span className="text-muted">{t("sortBy")}</span>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setLimit(PAGE); }} className="h-full cursor-pointer rounded-r-xl bg-transparent pr-3 font-extrabold outline-none">
              {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
        </div>
      </div>
      {error ? <div className="rounded-2xl bg-red-soft px-5 py-4 text-[14px] font-semibold text-red">{error}</div> : null}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {loading && items.length === 0 ? <ProductSkeletons n={10} /> : items.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {!loading && items.length === 0 && !error ? (
        <div className="flex flex-col items-center gap-3 rounded-[28px] border border-line bg-white py-16 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-page"><Icon name="search_off" size={40} className="text-faint" /></span>
          <div className="text-[19px] font-extrabold">{empty ?? "Nothing here yet"}</div>
          <p className="max-w-[340px] text-[14px] text-muted">Try another category or a different word.</p>
        </div>
      ) : null}
      {items.length < total ? <div className="flex justify-center pt-2"><Btn variant="ghost" size="lg" onClick={() => setLimit((l) => l + PAGE)}>{t("loadMore")} ({total - items.length})</Btn></div> : null}
    </div>
  );
}
