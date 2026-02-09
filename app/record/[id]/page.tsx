"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

/* ================= TYPES ================= */

type LocationStatus = "unknown" | "allowed" | "denied" | "unavailable";

type LocationBlock = {
  status: LocationStatus;
  lat?: number;
  lon?: number;
  accuracyM?: number;
};

type CapturedPhoto = {
  key: string;
  label: string;
  hint?: string;
  dataUrl?: string;
  capturedAt?: string;
  isBlurry?: boolean;
};

type PerformedBy = "renter" | "owner" | "third_party";

type CaptureBlock = {
  capturedAt: string;
  notes: string;
  location?: LocationBlock;
  photos: CapturedPhoto[];

  // NEW: metadata
  performedBy?: PerformedBy;

  // NEW: intake-only (optional)
  readyForNextUse?: boolean;
  readyTimestamp?: string;
};

type ProofRecord = {
  id: string;
  kind?: "vehicle";
  createdAt?: string;
  source?: { token: string };
  captures?: {
    pickup?: CaptureBlock;
    dropoff?: CaptureBlock;
    intake?: CaptureBlock; // NEW
  };

  // legacy support
  notes?: string;
  location?: LocationBlock;
  photos?: CapturedPhoto[];
};

/* ================= PAGE ================= */

export default function RecordPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();

  const shareMode = search.get("view") === "share";

  const [ready, setReady] = useState(false);
  const [record, setRecord] = useState<ProofRecord | null>(null);

  useEffect(() => {
    const id = params?.id;
    if (!id) return;

    const raw = safeJsonParse<ProofRecord>(localStorage.getItem(`proof_record:${id}`));

    if (!raw) {
      setRecord(null);
      setReady(true);
      return;
    }

    // Normalize legacy record -> captures.pickup
    const normalized: ProofRecord = raw.captures
      ? raw
      : {
          ...raw,
          captures: {
            pickup: {
              capturedAt: raw.createdAt ?? new Date().toISOString(),
              notes: raw.notes ?? "",
              location: raw.location,
              photos: raw.photos ?? [],
              performedBy: "renter",
            },
          },
        };

    setRecord(normalized);
    setReady(true);
  }, [params?.id]);

  const hasPickup = !!record?.captures?.pickup;
  const hasDropoff = !!record?.captures?.dropoff;
  const hasIntake = !!record?.captures?.intake;

  const subtitle = useMemo(() => {
    if (hasPickup && hasDropoff && hasIntake) return "Pick-up, return, and intake captured in one shared record.";
    if (hasPickup && hasDropoff) return "Pick-up and return captured in one shared record.";
    if (hasPickup) return "Pick-up captured. Return can be appended later using the same link.";
    return "Record view";
  }, [hasPickup, hasDropoff, hasIntake]);

  if (!ready) {
    return (
      <main className="min-h-dvh bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading…
      </main>
    );
  }

  if (!record) {
    return (
      <main className="relative min-h-dvh overflow-x-hidden text-neutral-900">
        <Bg />
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Pill>Record</Pill>
                <Pill>Not found</Pill>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
                Inspection record
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base">
                This record isn’t available on this device.
              </p>
            </div>

            {!shareMode && (
              <div className="hidden sm:flex gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
                >
                  Home
                </Link>
                <Link
                  href="/guest"
                  className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
                >
                  Guest
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh overflow-x-hidden text-neutral-900">
      <Bg />

      <div className="mx-auto max-w-5xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>Record</Pill>
              <Pill>Shared reference</Pill>
              {hasPickup && <Pill>Pick-up</Pill>}
              {hasDropoff && <Pill>Return</Pill>}
              {hasIntake && <Pill>Intake</Pill>}
            </div>

            <h1 className="mt-3 text-2xl font-semibold leading-[1.05] tracking-tight text-neutral-900 sm:mt-4 sm:text-4xl">
              Inspection record
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">{subtitle}</p>
          </div>

          {!shareMode && (
            <div className="flex gap-2">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
              >
                Home
              </Link>
              <Link
                href="/guest"
                className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80"
              >
                Guest
              </Link>
            </div>
          )}
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-black/10 bg-[#fbfaf7]/92 shadow-[0_24px_70px_rgba(15,23,42,0.12),0_10px_26px_rgba(15,23,42,0.09)] backdrop-blur-sm sm:mt-8 sm:rounded-[2rem]">
          <div className="px-5 py-5 sm:px-8 sm:py-8">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              <MiniStatCompact label="Time" value="Recorded" />
              <MiniStatCompact label="Location" value="Verified when available" />
              <div className="col-span-2 sm:col-span-1">
                <MiniStatCompact label="Clarity" value="Retake if unusable" />
              </div>
            </div>

            {record.captures?.pickup && (
              <CaptureSection title="Pick-up" subtitle="Captured at pick-up" capture={record.captures.pickup} />
            )}

            {record.captures?.dropoff && (
              <CaptureSection title="Return" subtitle="Captured at return" capture={record.captures.dropoff} />
            )}

            {record.captures?.intake && (
              <CaptureSection
                title="Intake"
                subtitle="Captured at first third-party access after return"
                capture={record.captures.intake}
                showReady
              />
            )}

            {!record.captures?.dropoff && record.captures?.pickup && (
              <div className="mt-6 rounded-2xl border border-black/10 bg-white/55 p-4 text-sm text-neutral-700 shadow-sm">
                <span className="font-semibold text-neutral-900">Return not recorded yet:</span> this link can be used
                again later to capture return and append to the same record.
              </div>
            )}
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

/* ================= SECTIONS ================= */

function CaptureSection({
  title,
  subtitle,
  capture,
  showReady = false,
}: {
  title: string;
  subtitle: string;
  capture: CaptureBlock;
  showReady?: boolean;
}) {
  return (
    <section className="mt-8">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">{title}</h2>
        <span className="text-xs text-neutral-500">{subtitle}</span>
      </div>

      <div className={`mt-4 grid grid-cols-2 gap-2 sm:gap-3 ${showReady ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        <MiniStatCompact label="Captured" value={formatIso(capture.capturedAt)} />
        <MiniStatCompact label="Location" value={locationLabel(capture.location?.status)} />
        <MiniStatCompact label="Completed by" value={performedByLabel(capture.performedBy)} />
        {showReady && (
          <MiniStatCompact
            label="Ready for next use"
            value={
              capture.readyForNextUse
                ? `Yes${capture.readyTimestamp ? ` • ${formatIso(capture.readyTimestamp)}` : ""}`
                : "No"
            }
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {capture.photos.map((p) => (
          <RecordPhoto
            key={p.key}
            label={p.label}
            hint={p.hint ?? ""}
            dataUrl={p.dataUrl}
            isBlurry={!!p.isBlurry}
            capturedAt={p.capturedAt}
          />
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-black/10 bg-white/58 px-4 py-4 shadow-sm">
        <div className="text-[11px] font-medium text-neutral-600">Notes</div>
        <div className="mt-1 text-sm font-semibold text-neutral-900">{capture.notes?.trim() || "None"}</div>
      </div>
    </section>
  );
}

/* ================= UI ================= */

function Bg() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(250,250,249,1)_0%,rgba(245,246,248,1)_48%,rgba(249,249,248,1)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1100px_700px_at_50%_10%,rgba(0,0,0,0.05),transparent_60%)]" />
      <div className="pointer-events-none absolute -top-44 left-1/2 -z-10 h-[560px] w-[980px] -translate-x-1/2 rounded-full blur-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.10)_0%,rgba(59,130,246,0.06)_38%,transparent_72%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(rgba(0,0,0,0.18)_1px,transparent_1px)] [background-size:22px_22px]" />
    </>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-black/10 bg-white/55 px-3 py-1 text-xs font-medium text-neutral-700 shadow-sm">
      {children}
    </span>
  );
}

function MiniStatCompact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white/58 px-4 py-3 shadow-sm">
      <div className="text-[11px] font-medium text-neutral-600">{label}</div>
      <div className="mt-1 text-xs font-semibold text-neutral-900">{value}</div>
    </div>
  );
}

function RecordPhoto({
  label,
  hint,
  dataUrl,
  isBlurry,
  capturedAt,
}: {
  label: string;
  hint: string;
  dataUrl?: string;
  isBlurry: boolean;
  capturedAt?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="relative aspect-[4/3] w-full">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt={label} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-[linear-gradient(135deg,rgba(15,23,42,0.06),rgba(15,23,42,0.02),rgba(16,185,129,0.05))]" />
        )}

        <div className="pointer-events-none absolute inset-0 opacity-[0.10] bg-[linear-gradient(180deg,rgba(255,255,255,0.75)_0%,transparent_60%)]" />

        <div className="absolute left-3 right-3 bottom-3 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-[11px] font-medium text-neutral-800 backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">{label}</span>
            {isBlurry ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Retake
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                Saved
              </span>
            )}
          </div>
          <div className="mt-1 truncate text-[10px] text-neutral-600">
            {hint || (capturedAt ? `Captured ${formatIso(capturedAt)}` : "")}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= HELPERS ================= */

function safeJsonParse<T>(s: string | null): T | null {
  if (!s) return null;
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

function locationLabel(status?: LocationStatus) {
  if (status === "allowed") return "Attached";
  if (status === "denied") return "Denied";
  if (status === "unavailable") return "Unavailable";
  return "Optional";
}

function performedByLabel(performedBy?: PerformedBy) {
  if (performedBy === "owner") return "Owner";
  if (performedBy === "third_party") return "Third Party";
  return "Renter";
}

function formatIso(iso?: string) {
  if (!iso) return "Recorded";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recorded";
  return d.toLocaleString();
}
