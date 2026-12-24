"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { api, sessionStore, type WebSession } from "@/lib/api";
import { DICT, type Key, type Lang } from "@/lib/i18n";
import type { Branch, Name, PricedLine, Variant } from "@/lib/types";

// ------------------------------------------------------------- session

const sessionListeners = (cb: () => void) => {
  window.addEventListener("pp-session", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("pp-session", cb);
    window.removeEventListener("storage", cb);
  };
};
const rawSession = () => (typeof window === "undefined" ? null : localStorage.getItem("pp_web_session"));

// ---------------------------------------------------------------- contexts

interface Ui { cartOpen: boolean; authOpen: boolean; locOpen: boolean; setCartOpen: (v: boolean) => void; setAuthOpen: (v: boolean) => void; setLocOpen: (v: boolean) => void }
interface Ctx {
  session: WebSession | null;
  ready: boolean;
  login: (s: WebSession) => void;
  logout: () => void;
  toast: (msg: string) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  nm: (n: Name | null | undefined) => string;
  branches: Branch[];
  branch: Branch | null;
  setBranch: (id: string) => void;
  branchChosen: boolean;
  branchesLoaded: boolean;
  ui: Ui;
  cart: CartState;
}
export interface CartItem { variantId: string; qty: number }
export interface CartState {
  items: CartItem[];
  lines: PricedLine[];
  subtotal: number;
  count: number;
  loading: boolean;
  issues: number;
  qtyOf: (variantId: string) => number;
  add: (v: Pick<Variant, "id" | "minQty" | "weightStep" | "sellType">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  /** Puts several items in the cart at once (reorder). */
  addMany: (list: CartItem[]) => void;
  clear: () => void;
}

const Context = createContext<Ctx | null>(null);
export function useShop() {
  const c = useContext(Context);
  if (!c) throw new Error("useShop must be used inside <Providers>");
  return c;
}

const loadJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const saveJson = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode */
  }
};

export function Providers({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(sessionListeners, rawSession, () => null);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const session = useMemo<WebSession | null>(() => {
    try {
      return raw ? (JSON.parse(raw) as WebSession) : null;
    } catch {
      return null;
    }
  }, [raw]);

  // ---- toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  // ---- language
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const l = loadJson<Lang>("pp_web_lang", "en");
    if (l !== "en") setTimeout(() => setLangState(l), 0);
  }, []);
  const setLang = useCallback((l: Lang) => { setLangState(l); saveJson("pp_web_lang", l); }, []);
  const t = useCallback((k: Key) => DICT[lang][k] ?? DICT.en[k], [lang]);
  const nm = useCallback((n: Name | null | undefined) => (n ? (lang === "sw" && n.sw ? n.sw : n.en) : ""), [lang]);

  // ---- branch (where we deliver from)
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState<string | null>(null);
  const [branchChosen, setBranchChosen] = useState(true);
  const [branchesLoaded, setBranchesLoaded] = useState(false);
  useEffect(() => {
    let off = false;
    api.get<Branch[]>("/shop/stores").then((b) => {
      if (off) return;
      setBranches(b);
      const saved = loadJson<string | null>("pp_web_branch", null);
      const ok = b.some((x) => x.id === saved);
      setBranchId(ok ? saved : (b[0]?.id ?? null));
      setBranchChosen(ok);
      setBranchesLoaded(true);
    }).catch(() => {});
    return () => { off = true; };
  }, []);
  const branch = branches.find((b) => b.id === branchId) ?? null;
  const setBranch = useCallback((id: string) => { setBranchId(id); setBranchChosen(true); saveJson("pp_web_branch", id); }, []);

  // ---- ui
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);

  // ---- cart: kept on this device, priced by the shop (today's prices and stock)
  const [items, setItems] = useState<CartItem[]>([]);
  const [lines, setLines] = useState<PricedLine[]>([]);
  const [loading, setLoading] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    const saved = loadJson<CartItem[]>("pp_web_cart", []);
    if (saved.length) setTimeout(() => setItems(saved), 0);
    loaded.current = true;
  }, []);
  const persist = (next: CartItem[]) => { setItems(next); saveJson("pp_web_cart", next); };

  const key = items.map((i) => `${i.variantId}:${i.qty}`).join(",");
  useEffect(() => {
    if (!branch || !items.length) return;
    let off = false;
    const h = setTimeout(() => {
      setLoading(true);
      api.post<{ items: PricedLine[] }>("/shop/quote", { storeId: branch.id, items })
        .then((q) => !off && setLines(q.items))
        .catch(() => {})
        .finally(() => !off && setLoading(false));
    }, 200);
    return () => { off = true; clearTimeout(h); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, branch?.id]);

  const shownLines = items.length ? lines.filter((l) => items.some((i) => i.variantId === l.variantId)) : [];
  const cart: CartState = {
    items,
    lines: shownLines,
    subtotal: shownLines.reduce((s, l) => s + l.lineTotal, 0),
    count: items.length,
    loading,
    issues: shownLines.reduce((n, l) => n + l.issues.length, 0),
    qtyOf: (id) => items.find((i) => i.variantId === id)?.qty ?? 0,
    add: (v, qty) => {
      const step = v.sellType === "weight" ? (v.weightStep ?? 0.25) : 1;
      const first = qty ?? Math.max(v.minQty || step, step);
      const cur = items.find((i) => i.variantId === v.id);
      persist(cur ? items.map((i) => (i.variantId === v.id ? { ...i, qty: Math.round((i.qty + step) * 1000) / 1000 } : i)) : [...items, { variantId: v.id, qty: first }]);
      setCartOpen(true);
    },
    setQty: (id, qty) => persist(qty <= 0 ? items.filter((i) => i.variantId !== id) : items.map((i) => (i.variantId === id ? { ...i, qty: Math.round(qty * 1000) / 1000 } : i))),
    remove: (id) => persist(items.filter((i) => i.variantId !== id)),
    addMany: (list) => persist([...items.filter((i) => !list.some((x) => x.variantId === i.variantId)), ...list]),
    clear: () => { persist([]); setLines([]); },
  };

  const value: Ctx = {
    session, ready,
    login: (s) => sessionStore.write(s),
    logout: () => sessionStore.write(null),
    toast, lang, setLang, t, nm, branches, branch, setBranch, branchChosen, branchesLoaded,
    ui: { cartOpen, authOpen, locOpen, setCartOpen, setAuthOpen, setLocOpen },
    cart,
  };

  return (
    <Context.Provider value={value}>
      {children}
      {toastMsg ? (
        <div key={toastMsg} style={{ animation: "pp-in 0.25s ease both" }} className="fixed bottom-6 left-1/2 z-[100] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-2xl bg-ink px-5 py-3 text-[14px] font-semibold text-white shadow-[0_18px_40px_rgba(0,0,0,0.3)]">
          <span className="ms ms-fill text-[20px] text-[#7ed68e]">check_circle</span>
          {toastMsg}
        </div>
      ) : null}
    </Context.Provider>
  );
}
