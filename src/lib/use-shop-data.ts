"use client";

import { useEffect, useState } from "react";
import { useShop } from "@/components/providers";
import { api } from "./api";
import type { Category, Product } from "./types";

/** Loads a list of products for the branch the shopper chose; reloads when the branch or the query changes. */
export function useProducts(query: string, enabled = true) {
  const { branch } = useShop();
  const [state, setState] = useState<{ key: string; items: Product[]; total: number; error: string | null } | null>(null);
  const key = `${branch?.id ?? ""}|${query}`;
  useEffect(() => {
    if (!enabled || !branch) return;
    let off = false;
    api.get<{ items: Product[]; total: number }>(`/shop/products?storeId=${branch.id}&${query}`)
      .then((r) => !off && setState({ key, items: r.items, total: r.total, error: null }))
      .catch((e: Error) => !off && setState({ key, items: [], total: 0, error: e.message }));
    return () => { off = true; };
  }, [key, enabled, branch, query]);
  const cur = state?.key === key ? state : null;
  return { items: cur?.items ?? [], total: cur?.total ?? 0, loading: enabled && !!branch && !cur, error: cur?.error ?? null };
}

export function useCategories() {
  const [cats, setCats] = useState<Category[] | null>(null);
  useEffect(() => {
    let off = false;
    api.get<Category[]>("/shop/categories").then((c) => !off && setCats(c)).catch(() => !off && setCats([]));
    return () => { off = true; };
  }, []);
  return { cats: cats ?? [], loading: cats === null };
}

export const findCategory = (cats: Category[], id: string): { cat: Category; trail: Category[] } | null => {
  for (const c of cats) {
    if (c.id === id) return { cat: c, trail: [c] };
    const sub = findCategory(c.children, id);
    if (sub) return { cat: sub.cat, trail: [c, ...sub.trail] };
  }
  return null;
};
