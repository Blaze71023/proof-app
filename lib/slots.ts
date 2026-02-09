import { AssetType, Slot } from "./types";

/**
 * Phase 1: Vehicle-first defaults.
 * Home supported but secondary.
 */

export const VEHICLE_SLOTS: Slot[] = [
  { key: "front", label: "Front exterior", help: "Full bumper + hood + headlights.", requiredCount: 1 },
  { key: "rear", label: "Rear exterior", help: "Full bumper + trunk + taillights.", requiredCount: 1 },
  { key: "left", label: "Left side", help: "Full side, include wheels.", requiredCount: 1 },
  { key: "right", label: "Right side", help: "Full side, include wheels.", requiredCount: 1 },
  { key: "wheels", label: "Wheels/tires", help: "One clear shot showing tread + rim condition.", requiredCount: 1 },
  { key: "odometer", label: "Odometer", help: "Clear mileage + fuel indicator if possible.", requiredCount: 1 },
  { key: "dash", label: "Dashboard lights", help: "Ignition on if possible; capture warning lights.", requiredCount: 1 },
  { key: "frontSeats", label: "Front seats", help: "Wide interior shot from driver side.", requiredCount: 1 },
  { key: "rearSeats", label: "Rear seats", help: "Wide interior shot from rear door.", requiredCount: 1 },
  { key: "trunk", label: "Trunk/cargo area", help: "Wide shot of cargo area condition.", requiredCount: 1 },
  { key: "roof", label: "Roof (optional)", help: "If accessible, quick overhead shot.", requiredCount: 0 },
];

export const HOME_SLOTS: Slot[] = [
  { key: "entry", label: "Entry / front door", help: "Door, lock, threshold, immediate area.", requiredCount: 1 },
  { key: "living", label: "Living room", help: "Wide shot; include floors/walls.", requiredCount: 1 },
  { key: "kitchen", label: "Kitchen", help: "Counters, sink, appliances area.", requiredCount: 1 },
  { key: "bath", label: "Bathroom", help: "Sink, toilet, shower/tub area.", requiredCount: 1 },
  { key: "beds", label: "Bedrooms", help: "Wide shot of each bedroom.", requiredCount: 1 },
  { key: "floors", label: "Floors (optional)", help: "Any scuffs, stains, damage.", requiredCount: 0 },
];

export function getSlots(type: AssetType): Slot[] {
  return type === "vehicle" ? VEHICLE_SLOTS : HOME_SLOTS;
}
