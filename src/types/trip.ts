export type ConfidenceLevel = 'verified_30d' | 'verified_90d' | 'official_active' | 'conflict' | 'needs_confirmation' | 'closed';

export type DayStatus = 'open' | 'closed' | 'varies' | 'needs_confirmation' | 'conditional';

export type PlaceCategory =
  | 'nature'
  | 'heritage'
  | 'food'
  | 'coffee'
  | 'snack'
  | 'transport'
  | 'rest'
  | 'shopping';

export interface EvidenceRecord {
  fact: string;
  url: string;
  sourceType: 'official' | 'booking_portal' | 'news' | 'maps_review' | 'community' | 'museum' | 'guide';
  publishedDate: string; // "" if undated!
  queriedDate: string; // e.g. "2026-12-09"
  confidence: ConfidenceLevel;
}

export interface PhotoAsset {
  src: string; // relative path like "./images/tasik-cermin-01.jpg"
  caption: string;
  role: 'hero' | 'scene' | 'food' | 'interior' | 'entrance' | 'detail' | 'historic';
  author: string;
  license: string;
  sourceUrl: string;
  sourceDate: string;
  isHistoric?: boolean;
}

export interface MapSubLink {
  label: string;
  query: string;
  placeId?: string;
  note?: string;
}

export interface PlaceItem {
  id: string;
  nameZh: string;
  nameLocal: string;
  branchNote?: string;
  category: PlaceCategory;
  dayIds: string[];
  area: string;
  address: string;
  googleMapsQuery: string;
  googleMapsPlaceId?: string;
  mapLinks?: MapSubLink[];
  extraLinks?: { label: string; url: string }[];
  coords?: { lat: number; lng: number }; // ONLY for public landmarks, NEVER private home!
  phone?: string;
  officialUrl?: string;
  hours: string;
  targetDayLabel: string;
  targetDayStatus: DayStatus;
  statusNote: string;
  priceRange: string;
  durationHint: string;
  verdict: string; // Honest "worth the trip?" one-liner
  summary: string;
  story: string; // Engaging private-tour-guide narrative
  trivia?: string[]; // Cultural legends / fun facts (distinguished from hard facts)
  highlights: string[];
  orderingTips?: string[]; // Food / menu / how locals eat / payment
  practicalTips: string[]; // Entrance, queue, parking, dress code, photo angle
  pros: string[];
  cons: string[];
  risks?: string[];
  conflicts?: string[];
  photos: PhotoAsset[];
  evidence: EvidenceRecord[];
  verificationStatus: ConfidenceLevel;
  lastVerified: string;
  alternativeIds?: string[];
  isMainline: boolean;
}

export interface TimelineBlock {
  id: string;
  timeWindow: string;
  title: string;
  subtitle: string;
  placeId: string;
  priority: 'must' | 'core' | 'flexible' | 'redline' | 'plan_b';
  originalPlanNote?: string; // Preserves user's original plan if adjusted
  adjustmentReason?: string;
  weatherNote?: string;
  transferNote?: string;
  planBIds?: string[];
  planBNote?: string;
  requiresConfirmation?: boolean;
  confirmationPrompt?: string;
}

export interface RouteStopSchematic {
  label: string;
  area: string;
  modeToNext?: string;
  estMinutesToNext?: string;
  note?: string;
}

export interface ActualStop {
  id: string;
  name: string;
  note: string;
  plannedBlockId?: string;
}

export interface DayPlan {
  id: string; // 'day0' | 'day1' | 'day2' | 'day3'
  dayNumber: number;
  date: string; // '2026-12-13'
  weekdayZh: string; // '周日'
  city: string;
  title: string;
  tagline: string;
  heroImage: string;
  heroCaption: string;
  moodColor: string;
  weatherSummary: string;
  paceNote: string;
  keyReminders: string[];
  redlineBanner?: {
    level: 'critical' | 'warning';
    title: string;
    detail: string;
    checklistKey?: string;
  };
  routeSourceNote: string;
  routeSchematic: RouteStopSchematic[];
  actualStops?: ActualStop[]; // Confirmed visits, in actual order.
  blocks: TimelineBlock[];
  alternativesSection: {
    label: string;
    triggerCondition: string;
    placeIds: string[];
    explanation: string;
  }[];
}

