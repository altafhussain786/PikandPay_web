"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Listing } from "@/components/listing";
import { useShop } from "@/components/providers";
import { Icon, Skeleton } from "@/components/ui";
import { findCategory, useCategories } from "@/lib/use-shop-data";

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const { cats, loading } = useCategories();
  const { nm } = useShop();
  const hit = findCategory(cats, id);
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-semibold text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-pink">Home</Link>
        {hit?.trail.map((c, i) => (
          <span key={c.id} className="flex items-center gap-1.5"><Icon name="chevron_right" size={16} />{i === hit.trail.length - 1 ? <span className="text-ink">{nm(c.name)}</span> : <Link href={`/c/${c.id}`} className="hover:text-pink">{nm(c.name)}</Link>}</span>
        ))}
      </nav>
      {loading ? <Skeleton className="h-12 w-72" /> : <h1 className="text-[34px] font-extrabold leading-tight tracking-tight">{hit ? nm(hit.cat.name) : "Category"}</h1>}
      {hit && hit.cat.children.length ? (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {hit.cat.children.map((c) => (
            <Link key={c.id} href={`/c/${c.id}`} className="flex-none rounded-full border border-line-2 bg-white px-4 py-2 text-[13.5px] font-bold hover:border-pink hover:text-pink">{nm(c.name)} <span className="font-medium text-faint">{c.productCount}</span></Link>
          ))}
        </div>
      ) : null}
      <Listing base={`categoryId=${id}`} empty="No products in this category yet" />
    </div>
  );
}
