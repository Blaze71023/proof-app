import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative min-h-dvh text-neutral-900">
      {/* TOP — calm background + floating "cover" panel */}
      <section className="relative overflow-hidden bg-white">
        {/* Richer calm vertical wash (still no horizontal belt) */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,250,249,1)_0%,rgba(245,246,248,1)_48%,rgba(249,249,248,1)_100%)]" />

        {/* Subtle light falloff (keeps authority without banding) */}
        <div className="absolute inset-0 bg-[radial-gradient(1100px_700px_at_50%_10%,rgba(0,0,0,0.05),transparent_60%)]" />

        {/* Color life (very subtle) */}
        <div className="pointer-events-none absolute -top-44 left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full blur-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.10)_0%,rgba(59,130,246,0.06)_38%,transparent_72%)]" />

        {/* Soft paper speckle across the top section (ultra light) */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(0,0,0,0.18)_1px,transparent_1px)] [background-size:22px_22px]" />

        <div className="relative mx-auto max-w-6xl px-6 pt-10">
          {/* Localized halo behind the panel (NOT full width) */}
          <div className="pointer-events-none absolute left-1/2 top-10 h-[520px] w-[980px] -translate-x-1/2 rounded-[3rem] blur-3xl bg-[radial-gradient(closest-side,rgba(16,185,129,0.12),transparent_72%)]" />
          <div className="pointer-events-none absolute left-1/2 top-14 h-[520px] w-[980px] -translate-x-1/2 rounded-[3rem] blur-3xl bg-[radial-gradient(closest-side,rgba(59,130,246,0.06),transparent_76%)]" />

          {/* Floating cover box */}
          <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-[#fbfaf7]/92 backdrop-blur-sm shadow-[0_34px_110px_rgba(15,23,42,0.14),0_14px_34px_rgba(15,23,42,0.10)]">
            {/* Micro “evidence line” (adds that missing something, stays subtle) */}
            <div className="pointer-events-none absolute left-10 right-10 top-7 h-[2px] rounded-full bg-gradient-to-r from-emerald-500/0 via-emerald-500/35 to-emerald-500/0" />

            {/* Subtle inner ring + top highlight (3D) */}
            <div className="pointer-events-none absolute inset-0 ring-1 ring-white/60" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/70 to-transparent" />

            {/* Gentle inner tint so it “reads” as a panel */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/5 via-transparent to-slate-950/7" />

            {/* Soft “paper texture” vibe via light noise-like speckle (very subtle) */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.028] [background-image:radial-gradient(rgba(0,0,0,0.6)_1px,transparent_1px)] [background-size:18px_18px]" />

            {/* Slight inner lift (tiny, but helps “pop”) */}
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]" />

            <div className="grid items-center gap-10 p-8 md:grid-cols-2 md:p-12">
              <div>
                <div className="text-xs font-medium tracking-wide text-neutral-600">
                  Developed by <span className="text-neutral-800">ZeroHour Systems</span>
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
                  Peace of mind is worth <span className="text-emerald-600">PROOF</span>.
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg">
                  Time-locked inspection records designed to reduce disputes.
                </p>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                  Capture condition. Verify time and location. Share a record both sides can trust.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/host"
                    className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 focus:ring-offset-2 focus:ring-offset-[#fbfaf7] shadow-[0_10px_22px_rgba(16,185,129,0.22)]"
                  >
                    Create an Inspection
                  </Link>

                  <Link
                    href="/guest"
                    className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-6 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
                  >
                    View Example Record
                  </Link>
                </div>

                <div className="mt-8 max-w-xl rounded-2xl border border-black/10 bg-white/58 p-4 text-sm leading-relaxed text-neutral-700 shadow-[0_12px_34px_rgba(15,23,42,0.10)]">
                  <span className="font-semibold text-neutral-900">Designed for disputes.</span>{" "}
                  When something gets questioned later, the record should speak without emotion.
                </div>
              </div>

              {/* MOCK DEVICE */}
              <div className="relative">
                <div className="mx-auto w-full max-w-sm rounded-[2.25rem] border border-black/15 bg-white/60 p-4 backdrop-blur-sm shadow-[0_26px_78px_rgba(15,23,42,0.16),0_10px_24px_rgba(15,23,42,0.10)]">
                  {/* device gloss */}
                  <div className="pointer-events-none absolute inset-0 rounded-[2.25rem] ring-1 ring-white/60" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 rounded-t-[2.25rem] bg-gradient-to-b from-white/50 to-transparent" />

                  <div className="flex items-center justify-between px-1 text-xs text-neutral-600">
                    <span>Exterior Photos</span>
                    <span className="text-neutral-500">PROOF</span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <img
                      src="/demo/proof_vehicle_side.jpg"
                      alt="Vehicle side profile"
                      className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10"
                    />
                    <img
                      src="/demo/proof_vehicle_front.jpg"
                      alt="Vehicle front angle"
                      className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10"
                    />
                    <img
                      src="/demo/wheel.jpg"
                      alt="Wheel and tire condition"
                      className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10"
                    />
                    <img
                      src="/demo/dash.jpg"
                      alt="Dashboard and mileage"
                      className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-black/10"
                    />
                  </div>

                  <div className="mt-4 space-y-2 rounded-xl border border-black/10 bg-white/70 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                    <div className="text-xs text-neutral-700">Jan 16, 2026 • 3:47 PM</div>
                    <div className="text-xs text-neutral-700">Shreveport, LA</div>
                    <div className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                      Inspection Complete
                    </div>
                  </div>
                </div>
              </div>
              {/* /MOCK DEVICE */}
            </div>
          </div>
        </div>

        {/* breathing room after the cover box */}
        <div className="h-10" />
      </section>

      {/* PROBLEM */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
            Disputes don’t happen at pick-up or drop-off.{" "}
            <span className="text-neutral-500">They happen after.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-3xl text-center text-base leading-relaxed text-neutral-600 sm:text-lg">
            PROOF creates a neutral record that’s structured, time-anchored, and easy to reference when it matters.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Card title="The Gap">
              Photos exist — but they’re scattered, unstructured, and easy to argue about later.
            </Card>
            <Card title="The Risk">
              Between rentals, between users, between stories — that’s where disputes are born.
            </Card>
            <Card title="The Fix">
              <span className="font-semibold text-neutral-900">PROOF</span> creates a neutral,
              time-locked inspection record that speaks for itself.
            </Card>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h3 className="text-center text-xl font-semibold tracking-tight sm:text-2xl">
            How it works
          </h3>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            <Step n="1" title="Start an inspection" body="Host creates a link for pick-up or drop-off." />
            <Step n="2" title="Guided photos & notes" body="Structured steps to capture what matters." />
            <Step n="3" title="Time & location verified" body="Best-effort geo + timestamp attached to the record." />
            <Step n="4" title="Export & share" body="One view both sides can reference when needed." />
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Chip>Peer-to-peer vehicle hosts</Chip>
            <Chip>Small fleets & dealer loaners</Chip>
            <Chip>Shops with courtesy cars</Chip>
            <Chip>Anyone tired of “he said / she said”</Chip>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-12 text-center">
          <div className="text-sm text-slate-300">
            Records are time-locked • Location-verified photos • Designed for dispute prevention • Exportable & shareable
          </div>

          <div className="mt-3 text-xs text-slate-400">
            PROOF — Inspection records designed to reduce disputes
          </div>

          <div className="mt-2 text-xs text-slate-500">
            Developed by <span className="font-semibold text-emerald-400">ZeroHour Systems</span>
          </div>
        </div>
      </section>
    </main>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="text-sm font-semibold text-neutral-900">{title}</div>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600">{children}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
        {n}
      </div>
      <div className="mt-3 text-sm font-semibold text-neutral-900">{title}</div>
      <div className="mt-2 text-sm leading-relaxed text-neutral-600">{body}</div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-sm">
      {children}
    </span>
  );
}
