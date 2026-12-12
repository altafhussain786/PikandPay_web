"use client";

import type { CSSProperties, ReactNode } from "react";

export const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(" ");

export function Icon({ name, size = 22, fill, className, style }: { name: string; size?: number; fill?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden className={cx("ms", fill && "ms-fill", className)} style={{ fontSize: size, ...style }}>
      {name}
    </span>
  );
}

export function Btn({ children, variant = "primary", size = "md", icon, onClick, disabled, className, type = "button", href }: {
  children?: ReactNode; variant?: "primary" | "green" | "dark" | "ghost" | "soft"; size?: "sm" | "md" | "lg"; icon?: string; onClick?: () => void; disabled?: boolean; className?: string; type?: "button" | "submit"; href?: never;
}) {
  const V = {
    primary: "bg-pink text-white hover:bg-pink-deep",
    green: "bg-green text-white hover:bg-green-deep",
    dark: "bg-ink text-white hover:bg-ink-2",
    ghost: "border border-line-2 bg-white text-ink hover:bg-page",
    soft: "bg-pink-soft text-pink-deep hover:bg-[#fbd3e4]",
  }[variant];
  const S = { sm: "h-9 px-3.5 text-[13px]", md: "h-11 px-5 text-[14px]", lg: "h-[52px] px-6 text-[15px]" }[size];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cx("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50", S, V, className)}>
      {icon ? <Icon name={icon} size={size === "sm" ? 18 : 21} /> : null}
      {children}
    </button>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("pp-skel rounded-2xl", className)} />;
}

/** − 1 + control for quantities. `step` is 1 for counted items, 0.25 for weighed items. */
export function Stepper({ value, onChange, step = 1, min = 0, max, size = "md", label }: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; size?: "sm" | "md"; label: string }) {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const h = size === "sm" ? "h-9" : "h-11";
  const b = "flex w-9 flex-none items-center justify-center text-pink transition-colors hover:bg-pink-soft";
  return (
    <div className={cx("inline-flex items-stretch overflow-hidden rounded-xl border-[1.5px] border-pink bg-white", h)}>
      <button type="button" aria-label={`${label}: less`} onClick={() => onChange(round(value - step) < min ? 0 : round(value - step))} className={b}><Icon name="remove" size={19} /></button>
      <span className="flex min-w-[46px] items-center justify-center px-1 text-[14px] font-extrabold tabular-nums">{value}</span>
      <button type="button" aria-label={`${label}: more`} disabled={max !== undefined && value >= max} onClick={() => onChange(round(value + step))} className={cx(b, "disabled:opacity-35 disabled:hover:bg-transparent")}><Icon name="add" size={19} /></button>
    </div>
  );
}

export function Modal({ open, onClose, children, title, wide }: { open: boolean; onClose: () => void; children: ReactNode; title?: string; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/50 backdrop-blur-[3px]" style={{ animation: "pp-fade 0.2s ease both" }} />
      <div style={{ animation: "pp-pop 0.25s ease both" }} className={cx("relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-[0_30px_80px_rgba(0,0,0,0.3)] sm:rounded-[28px] sm:p-8", wide ? "max-w-[640px]" : "max-w-[460px]")}>
        <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full text-muted hover:bg-page"><Icon name="close" /></button>
        {children}
      </div>
    </div>
  );
}

const ICONS: [RegExp, string, string][] = [
  [/produce|fruit|vegetable/i, "nutrition", "#E4F4E7"], [/dairy|egg|milk/i, "egg_alt", "#E8EEF4"], [/bakery|bread/i, "bakery_dining", "#F7ECD9"],
  [/pantry|rice|grain|oil|spice|tea/i, "rice_bowl", "#F3EEDF"], [/beverage|drink|water|juice/i, "local_drink", "#FDECDC"], [/meat|chicken|fish/i, "set_meal", "#FBE3DF"],
  [/household|clean/i, "cleaning_services", "#E1F2F1"], [/care|bath|hair|oral/i, "spa", "#F1EBE2"], [/baby/i, "child_care", "#FDE4EE"],
];
export const looks = (path: string[]) => {
  const s = path.join(" ");
  const hit = ICONS.find(([r]) => r.test(s));
  return { icon: hit?.[1] ?? "shopping_basket", tint: hit?.[2] ?? "#EFECE4" };
};

/** The Pik&Pay logo, cropped to the artwork itself (the file has wide white margins). `h` is the height in pixels. */
export function Logo({ h = 54, className }: { h?: number; className?: string }) {
  const k = h / 420;
  return (
    <span className={cx("relative inline-block flex-none overflow-hidden", className)} style={{ width: 1018 * k, height: h }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.jpeg" alt="Pik&Pay SuperMarket" className="absolute max-w-none" style={{ width: 1080 * k, height: 720 * k, left: -28 * k, top: -110 * k }} />
    </span>
  );
}
