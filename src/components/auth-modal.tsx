"use client";

import { useState, type FormEvent } from "react";
import { api, API, ApiError, requestOtp, verifyOtp } from "@/lib/api";
import { useShop } from "./providers";
import { Btn, Icon, Modal } from "./ui";

/** 0712345678, 712345678 and +255712345678 all become +255712345678. */
export function normalizePhone(raw: string) {
  const d = raw.replace(/[^\d]/g, "");
  if (d.startsWith("255")) return `+${d}`;
  if (d.startsWith("0")) return `+255${d.slice(1)}`;
  return `+255${d}`;
}

export function AuthModal() {
  const { ui, login, toast, t } = useShop();
  const [step, setStep] = useState<"phone" | "code" | "name">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = normalizePhone(phone);
  const phoneOk = /^\+255[67]\d{8}$/.test(full);
  const dev = API.includes("localhost");

  const reset = () => { setStep("phone"); setCode(""); setError(null); };
  const close = () => { ui.setAuthOpen(false); reset(); };

  async function send(e?: FormEvent) {
    e?.preventDefault();
    setBusy(true); setError(null);
    try { await requestOtp(full); setStep("code"); } catch (er) { setError(er instanceof ApiError ? er.message : "Could not send the code"); } finally { setBusy(false); }
  }
  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const s = await verifyOtp(full, code.trim());
      login(s);
      if (!s.user.name) setStep("name");
      else { toast(`${t("welcome")}, ${s.user.name.split(" ")[0]}!`); close(); }
    } catch (er) { setError(er instanceof ApiError ? er.message : "That code did not work"); } finally { setBusy(false); }
  }
  async function saveName(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await api.mine.patch("/me", { name: name.trim() });
      const s = JSON.parse(localStorage.getItem("pp_web_session") ?? "null");
      if (s) login({ ...s, user: { ...s.user, name: name.trim() } });
      toast(`${t("welcome")}, ${name.trim().split(" ")[0]}!`);
      close();
    } catch (er) { setError(er instanceof ApiError ? er.message : "Could not save your name"); } finally { setBusy(false); }
  }

  const input = "h-[54px] w-full rounded-2xl border-[1.5px] border-line-2 bg-white px-4 text-[16px] font-bold outline-none transition-colors placeholder:font-medium placeholder:text-faint focus:border-pink";
  return (
    <Modal open={ui.authOpen} onClose={close} title="Sign in">
      <div className="flex flex-col gap-5">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-pink-soft text-pink"><Icon name={step === "name" ? "waving_hand" : step === "code" ? "sms" : "smartphone"} size={30} fill /></div>
        {step === "phone" ? (
          <form onSubmit={send} className="flex flex-col gap-4">
            <div><h2 className="text-[24px] font-extrabold leading-tight">Sign in or create an account</h2><p className="mt-1.5 text-[14px] text-muted">Enter your phone number. We will send you a 6-digit code. No password needed.</p></div>
            <div className="flex items-center gap-2"><span className="flex h-[54px] items-center rounded-2xl bg-page px-4 text-[15px] font-extrabold">+255</span><input autoFocus inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="712 345 678" aria-label="Phone number" className={input} /></div>
            {error ? <Err msg={error} /> : null}
            <Btn type="submit" size="lg" disabled={!phoneOk || busy} icon="arrow_forward">{busy ? "Sending…" : "Send me the code"}</Btn>
          </form>
        ) : null}
        {step === "code" ? (
          <form onSubmit={verify} className="flex flex-col gap-4">
            <div><h2 className="text-[24px] font-extrabold leading-tight">Enter your code</h2><p className="mt-1.5 text-[14px] text-muted">We sent a code to <b className="text-ink">{full}</b>.</p></div>
            <input autoFocus inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="••••••" aria-label="6-digit code" className={input + " text-center text-[26px] tracking-[0.5em]"} />
            {dev ? <div className="rounded-xl bg-amber-soft px-3.5 py-2.5 text-[12.5px] text-[#8a5a00]">Development shop: the code is always <b>123456</b>.</div> : null}
            {error ? <Err msg={error} /> : null}
            <Btn type="submit" size="lg" disabled={code.length !== 6 || busy}>{busy ? "Checking…" : "Sign in"}</Btn>
            <button type="button" onClick={reset} className="text-[13.5px] font-bold text-muted hover:text-ink">← Use a different number</button>
          </form>
        ) : null}
        {step === "name" ? (
          <form onSubmit={saveName} className="flex flex-col gap-4">
            <div><h2 className="text-[24px] font-extrabold leading-tight">Nice to meet you!</h2><p className="mt-1.5 text-[14px] text-muted">What should we call you? Your rider will use this name.</p></div>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className={input} />
            {error ? <Err msg={error} /> : null}
            <Btn type="submit" size="lg" disabled={name.trim().length < 2 || busy}>{busy ? "Saving…" : "Start shopping"}</Btn>
            <button type="button" onClick={close} className="text-[13.5px] font-bold text-muted hover:text-ink">Skip for now</button>
          </form>
        ) : null}
      </div>
    </Modal>
  );
}

const Err = ({ msg }: { msg: string }) => (
  <div className="flex items-start gap-2 rounded-xl bg-red-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-red"><Icon name="error" size={19} fill />{msg}</div>
);
