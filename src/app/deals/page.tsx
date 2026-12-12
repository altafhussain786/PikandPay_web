"use client";

import { Listing } from "@/components/listing";
import { Icon } from "@/components/ui";

export default function DealsPage() {
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-pink text-white"><Icon name="local_fire_department" fill size={28} /></span><div><h1 className="text-[32px] font-extrabold leading-tight tracking-tight">Today&apos;s deals</h1><p className="text-[14px] text-muted">Lower prices while they last.</p></div></div>
      <Listing base="sale=true" empty="No deals running right now" />
    </div>
  );
}
