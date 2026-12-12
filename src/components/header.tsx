"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { fmt } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { defaultVariant, ProductImage } from "./product-card";
import { useShop } from "./providers";
import { Icon, Logo, cx } from "./ui";

function useDebounced<T>(v: T, ms: number) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const h = setTimeout(() => setD(v), ms);
    return () => clearTimeout(h);
  }, [v, ms]);
  return d;
}

export function Header() {
  const { t, lang, setLang, session, logout, ui, cart, branch, nm } = useShop();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [found, setFound] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [menu, setMenu] = useState(false);
  const dq = useDebounced(q.trim(), 250);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<Category[]>("/shop/categories").then(setCats).catch(() => {});
  }, []);
  useEffect(() => {
    if (dq.length < 2) return;
    let off = false;
    api.get<{ items: Product[] }>(`/shop/products?q=${encodeURIComponent(dq)}&limit=5${branch ? `&storeId=${branch.id}` : ""}`).then((r) => !off && setFound(r.items)).catch(() => {});
    return () => { off = true; };
  }, [dq, branch]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [menu]);

  const go = () => {
    if (q.trim()) { router.push(`/search?q=${encodeURIComponent(q.trim())}`); setFocus(false); }
  };
  const showSuggest = focus && dq.length >= 2;
  const total = cart.subtotal;

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_1px_0_#eeebe4,0_10px_30px_-24px_rgba(16,23,15,0.3)]">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 bg-pink px-4 py-2 text-center text-[12.5px] font-bold text-white">
        <span className="flex items-center gap-1.5"><Icon name="local_shipping" size={17} />{t("free")}</span>
        <span className="hidden items-center gap-1.5 sm:flex"><Icon name="payments" size={17} />{t("cash")}</span>
        <span className="hidden items-center gap-1.5 md:flex"><Icon name="bolt" size={17} />{t("fast")}</span>
      </div>

      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Pik&Pay home" className="flex-none">
          <Logo h={54} />
        </Link>

        <button onClick={() => ui.setLocOpen(true)} className="order-2 flex h-[52px] items-center gap-2.5 rounded-2xl border-[1.5px] border-line pl-2 pr-3 text-left transition-colors hover:border-pink sm:order-none">
          <span className="flex size-[38px] items-center justify-center rounded-xl bg-pink-soft text-pink"><Icon name="location_on" fill /></span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-[11px] font-semibold text-muted">{t("deliverTo")}</span>
            <span className="flex items-center text-[14px] font-extrabold">{branch ? nm(branch.name).replace("Pik&Pay ", "") : "…"}<Icon name="expand_more" size={20} /></span>
          </span>
        </button>

        <div className="relative order-last min-w-0 flex-[1_1_100%] md:order-none md:flex-[1_1_320px]">
          <div className={cx("flex h-[52px] items-center gap-2.5 rounded-2xl border-2 bg-page pl-4 pr-2 transition-colors", focus ? "border-pink bg-white" : "border-transparent")}>
            <Icon name="search" />
            <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder={t("search")} aria-label="Search" className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-faint" />
            {q ? <button aria-label="Clear" onClick={() => setQ("")} className="text-faint"><Icon name="cancel" size={20} fill /></button> : null}
            <button onClick={go} className="hidden h-9 rounded-xl bg-green px-4 text-[13px] font-extrabold text-white hover:bg-green-deep sm:block">{t("searchBtn")}</button>
          </div>
          {showSuggest ? (
            <div style={{ animation: "pp-in 0.18s ease both" }} className="absolute inset-x-0 top-[60px] z-[60] rounded-[22px] bg-white p-2 shadow-[0_30px_60px_-20px_rgba(16,23,15,0.35),0_0_0_1px_#eeebe4]">
              {found.map((p) => (
                <Link key={p.id} href={`/p/${p.id}`} onClick={() => setFocus(false)} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-page">
                  <ProductImage p={p} className="size-12 flex-none rounded-xl" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-bold">{nm(p.name)}</span><span className="block truncate text-[12px] text-muted">{p.categoryPath[p.categoryPath.length - 1]}</span></span>
                  <span className="text-[13px] font-extrabold">{fmt(defaultVariant(p).price)}</span>
                </Link>
              ))}
              {found.length === 0 ? <div className="px-3 py-5 text-center text-[13.5px] text-muted">No match for “{dq}”</div> : (
                <button onMouseDown={go} className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-extrabold text-pink hover:bg-pink-soft">See all results for “{dq}”<Icon name="arrow_forward" size={18} /></button>
              )}
            </div>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button onClick={() => setLang(lang === "en" ? "sw" : "en")} aria-label="Change language" className="flex h-11 items-center gap-1 rounded-xl border border-line-2 px-3 text-[13px] font-extrabold hover:bg-page"><Icon name="translate" size={18} />{lang === "en" ? "SW" : "EN"}</button>
          {session ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex h-11 items-center gap-2 rounded-xl border border-line-2 pl-1.5 pr-3 text-[13.5px] font-extrabold hover:bg-page">
                <span className="flex size-8 items-center justify-center rounded-full bg-green text-white">{(session.user.name ?? session.user.phone).slice(0, 1).toUpperCase()}</span>
                <span className="hidden max-w-[90px] truncate lg:block">{session.user.name?.split(" ")[0] ?? t("account")}</span>
              </button>
              {menu ? (
                <div style={{ animation: "pp-in 0.15s ease both" }} className="absolute right-0 top-[52px] z-[60] w-[220px] rounded-2xl bg-white p-1.5 shadow-[0_24px_50px_-18px_rgba(16,23,15,0.4),0_0_0_1px_#eeebe4]">
                  {[["/account", "person", t("account")], ["/orders", "receipt_long", t("orders")]].map(([href, ic, l]) => (
                    <Link key={href} href={href} onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-bold hover:bg-page"><Icon name={ic} size={20} className="text-pink" />{l}</Link>
                  ))}
                  <button onClick={() => { logout(); setMenu(false); router.push("/"); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-bold text-red hover:bg-red-soft"><Icon name="logout" size={20} />{t("signOut")}</button>
                </div>
              ) : null}
            </div>
          ) : (
            <button onClick={() => ui.setAuthOpen(true)} className="flex h-11 items-center gap-1.5 rounded-xl border border-line-2 px-3.5 text-[13.5px] font-extrabold hover:bg-page"><Icon name="person" size={20} />{t("signIn")}</button>
          )}
          <button onClick={() => ui.setCartOpen(true)} aria-label={t("cart")} className="relative flex h-11 items-center gap-2 rounded-xl bg-green pl-3 pr-3.5 text-[14px] font-extrabold text-white transition-colors hover:bg-green-deep">
            <Icon name="shopping_basket" fill />
            <span className="hidden sm:block">{total > 0 ? fmt(total) : t("cart")}</span>
            {cart.count > 0 ? <span className="absolute -right-1.5 -top-1.5 flex min-w-[20px] items-center justify-center rounded-full bg-pink px-1 text-[11px] font-extrabold ring-2 ring-white">{cart.count}</span> : null}
          </button>
        </div>
      </div>

      <nav className="no-scrollbar mx-auto flex max-w-[1320px] gap-1 overflow-x-auto px-4 pb-2.5 sm:px-6" aria-label="Categories">
        <NavLink href="/" active={path === "/"}>{t("home")}</NavLink>
        {cats.map((c) => <NavLink key={c.id} href={`/c/${c.id}`} active={path === `/c/${c.id}`}>{nm(c.name)}</NavLink>)}
        <NavLink href="/deals" active={path === "/deals"} hot>{t("deals")}</NavLink>
      </nav>
    </header>
  );
}

function NavLink({ href, active, children, hot }: { href: string; active: boolean; children: React.ReactNode; hot?: boolean }) {
  return (
    <Link href={href} className={cx("flex-none whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-bold transition-colors", active ? "bg-ink text-white" : hot ? "text-pink hover:bg-pink-soft" : "text-ink-2 hover:bg-page")}>
      {hot ? <Icon name="local_fire_department" size={16} fill className="mr-0.5 align-[-3px]" /> : null}
      {children}
    </Link>
  );
}
