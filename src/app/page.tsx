"use client";

import Link from "next/link";
import { ProductRow } from "@/components/product-row";
import { useShop } from "@/components/providers";
import { Btn, Icon, Skeleton, looks } from "@/components/ui";
import { useCategories } from "@/lib/use-shop-data";

const PERKS: [string, string, string][] = [
  ["bolt", "30–45 min delivery", "From the store nearest to you"],
  ["payments", "Cash on delivery", "Pay when your groceries arrive"],
  ["eco", "Fresh, checked daily", "Oldest stock goes out first"],
  ["swap_horiz", "Easy substitutions", "Tell us what to do if something runs out"],
];

export default function Home() {
  const { cats, loading } = useCategories();
  const { t, nm, branch } = useShop();
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-4 pb-4 pt-6 sm:px-6">
      {/* hero */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0f5a24] via-green to-[#2db04b] text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col items-start gap-5">
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[12.5px] font-extrabold backdrop-blur"><Icon name="bolt" size={17} fill />Delivery in 30–45 minutes</span>
            <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-[56px]">Fresh groceries,<br />at your door.</h1>
            <p className="max-w-[480px] text-[16px] leading-relaxed text-white/85">Fruit, vegetables, dairy, bread, meat and your everyday pantry from {branch ? <b>{nm(branch.name)}</b> : "your Pik&Pay store"}. Order in minutes and pay cash when it arrives.</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href={cats[0] ? `/c/${cats[0].id}` : "/deals"}><Btn size="lg" variant="primary" icon="shopping_basket">Start shopping</Btn></Link>
              <Link href="/deals"><Btn size="lg" variant="ghost" icon="local_fire_department" className="border-white/30 bg-white/10 text-white hover:bg-white/20">{t("deals")}</Btn></Link>
            </div>
          </div>
          <div className="relative hidden h-[330px] lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=75&auto=format&fit=crop" alt="Fresh groceries" className="absolute inset-y-0 right-0 h-full w-full rounded-[26px] object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]" />
            <div className="absolute -left-6 bottom-8 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl"><span className="flex size-11 items-center justify-center rounded-xl bg-pink-soft text-pink"><Icon name="local_shipping" fill /></span><span><span className="block text-[13px] font-extrabold">Free delivery</span><span className="block text-[12px] text-muted">on orders over TZS 50,000</span></span></div>
          </div>
        </div>
      </section>

      {/* categories */}
      <section className="flex flex-col gap-5">
        <h2 className="text-[26px] font-extrabold tracking-tight">{t("shopByCategory")}</h2>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {loading ? Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-[150px]" />) : cats.map((c) => {
            const l = looks([c.name.en]);
            return (
              <Link key={c.id} href={`/c/${c.id}`} className="group flex flex-col items-center gap-3 rounded-[24px] p-4 text-center transition-transform hover:-translate-y-1" style={{ background: l.tint }}>
                <span className="flex size-[68px] items-center justify-center rounded-full bg-white/80 shadow-sm transition-transform group-hover:scale-110"><Icon name={l.icon} size={36} fill className="text-ink/70" /></span>
                <span className="text-[14px] font-extrabold leading-tight">{nm(c.name)}</span>
                <span className="text-[12px] font-semibold text-ink/50">{c.productCount} items</span>
              </Link>
            );
          })}
        </div>
      </section>

      <ProductRow title={t("deals")} sub="Lower prices while they last" query="sale=true&limit=5" href="/deals" icon="local_fire_department" />
      {cats.slice(0, 4).map((c) => <ProductRow key={c.id} title={nm(c.name)} query={`categoryId=${c.id}&limit=5`} href={`/c/${c.id}`} />)}

      <section className="grid gap-4 rounded-[28px] border border-line bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
        {PERKS.map(([ic, h, s]) => (
          <div key={h} className="flex items-center gap-4"><span className="flex size-14 flex-none items-center justify-center rounded-2xl bg-green-soft text-green"><Icon name={ic} size={28} fill /></span><div><div className="text-[15px] font-extrabold">{h}</div><div className="text-[13px] text-muted">{s}</div></div></div>
        ))}
      </section>
    </div>
  );
}
