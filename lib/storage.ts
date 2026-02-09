"use client";

import { Asset, GuestSubmission } from "./types";

const KEY_ASSETS = "proof.assets.v1";
const KEY_RECORDS = "proof.records.v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadAssets(): Asset[] {
  if (typeof window === "undefined") return [];
  return safeParse<Asset[]>(localStorage.getItem(KEY_ASSETS), []);
}

export function saveAssets(assets: Asset[]) {
  localStorage.setItem(KEY_ASSETS, JSON.stringify(assets));
}

export function upsertAsset(asset: Asset) {
  const assets = loadAssets();
  const idx = assets.findIndex((a) => a.id === asset.id);
  if (idx >= 0) assets[idx] = asset;
  else assets.unshift(asset);
  saveAssets(assets);
}

export function deleteAsset(assetId: string) {
  const assets = loadAssets().filter((a) => a.id !== assetId);
  saveAssets(assets);
}

export function loadRecords(): GuestSubmission[] {
  if (typeof window === "undefined") return [];
  return safeParse<GuestSubmission[]>(localStorage.getItem(KEY_RECORDS), []);
}

export function saveRecords(records: GuestSubmission[]) {
  localStorage.setItem(KEY_RECORDS, JSON.stringify(records));
}

export function addRecord(record: GuestSubmission) {
  const records = loadRecords();
  records.unshift(record);
  saveRecords(records);
}

export function getRecord(id: string): GuestSubmission | undefined {
  return loadRecords().find((r) => r.id === id);
}

export function getAsset(assetId: string): Asset | undefined {
  return loadAssets().find((a) => a.id === assetId);
}
