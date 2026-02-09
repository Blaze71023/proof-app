export type AssetType = "vehicle" | "home";
export type EventKey = "start" | "return";

export type Slot = {
  key: string;
  label: string;
  help?: string;
  requiredCount: number;
};

export type Asset = {
  id: string;
  type: AssetType;
  name: string;
  photoDataUrl?: string;
  startInstructions?: string;
  returnInstructions?: string;
  extensionsAllowed?: boolean; // phase 2
  createdAt: number;
};

export type GuestSubmission = {
  id: string;
  assetId: string;
  assetType: AssetType;
  event: EventKey;

  submittedAt: number;
  location?: { lat: number; lng: number };

  notes: string;
  slotPhotos: Record<string, string[]>;
  extraPhotos: string[];
};

export type ShareTokenPayload = {
  assetId: string;
  event: EventKey;
};
