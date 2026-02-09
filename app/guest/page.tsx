"use client";

import Link from "next/link";

export default function GuestPage() {
  return (
    <main className="relative min-h-dvh overflow-x-hidden text-neutral-900">
      {/* Background wash (matches token page vibe) */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(250,250,249,1)_0%,rgba(245,246,248,1)_48%,rgba(249,249,248,1)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1100px_700px_at_50%_10%,rgba(0,0,0,0.05),transparent_60%)]" />
      <div className="pointer-events-none absolute -top-44 left-1/2 -z-10 h-[560px] w-[980px] -translate-x-1/2 rounded-full blur-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.10)_0%,rgba(59,130,246,0.06)_38%,transparent_72%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(rgba(0,0,0,0.18)_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="mx-auto max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>Guest</Pill>
              <Pill>Walkthrough</Pill>
              <Pill>Token link</Pill>
            </div>

            <h1 className="mt-3 text-2xl font-semibold leading-[1.05] tracking-tight text-neutral-900 sm:mt-4 sm:text-4xl">
              Guest walkthrough
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              Open the inspection link you were given. It starts a guided capture for pick-up or return.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
            >
              Home
            </Link>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-black/10 bg-[#fbfaf7]/92 shadow-[0_24px_70px_rgba(15,23,42,0.12),0_10px_26px_rgba(15,23,42,0.09)] backdrop-blur-sm sm:mt-8 sm:rounded-[2rem]">
          <div className="px-5 py-5 sm:px-8 sm:py-8">
            <div className="rounded-2xl border border-black/10 bg-white/58 p-5 shadow-sm">
              <div className="text-sm font-semibold text-neutral-900">How to start</div>
              <p className="mt-2 text-sm text-neutral-600">
                Your link will look like:
              </p>
              <div className="mt-3 rounded-xl border border-black/10 bg-white px-4 py-3 font-mono text-sm text-neutral-800">
                /guest/&lt;token&gt;
              </div>
              <p className="mt-3 text-sm text-neutral-600">
                If you don’t have a link, request one from the owner.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/guest/inspect"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Open sample token
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-5 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
              >
                Back
              </Link>
            </div>
          </div>

          <div className="border-t border-black/5 bg-white/40 px-5 py-4 text-xs text-neutral-600 sm:px-8 sm:py-5">
            Built for disputes: a shared record of what existed at that moment.{" "}
            <span className="text-neutral-500">Time-locked • Verified when available • Shareable</span>
          </div>
        </div>
      </div>
    </main>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-black/10 bg-white/55 px-3 py-1 text-xs font-medium text-neutral-700 shadow-sm">
      {children}
    </span>
  );
}
