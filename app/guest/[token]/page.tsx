"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type PhotoKey = "ext_left" | "ext_front" | "ext_right" | "int_dash";
type StepKey = "photos" | "notes" | "review";

type CapturedPhoto = {
  key: PhotoKey;
  label: string;
  hint?: string;
  dataUrl?: string;
  capturedAt?: string;
  isBlurry?: boolean;
};

type LocationBlock = {
  status: "unknown" | "allowed" | "denied" | "unavailable";
  lat?: number;
  lon?: number;
  accuracyM?: number;
};

type GuestDraft = {
  token: string;
  createdAt: string;
  updatedAt: string;
  notes: string;
  location?: LocationBlock;
  photos: Record<PhotoKey, CapturedPhoto>;
};

type PerformedBy = "renter" | "owner" | "third_party";
type CaptureType = "pickup" | "dropoff" | "intake";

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
  kind: "vehicle";
  createdAt: string;
  source: { token: string };
  captures: {
    pickup?: CaptureBlock;
    dropoff?: CaptureBlock;
    intake?: CaptureBlock; // NEW
  };
};

// legacy record support (older saved format)
type LegacyRecord = {
  id: string;
  notes?: string;
  location?: LocationBlock;
  photos?: CapturedPhoto[];
  createdAt?: string;
  kind?: "vehicle";
  source?: { token: string };
};

const REQUIRED: Array<{ key: PhotoKey; label: string; hint: string }> = [
  { key: "ext_left", label: "Exterior — Left", hint: "Panels + wheel area" },
  { key: "ext_front", label: "Exterior — Front", hint: "Bumper + lights" },
  { key: "ext_right", label: "Exterior — Right", hint: "Panels + wheel area" },
  { key: "int_dash", label: "Interior — Dash", hint: "Odometer + warnings" },
];

const DRAFT_PREFIX = "proof_guest_draft:";
const TOKEN_BIND_PREFIX = "proof_token_record:";
const RECORD_PREFIX = "proof_record:";

function parseCaptureType(raw: string | null): CaptureType | null {
  if (raw === "pickup" || raw === "dropoff" || raw === "intake") return raw;
  return null;
}

function parsePerformedBy(raw: string | null): PerformedBy {
  if (raw === "owner" || raw === "third_party" || raw === "renter") return raw;
  return "renter";
}

