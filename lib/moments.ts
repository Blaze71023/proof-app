import { AssetType, EventKey } from "./types";

export function momentLabel(assetType: AssetType, event: EventKey) {
  if (assetType === "home") return event === "start" ? "Check-in" : "Check-out";
  return event === "start" ? "Pick-up" : "Drop-off";
}

export function momentVerb(assetType: AssetType, event: EventKey) {
  if (assetType === "home") return event === "start" ? "check in" : "check out";
  return event === "start" ? "pick up" : "drop off";
}

export function momentLinkLabel(assetType: AssetType, event: EventKey) {
  return `${momentLabel(assetType, event)} link`;
}