export interface ChecklistItem {
  id: string;
  category: 'entry' | 'transport' | 'booking' | 'packing' | 'pickup' | 'customs';
  title: string;
  detail: string;
  deadline: string;
  critical: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

export interface ChangelogEntry {
  date: string;
  placeId?: string;
  originalPlan: string;
  updatedPlan: string;
  reason: string;
  sourceUrl?: string;
}

export interface PublicTripData {
  meta: {
    version: string;
    title: string;
    subtitle: string;
    timezone: string;
    dateRange: string;
    lastVerifiedAt: string;
    publishedAt: string;
    dataScope: 'PUBLIC_SANITIZED';
    privacyNotice: string;
    weatherOutlook: string;
    currencyHint: string;
  };
  pretripChecklist: ChecklistItem[];
  days: DayPlan[];
  places: Record<string, PlaceItem>;
  changelog: ChangelogEntry[];
  unverifiedItems: {
    id: string;
    placeId?: string;
    title: string;
    reason: string;
    howToConfirm: string;
  }[];
  emergencyContacts: {
    label: string;
    number: string;
    note: string;
  }[];
}

export interface LiveAlert {
  id: string;
  level: 'info' | 'warning' | 'critical';
  title: string;
  body: string;
  dayId?: string;
  placeId?: string;
  createdAt: string;
  source: 'manual' | 'github_action' | 'gemini_grounding';
  sourceUrl?: string;
}

export interface PendingSuggestion {
  id: string;
  placeId?: string;
  dayId?: string;
  checkedAt: string;
  summary: string;
  suggestedAction: string;
  confidence: 'high' | 'medium' | 'uncertain';
  sources: { title: string; url: string }[];
  status: 'pending_user_review' | 'dismissed' | 'acknowledged';
}

export interface FlightUpdate {
  code: string;
  date: string;
  from: string;
  to: string;
  checkedAt: string;
  source: { title: string; url: string };
  status?: 'scheduled' | 'on_time' | 'delayed' | 'boarding' | 'departed' | 'landed' | 'cancelled' | 'diverted';
  departureTerminal?: string;
  arrivalTerminal?: string;
  checkInCounter?: string;
  departureGate?: string;
  arrivalGate?: string;
  baggageBelt?: string;
  estimatedDeparture?: string;
  estimatedArrival?: string;
  actualDeparture?: string;
  actualArrival?: string;
}

export interface LiveUpdatesData {
  flightUpdates?: FlightUpdate[];
  version: string;
  updatedAt: string;
  updatedBy: string;
  previousSnapshot?: {
    version: string;
    updatedAt: string;
    alerts: LiveAlert[];
    placeOverrides: Record<string, { status: DayStatus; note: string; updatedAt: string }>;
  };
  alerts: LiveAlert[];
  placeOverrides: Record<string, { status: DayStatus; note: string; updatedAt: string }>;
  pendingSuggestions: PendingSuggestion[];
  lastCloudCheck?: {
    ranAt: string;
    model: string;
    status: 'ok' | 'unverified' | 'skipped_no_key' | 'error';
    summary: string;
  };
}

export interface PrivateOverlayData {
  schemaVersion: string;
  visibility: 'PRIVATE_LOCAL_ONLY';
  owner?: string;
  accommodation?: {
    placeId: string;
    label: string;
    address: string;
    lat: number;
    lng: number;
    mapsUrl: string;
    notes?: string;
  };
  flights?: {
    outbound: {
      flightNo: string;
      airline: string;
      date: string;
      from: string;
      depTime: string;
      to: string;
      arrTime: string;
      cabin: string;
      bookingRef?: string;
    };
    return: {
      flightNo: string;
      airline: string;
      date: string;
      from: string;
      depTime: string;
      to: string;
      arrTime: string;
      cabin: string;
      bookingRef?: string;
    };
  };
  privateSchedules?: {
    day0Pickup?: {
      status: string;
      preferredPoint: string;
      estimatedTime: string;
      driverContact?: string;
      friendContact?: string;
      notes?: string;
    };
    hanChinPetSooBooking?: {
      targetSlot: string;
      status: string;
      confirmationCode?: string;
      entryPin?: string;
    };
    returnBusTicket?: {
      targetDate: string;
      targetDeparture: string;
      status: string;
      operator?: string;
      ticketNo?: string;
    };
  };
}

export interface UserLocalState {
  completedChecklist: Record<string, boolean>;
  blockStates: Record<string, 'default' | 'done' | 'skipped' | 'plan_b'>;
  activePlanBMap: Record<string, string>; // blockId -> chosen placeId
  customNotes: Record<string, string>;
  dismissedSuggestions: Record<string, boolean>;
}
