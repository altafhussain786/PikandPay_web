"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Listing } from "@/components/listing";

function Results() {
  const q = useSearchParams().get("q") ?? "";
  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-8 sm:px-6">
      <h1 className="text-[30px] font-extrabold leading-tight tracking-tight">Results for “{q}”</h1>
      <Listing base={`q=${encodeURIComponent(q)}`} empty={`We could not find “${q}”`} />
    </div>
  );
}
export default function SearchPage() {
  return <Suspense fallback={null}><Results /></Suspense>;
}
