"use client";

import { Ambient, Button, Hr, Input, SmallLink, SURFACE, TinyPill, TopBar } from "@/components/ui";
import { Asset, AssetType, EventKey } from "@/lib/types";
import { momentLabel } from "@/lib/moments";
import { deleteAsset, loadAssets, loadRecords, upsertAsset } from "@/lib/storage";
import { makeShareToken } from "@/lib/tokens";
import { useEffect, useMemo, useState } from "react";

function uid(prefix = "a") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

async function copy(text: string) {
  await navigator.clipboard.writeText(text);
}

function shareUrl(token: string) {
  return `${window.location.origin}/guest/${token}`;
}

export default function HostPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<AssetType>("vehicle"); // Phase 1 default

  const [startInstructions, setStartInstructions] = useState(
    "Take clear photos in good light. Capture any existing marks, scratches, or interior stains as close-ups."
  );
  const [returnInstructions, setReturnInstructions] = useState(
    "Repeat the same angles. Add close-ups for anything new or questionable. Keep it neutral and clear."
  );

  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setAssets(loadAssets());
  }, []);

  const recordsCountByAsset = useMemo(() => {
    const recs = loadRecords();
    const m = new Map<string, number>();
    for (const r of recs) m.set(r.assetId, (m.get(r.assetId) ?? 0) + 1);
    return m;
  }, [assets.length]);

  const createAsset = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const a: Asset = {
      id: uid("asset"),
      type,
      name: trimmed,
      photoDataUrl: "",
      startInstructions,
      returnInstructions,
      createdAt: Date.now(),
    };

    upsertAsset(a);
    setAssets(loadAssets());
    setName("");
    setCopied(null);
  };

  const removeAsset = (id: string) => {
    deleteAsset(id);
    setAssets(loadAssets());
  };

  const copyLink = async (a: Asset, event: EventKey) => {
    const token = makeShareToken({ assetId: a.id, event });
    const url = shareUrl(token);
    await copy(url);
    setCopied(`${a.id}:${event}`);
    window.setTimeout(() => setCopied(null), 1200);
  };

  return (
    <main className={SURFACE.page}>
      <Ambient />
      <TopBar title="Host" right={<a className="text-xs text-neutral-300 underline decoration-white/20" href="/">Home</a>} />

      <div className={SURFACE.wrap}>
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Create asset */}
          <div className={`${SURFACE.card} p-7`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Create an asset</div>
                <div className="mt-1 text-sm text-neutral-400">
                  Phase 1 focus is vehicles. Homes are supported later.
                </div>
              </div>
              <TinyPill>{type === "vehicle" ? "Vehicle-first" : "Home"}</TinyPill>
            </div>

            <Hr />

            <label className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">Asset type</label>
            <div className="mt-3 flex gap-3">
              <Button variant={type === "vehicle" ? "primary" : "ghost"} onClick={() => setType("vehicle")} type="button">
                Vehicle
              </Button>
              <Button variant={type === "home" ? "primary" : "ghost"} onClick={() => setType("home")} type="button">
                Home
              </Button>
            </div>

            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">Asset name</label>
              <div className="mt-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Example: 2019 Camry SE (Silver)" />
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
                {type === "home" ? "Check-in instructions" : "Pick-up instructions"}
              </label>
              <div className="mt-2">
                <Input value={startInstructions} onChange={(e) => setStartInstructions(e.target.value)} />
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400">
                {type === "home" ? "Check-out instructions" : "Drop-off instructions"}
              </label>
              <div className="mt-2">
                <Input value={returnInstructions} onChange={(e) => setReturnInstructions(e.target.value)} />
              </div>
            </div>

            <div className="mt-7">
              <Button onClick={createAsset} disabled={!name.trim()}>
                Create
              </Button>
            </div>
          </div>

          {/* Assets list */}
          <div className={`${SURFACE.card} p-7`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Assets</div>
                <div className="mt-1 text-sm text-neutral-400">
                  Copy a guest link for Pick-up or Drop-off.
                </div>
              </div>
              <TinyPill>{assets.length} total</TinyPill>
            </div>

            <Hr />

            {assets.length === 0 ? (
              <div className="text-sm text-neutral-400">
                No assets yet. Create one on the left.
              </div>
            ) : (
              <div className="space-y-5">
                {assets.map((a) => {
                  const pick = momentLabel(a.type, "start");
                  const drop = momentLabel(a.type, "return");
                  const rc = recordsCountByAsset.get(a.id) ?? 0;

                  return (
                    <div key={a.id} className={`${SURFACE.cardSoft} p-6`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-base font-semibold">{a.name}</div>
                          <div className="mt-1 text-sm text-neutral-400">
                            {a.type === "vehicle" ? "Vehicle" : "Home"} • {rc} record{rc === 1 ? "" : "s"}
                          </div>
                        </div>
                        <button
                          onClick={() => removeAsset(a.id)}
                          className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-400 hover:text-neutral-200"
                        >
                          Delete
                        </button>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => copyLink(a, "start")}
                        >
                          Copy {pick} link
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => copyLink(a, "return")}
                        >
                          Copy {drop} link
                        </Button>
                      </div>

                      {copied === `${a.id}:start` && (
                        <div className="mt-3 text-xs text-neutral-300">Copied {pick} link.</div>
                      )}
                      {copied === `${a.id}:return` && (
                        <div className="mt-3 text-xs text-neutral-300">Copied {drop} link.</div>
                      )}

                      <div className="mt-4">
                        <SmallLink href={`/guest/${makeShareToken({ assetId: a.id, event: "start" })}`}>
                          Open {pick} walkthrough →
                        </SmallLink>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 text-sm text-neutral-400">
          Tip: Phase 1 validation target is 20–50 serious operators and real dispute wins.
        </div>
      </div>
    </main>
  );
}