export default function GuestTokenPage() {
  const params = useParams<{ token: string }>();
  const search = useSearchParams();
  const router = useRouter();

  const token = typeof params?.token === "string" ? params.token : "";

  // NEW: control capture via link
  // Example links:
  // /guest/<token>?type=pickup&by=renter
  // /guest/<token>?type=dropoff&by=renter
  // /guest/<token>?type=intake&by=third_party
  const forcedType = parseCaptureType(search.get("type"));
  const performedBy = parsePerformedBy(search.get("by"));

  const [hydrated, setHydrated] = useState(false);
  const storageKey = useMemo(() => `${DRAFT_PREFIX}${token}`, [token]);

  const [draft, setDraft] = useState<GuestDraft | null>(null);
  const [activeStep, setActiveStep] = useState<StepKey>("photos");
  const [busyGeo, setBusyGeo] = useState(false);

  // existing record loaded client-side only
  const [existingRecord, setExistingRecord] = useState<ProofRecord | null>(null);

  // intake-only UI state
  const [readyForNextUse, setReadyForNextUse] = useState(false);

  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!token) return;

    const basePhotos = REQUIRED.reduce((acc, s) => {
      acc[s.key] = { key: s.key, label: s.label, hint: s.hint };
      return acc;
    }, {} as Record<PhotoKey, CapturedPhoto>);

    const now = new Date().toISOString();
    const saved = safeJsonParse<GuestDraft>(localStorage.getItem(storageKey));

    const initial: GuestDraft = saved ?? {
      token,
      createdAt: now,
      updatedAt: now,
      notes: "",
      location: { status: "unknown" },
      photos: basePhotos,
    };

    for (const s of REQUIRED) {
      if (!initial.photos[s.key]) initial.photos[s.key] = { key: s.key, label: s.label, hint: s.hint };
      initial.photos[s.key].label = s.label;
      initial.photos[s.key].hint = s.hint;
    }

    setDraft(initial);
    setHydrated(true);
  }, [token, storageKey]);

  useEffect(() => {
    if (!draft) return;
    localStorage.setItem(storageKey, JSON.stringify(draft));
  }, [draft, storageKey]);

  // record lookup after mount
  useEffect(() => {
    if (!token) return;

    const recordId = localStorage.getItem(`${TOKEN_BIND_PREFIX}${token}`);
    if (!recordId) {
      setExistingRecord(null);
      return;
    }

    const raw = safeJsonParse<ProofRecord | LegacyRecord>(localStorage.getItem(`${RECORD_PREFIX}${recordId}`));
    if (!raw) {
      setExistingRecord(null);
      return;
    }

    // normalize legacy -> captures.pickup
    const normalized: ProofRecord =
      (raw as ProofRecord).captures
        ? (raw as ProofRecord)
        : {
            id: (raw as LegacyRecord).id,
            kind: (raw as LegacyRecord).kind ?? "vehicle",
            createdAt: (raw as LegacyRecord).createdAt ?? new Date().toISOString(),
            source: (raw as LegacyRecord).source ?? { token },
            captures: {
              pickup: {
                capturedAt: (raw as LegacyRecord).createdAt ?? new Date().toISOString(),
                notes: (raw as LegacyRecord).notes ?? "",
                location: (raw as LegacyRecord).location,
                photos: (raw as LegacyRecord).photos ?? [],
                performedBy: "renter",
              },
            },
          };

    setExistingRecord(normalized);
  }, [token]);

  const pickup = existingRecord?.captures?.pickup;
  const dropoff = existingRecord?.captures?.dropoff;
  const intake = existingRecord?.captures?.intake;

  // Decide what capture we are doing *right now*
  const targetType: CaptureType = useMemo(() => {
    if (forcedType) return forcedType;
    // default behavior (backward compatible):
    if (!pickup) return "pickup";
    if (!dropoff) return "dropoff";
    // if pickup + dropoff exist, do intake next (instead of blocking)
    if (!intake) return "intake";
    // if all exist, treat as complete
    return "intake";
  }, [forcedType, pickup, dropoff, intake]);

  // We consider "complete" as pickup+dropoff for rental lifecycle.
  // Intake is extra and may be added later; but if it already exists AND user is trying to do intake again, block overwrite.
  const isRentalComplete = !!pickup && !!dropoff;
  const isAllComplete = !!pickup && !!dropoff && !!intake;

  const progress = useMemo(() => {
    if (!draft) return { done: 0, total: REQUIRED.length, pct: 0, ready: false };
    const done = REQUIRED.filter((s) => !!draft.photos[s.key]?.dataUrl && !draft.photos[s.key]?.isBlurry).length;
    const total = REQUIRED.length;
    const pct = Math.round((done / total) * 100);
    const ready = done === total;
    return { done, total, pct, ready };
  }, [draft]);

  const headerPill = useMemo(() => {
    if (targetType === "pickup") return "Pick-up";
    if (targetType === "dropoff") return "Return";
    return "Intake";
  }, [targetType]);

  const primaryLabel = useMemo(() => {
    // If already exists for the target type, don't overwrite; offer open record
    if (activeStep === "review" && ((targetType === "pickup" && !!pickup) || (targetType === "dropoff" && !!dropoff) || (targetType === "intake" && !!intake))) {
      return "Open Record";
    }

    if (activeStep === "photos") return "Continue";
    if (activeStep === "notes") return "Review";
    return "Complete & Generate Record";
  }, [activeStep, targetType, pickup, dropoff, intake]);

  const primaryDisabled = useMemo(() => {
    if (activeStep === "review") {
      const targetAlreadyExists =
        (targetType === "pickup" && !!pickup) ||
        (targetType === "dropoff" && !!dropoff) ||
        (targetType === "intake" && !!intake);

      if (targetAlreadyExists) return false; // allow open record
      return !progress.ready; // require all photos to save
    }
    return false;
  }, [activeStep, progress.ready, targetType, pickup, dropoff, intake]);

  const onPrimary = () => {
    if (activeStep === "photos") return setActiveStep("notes");
    if (activeStep === "notes") return setActiveStep("review");
    if (!draft) return;

    const bindKey = `${TOKEN_BIND_PREFIX}${token}`;
    const recordId = localStorage.getItem(bindKey) ?? crypto.randomUUID();
    if (!localStorage.getItem(bindKey)) localStorage.setItem(bindKey, recordId);

    const recordKey = `${RECORD_PREFIX}${recordId}`;
    const raw = safeJsonParse<ProofRecord | LegacyRecord>(localStorage.getItem(recordKey));

    const base: ProofRecord =
      raw && (raw as ProofRecord).captures
        ? (raw as ProofRecord)
        : raw
        ? {
            id: (raw as LegacyRecord).id ?? recordId,
            kind: (raw as LegacyRecord).kind ?? "vehicle",
            createdAt: (raw as LegacyRecord).createdAt ?? new Date().toISOString(),
            source: (raw as LegacyRecord).source ?? { token },
            captures: {
              pickup: {
                capturedAt: (raw as LegacyRecord).createdAt ?? new Date().toISOString(),
                notes: (raw as LegacyRecord).notes ?? "",
                location: (raw as LegacyRecord).location,
                photos: (raw as LegacyRecord).photos ?? [],
                performedBy: "renter",
              },
            },
          }
        : {
            id: recordId,
            kind: "vehicle",
            createdAt: new Date().toISOString(),
            source: { token },
            captures: {},
          };

    // If target already exists, do not overwrite — route to record
    if (
      (targetType === "pickup" && !!base.captures.pickup) ||
      (targetType === "dropoff" && !!base.captures.dropoff) ||
      (targetType === "intake" && !!base.captures.intake)
    ) {
      localStorage.setItem(recordKey, JSON.stringify(base));
      setExistingRecord(base);
      router.push(`/record/${recordId}`);
      return;
    }

    // Build capture block
    const capture: CaptureBlock = {
      capturedAt: new Date().toISOString(),
      notes: draft.notes,
      location: draft.location,
      photos: Object.values(draft.photos),
      performedBy,
    };

    if (targetType === "intake") {
      capture.readyForNextUse = !!readyForNextUse;
      if (readyForNextUse) capture.readyTimestamp = new Date().toISOString();
    }

    // Save into correct slot
    if (targetType === "pickup") base.captures.pickup = capture;
    else if (targetType === "dropoff") base.captures.dropoff = capture;
    else base.captures.intake = capture;

    localStorage.setItem(recordKey, JSON.stringify(base));
    setExistingRecord(base);
    router.push(`/record/${recordId}`);
  };

  if (!hydrated) {
    return (
      <main className="min-h-dvh bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading…
      </main>
    );
  }

  if (!draft) return null;

  return (
    <main className="relative min-h-dvh overflow-x-hidden text-neutral-900">
      {/* Background wash */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(250,250,249,1)_0%,rgba(245,246,248,1)_48%,rgba(249,249,248,1)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1100px_700px_at_50%_10%,rgba(0,0,0,0.05),transparent_60%)]" />
      <div className="pointer-events-none absolute -top-44 left-1/2 -z-10 h-[560px] w-[980px] -translate-x-1/2 rounded-full blur-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.10)_0%,rgba(59,130,246,0.06)_38%,transparent_72%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(rgba(0,0,0,0.18)_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 sm:pt-10 sm:pb-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill>Guest</Pill>
              <Pill>Guided capture</Pill>
              <Pill>{headerPill}</Pill>
              <Pill>By: {performedByLabel(performedBy)}</Pill>
              {isAllComplete ? <Pill>Complete</Pill> : isRentalComplete ? <Pill>Rental complete</Pill> : null}
            </div>

            <h1 className="mt-3 text-2xl font-semibold leading-[1.05] tracking-tight text-neutral-900 sm:mt-4 sm:text-4xl">
              Inspection capture
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              Required photos first. Notes optional. Blurry shots get a retake prompt.
            </p>

            {/* No overwrites */}
            {((targetType === "pickup" && !!pickup) || (targetType === "dropoff" && !!dropoff) || (targetType === "intake" && !!intake)) && (
              <p className="mt-3 max-w-2xl text-sm text-neutral-700">
                <span className="font-semibold text-neutral-900">Already saved:</span>{" "}
                this capture type already exists on this device for this token. You can open the record, but you can’t overwrite it.
              </p>
            )}
          </div>

          <div className="hidden sm:block rounded-2xl border border-black/10 bg-white/55 px-4 py-3 shadow-sm">
            <div className="text-[11px] font-medium text-neutral-600">Progress</div>
            <div className="mt-1 flex items-center gap-3">
              <div className="h-2 w-40 overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
                  style={{ width: `${progress.pct}%` }}
                />
              </div>
              <div className="text-xs font-semibold text-neutral-800">
                {progress.done}/{progress.total}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-black/10 bg-[#fbfaf7]/92 shadow-[0_24px_70px_rgba(15,23,42,0.12),0_10px_26px_rgba(15,23,42,0.09)] backdrop-blur-sm sm:mt-8 sm:rounded-[2rem]">
          <div className="px-5 py-5 sm:px-8 sm:py-8">
            <div className="flex flex-wrap gap-2">
              <Tab active={activeStep === "photos"} onClick={() => setActiveStep("photos")}>
                Photos
              </Tab>
              <Tab active={activeStep === "notes"} onClick={() => setActiveStep("notes")}>
                Notes
              </Tab>
              <Tab active={activeStep === "review"} onClick={() => setActiveStep("review")}>
                Review
              </Tab>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-3 sm:gap-3">
              <MiniStatCompact label="Time" value="Recorded" />
              <MiniStatCompact label="Location" value={locationLabel(draft.location?.status)} />
              <div className="col-span-2 sm:col-span-1">
                <MiniStatCompact label="Clarity" value="Retake if unusable" />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
              <details className="rounded-2xl border border-black/10 bg-white/55 px-4 py-3 text-xs text-neutral-700 shadow-sm">
                <summary className="cursor-pointer list-none font-semibold text-neutral-900">
                  Session token <span className="ml-2 font-normal text-neutral-500">(tap to view)</span>
                </summary>
                <div className="mt-2 break-all text-neutral-600">{token}</div>
              </details>

              <div className="flex gap-2">
                <button
                  onClick={() => requestLocation(setDraft, setBusyGeo)}
                  className="flex-1 inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80 disabled:opacity-60 sm:flex-none"
                  disabled={busyGeo}
                >
                  {busyGeo ? "Checking…" : "Attach location"}
                </button>

                <Link
                  href="/guest"
                  className="flex-1 inline-flex items-center justify-center rounded-xl border border-black/15 bg-white/60 px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-white/80 sm:flex-none"
                >
                  Back
                </Link>
              </div>
            </div>

            <div className="mt-6">
              {activeStep === "photos" && (
                <div>
                  {/* Previous pick-up photos (read-only) */}
                  {pickup && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-neutral-900">Previous capture</h2>
                        <span className="text-xs text-neutral-500">Captured at pick-up (read-only)</span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {pickup.photos.map((p) => (
                          <div key={p.key} className="overflow-hidden rounded-2xl border border-black/10 bg-white/60">
                            <div className="aspect-[4/3] w-full">
                              {p.dataUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={p.dataUrl} alt={p.label} className="h-full w-full object-cover opacity-90" />
                              ) : (
                                <div className="h-full w-full bg-neutral-100" />
                              )}
                            </div>
                            <div className="px-3 py-2 text-[11px] text-neutral-700">{p.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-neutral-900">Required photos</h2>
                    <div className="hidden sm:block text-xs text-neutral-500">Tap a slot to capture</div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {REQUIRED.map((s) => {
                      const p = draft.photos[s.key];
                      return (
                        <PhotoSlot
                          key={s.key}
                          label={s.label}
                          hint={s.hint}
                          hasImage={!!p.dataUrl}
                          isBlurry={!!p.isBlurry}
                          dataUrl={p.dataUrl}
                          onPick={() => fileInputsRef.current[s.key]?.click()}
                          onClear={() => {
                            setDraft((d) => {
                              if (!d) return d;
                              const next = cloneDraft(d);
                              next.photos[s.key] = { key: s.key, label: s.label, hint: s.hint };
                              next.updatedAt = new Date().toISOString();
                              return next;
                            });
                          }}
                        >
                          <input
                            ref={(el) => {
                              fileInputsRef.current[s.key] = el;
                            }}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (!file) return;

                              const dataUrl = await fileToDataUrl(file);
                              const capturedAt = new Date().toISOString();
                              const blur = await blurScoreFromDataUrl(dataUrl);

                              setDraft((d) => {
                                if (!d) return d;
                                const next = cloneDraft(d);
                                next.photos[s.key] = {
                                  key: s.key,
                                  label: s.label,
                                  hint: s.hint,
                                  dataUrl,
                                  capturedAt,
                                  isBlurry: blur.isBlurry,
                                };
                                next.updatedAt = new Date().toISOString();
                                return next;
                              });
                            }}
                          />
                        </PhotoSlot>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-2xl border border-black/10 bg-white/55 p-4 text-sm text-neutral-700 shadow-sm">
                    <span className="font-semibold text-neutral-900">Clarity check:</span> if a photo is flagged too blurry,
                    retake it so the record stays usable.
                  </div>
                </div>
              )}

              {activeStep === "notes" && (
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">Notes (optional)</h2>
                  <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                    Keep it factual. Example: “Small scratch on front passenger wheel.”
                  </p>

                  <textarea
                    value={draft.notes}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft((d) => {
                        if (!d) return d;
                        const next = cloneDraft(d);
                        next.notes = v;
                        next.updatedAt = new Date().toISOString();
                        return next;
                      });
                    }}
                    placeholder="Notes…"
                    className="mt-4 min-h-[140px] w-full rounded-2xl border border-black/15 bg-white/70 p-4 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-emerald-400/50"
                  />
                </div>
              )}

              {activeStep === "review" && (
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">Review</h2>
                  <p className="mt-2 text-sm text-neutral-600">Confirm required photos are usable, then generate the record.</p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <ReviewRow label="Required photos" value={`${progress.done}/${progress.total}`} ok={progress.ready} />
                    <ReviewRow label="Notes" value={draft.notes.trim() ? "Added" : "None"} ok={true} />
                    <ReviewRow label="Location" value={locationReviewValue(draft.location?.status)} ok={draft.location?.status !== "unknown"} />
                    <ReviewRow label="Completed by" value={performedByLabel(performedBy)} ok={true} />
                  </div>

                  {targetType === "intake" && (
                    <div className="mt-4 rounded-2xl border border-black/10 bg-white/55 p-4 text-sm text-neutral-700 shadow-sm">
                      <label className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-black/20"
                          checked={readyForNextUse}
                          onChange={(e) => setReadyForNextUse(e.target.checked)}
                        />
                        <span>
                          <span className="font-semibold text-neutral-900">Marked ready for next use</span>
                          <span className="block text-xs text-neutral-600">
                            Optional. Indicates the asset has been cleaned/prepped after intake.
                          </span>
                        </span>
                      </label>
                    </div>
                  )}

                  {!progress.ready && (
                    <div className="mt-4 rounded-2xl border border-black/10 bg-white/55 p-4 text-sm text-neutral-700">
                      <span className="font-semibold text-neutral-900">Missing photos:</span> capture all required slots. If any
                      are flagged blurry, retake them.
                    </div>
                  )}

                  {((targetType === "pickup" && !!pickup) || (targetType === "dropoff" && !!dropoff) || (targetType === "intake" && !!intake)) && (
                    <div className="mt-4 rounded-2xl border border-black/10 bg-white/55 p-4 text-sm text-neutral-700">
                      <span className="font-semibold text-neutral-900">Already saved:</span> open the record instead of overwriting.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-black/5 bg-white/40 px-5 py-4 text-xs text-neutral-600 sm:px-8 sm:py-5">
            Built for disputes: a shared record of what existed at that moment.{" "}
            <span className="text-neutral-500">Time-locked • Location-verified • Shareable</span>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/85 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-neutral-600">
                <span>Progress</span>
                <span className="font-semibold text-neutral-800">
                  {progress.done}/{progress.total}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10">
                <div className="h-full rounded-full bg-emerald-600 transition-[width] duration-300" style={{ width: `${progress.pct}%` }} />
              </div>
              <div className="mt-2 text-[11px] text-neutral-500">Saved locally (client-only)</div>
            </div>

            <button
              onClick={onPrimary}
              disabled={primaryDisabled}
              className="min-w-[140px] rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ----------------- UI ----------------- */

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-black/10 bg-white/55 px-3 py-1 text-xs font-medium text-neutral-700 shadow-sm">
      {children}
    </span>
  );
}

function Tab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={[
        "rounded-full px-4 py-2 text-xs font-semibold transition",
        active
          ? "bg-emerald-600 text-white shadow-[0_10px_22px_rgba(16,185,129,0.22)]"
          : "border border-black/10 bg-white/55 text-neutral-700 hover:bg-white/80",
      ].join(" ")}
    >
      {children}
    </button>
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

function PhotoSlot({
  label,
  hint,
  hasImage,
  dataUrl,
  isBlurry,
  onPick,
  onClear,
  children,
}: {
  label: string;
  hint: string;
  hasImage: boolean;
  dataUrl?: string;
  isBlurry: boolean;
  onPick: () => void;
  onClear: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <button
        onClick={onPick}
        className="relative w-full overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-[0_12px_30px_rgba(15,23,42,0.12)]"
      >
        <div className="pointer-events-none absolute inset-0 opacity-[0.10] bg-[linear-gradient(180deg,rgba(255,255,255,0.75)_0%,transparent_60%)]" />

        <div className="aspect-[4/3] w-full">
          {hasImage && dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataUrl} alt={label} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-[linear-gradient(135deg,rgba(15,23,42,0.06),rgba(15,23,42,0.02),rgba(16,185,129,0.05))]" />
          )}
        </div>

        <div className="absolute inset-3 rounded-xl border border-dashed border-black/15" />

        <div className="absolute left-3 right-3 bottom-3 rounded-xl border border-black/10 bg-white/75 px-3 py-2 text-[11px] font-medium text-neutral-800 backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">{label}</span>
            {hasImage ? (
              isBlurry ? (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">Retake</span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Saved</span>
              )
            ) : (
              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-neutral-700">Add</span>
            )}
          </div>
          <div className="mt-1 truncate text-[10px] text-neutral-600">{hint}</div>
        </div>
      </button>

      {hasImage && (
        <button
          onClick={onClear}
          className="mt-2 w-full rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-white/80"
        >
          Clear
        </button>
      )}

      {children}
    </div>
  );
}

function ReviewRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/58 px-4 py-3 shadow-sm">
      <div>
        <div className="text-[11px] font-medium text-neutral-600">{label}</div>
        <div className="mt-1 text-xs font-semibold text-neutral-900">{value}</div>
      </div>
      <div className={ok ? "text-emerald-700" : "text-amber-800"}>
        <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-[11px] font-semibold">
          {ok ? "OK" : "Needs attention"}
        </span>
      </div>
    </div>
  );
}

/* ----------------- Helpers ----------------- */

function safeJsonParse<T>(s: string | null): T | null {
  if (!s) return null;
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

function cloneDraft(d: GuestDraft): GuestDraft {
  return { ...d, location: d.location ? { ...d.location } : undefined, photos: { ...d.photos } };
}

function locationLabel(status?: LocationBlock["status"]) {
  if (status === "allowed") return "Attached";
  if (status === "denied") return "Denied";
  if (status === "unavailable") return "Unavailable";
  return "Optional";
}

function locationReviewValue(status?: LocationBlock["status"]) {
  if (status === "allowed") return "Attached";
  if (status === "denied") return "Denied";
  if (status === "unavailable") return "Unavailable";
  return "Not requested";
}

function performedByLabel(performedBy: PerformedBy) {
  if (performedBy === "owner") return "Owner";
  if (performedBy === "third_party") return "Third Party";
  return "Renter";
}

async function requestLocation(
  setDraft: React.Dispatch<React.SetStateAction<GuestDraft | null>>,
  setBusy: React.Dispatch<React.SetStateAction<boolean>>
) {
  if (!navigator.geolocation) {
    setDraft((d) => {
      if (!d) return d;
      const next = cloneDraft(d);
      next.location = { status: "unavailable" };
      next.updatedAt = new Date().toISOString();
      return next;
    });
    return;
  }

  setBusy(true);

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setDraft((d) => {
        if (!d) return d;
        const next = cloneDraft(d);
        next.location = {
          status: "allowed",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
        };
        next.updatedAt = new Date().toISOString();
        return next;
      });
      setBusy(false);
    },
    (err) => {
      setDraft((d) => {
        if (!d) return d;
        const next = cloneDraft(d);
        next.location = { status: err.code === err.PERMISSION_DENIED ? "denied" : "unavailable" };
        next.updatedAt = new Date().toISOString();
        return next;
      });
      setBusy(false);
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read error"));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

async function blurScoreFromDataUrl(dataUrl: string): Promise<{ score: number; isBlurry: boolean }> {
  const img = await loadImage(dataUrl);

  const maxW = 320;
  const scale = Math.min(1, maxW / img.width);
  const w = Math.max(80, Math.floor(img.width * scale));
  const h = Math.max(80, Math.floor(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { score: 999, isBlurry: false };

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  let sum = 0;
  let count = 0;

  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 2) {
      const i = (y * w + x) * 4;

      const lum = (idx: number) => {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };

      const l = lum(i - 4);
      const r = lum(i + 4);
      const u = lum(i - w * 4);
      const d = lum(i + w * 4);

      const gx = r - l;
      const gy = d - u;

      const mag = Math.abs(gx) + Math.abs(gy);
      sum += mag;
      count += 1;
    }
  }

  const score = sum / Math.max(1, count);
  const isBlurry = score < 18;
  return { score, isBlurry };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load error"));
    img.src = src;
  });
}
