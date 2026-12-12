"use client";

import Link from "next/link";
import { Icon, Logo } from "./ui";

export function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="inline-flex w-fit rounded-2xl bg-white p-2">
            <Logo h={52} />
          </div>
          <p className="max-w-[320px] text-[14px] leading-relaxed text-white/65">Fresh groceries and everyday essentials from your neighbourhood Pik&amp;Pay store, delivered to your door in Dar es Salaam. Pay cash when it arrives.</p>
        </div>
        <FooterCol title="Shop" links={[["/", "Home"], ["/deals", "Today's deals"], ["/search?q=milk", "Milk & dairy"], ["/search?q=rice", "Rice & grains"]]} />
        <FooterCol title="My account" links={[["/account", "Profile & addresses"], ["/orders", "My orders"], ["/checkout", "Checkout"]]} />
        <div className="flex flex-col gap-3 text-[14px] text-white/70">
          <div className="text-[13px] font-extrabold uppercase tracking-wider text-white">Good to know</div>
          {[["payments", "Cash on delivery"], ["bolt", "30–45 minute delivery"], ["eco", "Fresh, checked daily"], ["support_agent", "Friendly support"]].map(([ic, l]) => (
            <span key={l} className="flex items-center gap-2"><Icon name={ic} size={19} className="text-[#7ed68e]" />{l}</span>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-center text-[12.5px] text-white/45">© {new Date().getFullYear()} Pik&amp;Pay SuperMarket · Dar es Salaam, Tanzania · Prices in TZS</div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="flex flex-col gap-3 text-[14px] text-white/70">
      <div className="text-[13px] font-extrabold uppercase tracking-wider text-white">{title}</div>
      {links.map(([h, l]) => <Link key={l} href={h} className="hover:text-white">{l}</Link>)}
    </div>
  );
}
