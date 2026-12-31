import {
  Place,
  SmartTripPlan,
  PlaceCategory,
  BudgetType,
  TripType,
  Hotel,
  TravelerStyle,
  DayStat,
} from './types';
import { places } from '@/data/places';
import { hotels } from '@/data/hotels';

export interface GenerateTripParams {
  startLocation: string;
  destination: string;
  tripType: TripType;
  province: string;
  days: number;
  interests: PlaceCategory[];
  budget: BudgetType;
  travelerStyle?: TravelerStyle;
  travellers?: number;
  /** 1 = January ... 12 = December. Omit when the travel month is unknown. */
  startMonth?: number;
}

const budgetMultipliers: Record<BudgetType, number> = {
  Low: 0.75,
  Medium: 1,
  Luxury: 1.85,
};

const dailyBaseCost = {
  transport: 7000,
  hotel: 12000,
  food: 5000,
  activities: 4500,
};

/** Categories that suit each traveller style. Used as a scoring boost, never as a hard filter. */
export const STYLE_CATEGORIES: Record<TravelerStyle, PlaceCategory[]> = {
  Solo: ['Culture', 'Adventure', 'Religious'],
  Family: ['Wildlife', 'Beach', 'City', 'Nature'],
  Couple: ['Beach', 'Nature', 'Culture'],
  Budget: ['Religious', 'Culture', 'City'],
  Adventure: ['Adventure', 'Nature', 'Wildlife'],
};

/** Places that still work on a rainy day. */
export const INDOOR_CATEGORIES: PlaceCategory[] = ['Culture', 'Religious', 'City'];

const AVERAGE_DRIVE_KMH = 35;

/**
 * General monsoon and wind guidance by province. These are broad patterns, not forecasts,
 * so the UI labels them as a general guide.
 */
export const SEASON_RULES: { provinces: string[]; months: number[]; message: string }[] = [
  {
    provinces: ['Western Province', 'Southern Province'],
    months: [5, 6, 7, 8, 9],
    message:
      'South-west monsoon (May–Sep): expect rain and rough seas on the west and south coasts. Boat trips and swimming may be cancelled.',
  },
  {
    provinces: ['Central Province', 'Sabaragamuwa Province'],
    months: [5, 6, 7, 8, 9],
    message:
      'South-west monsoon (May–Sep): the hills and wet zone get heavy rain. Plan waterfall and hiking days for drier spells and expect slippery roads.',
  },
  {
    provinces: ['Eastern Province', 'Northern Province'],
    months: [10, 11, 12, 1, 2],
    message:
      'North-east monsoon (Oct–Feb): expect rain and rough seas on the east and north coasts. The east coast is best from April to September.',
  },
  {
    provinces: ['Uva Province'],
    months: [7, 8, 9],
    message:
      'Uva wind season (Jul–Sep): strong winds in Ella and Bandarawela. Ella Rock and other hikes can be hard going.',
  },
];

export function isOutOfSeason(province: string, month?: number): boolean {
  if (!month) return false;
  return SEASON_RULES.some((r) => r.provinces.includes(province) && r.months.includes(month));
}

/** Warnings that apply to the provinces in this plan for the chosen month. */
export function seasonWarnings(month: number | undefined, planProvinces: string[]): string[] {
  if (!month) return [];
  return SEASON_RULES.filter(
    (r) => r.months.includes(month) && r.provinces.some((p) => planProvinces.includes(p))
  ).map((r) => r.message);
}

/** Straight-line distance in km between two pinned places. */
export function haversineKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function pickHotelsForProvince(province: string, budget: BudgetType): Hotel[] {
  const inProvince = hotels.filter((h) => province === 'All' || h.province === province);
  const sorted = [...inProvince];

  if (budget === 'Low') return sorted.filter((h) => h.starRating <= 4).slice(0, 3);
  if (budget === 'Luxury') return sorted.filter((h) => h.starRating >= 5).slice(0, 3);
  return sorted.slice(0, 3);
}

function buildTimings(days: number, tripType: TripType): { travel: string[]; breaks: string[] } {
  const travel = Array.from({ length: days }, (_, i) =>
    `Day ${i + 1}: 08:30 AM departure, main transfer 11:00 AM, local commute 03:30 PM${
      tripType === 'Round-trip' && i === days - 1 ? ', return transfer 06:00 PM' : ''
    }`
  );

  const breaks = Array.from({ length: days }, (_, i) =>
    `Day ${i + 1}: Breakfast 07:30 AM, Lunch 01:00 PM, Tea break 04:30 PM, Dinner 08:00 PM`
  );

  return { travel, breaks };
}

/**
 * Orders places so each day's stops are close together: start at the first (highest-ranked)
 * place, then always go to the nearest unvisited pinned place. Places without a reliable
 * location go at the end.
 */
export function orderByProximity(list: Place[]): Place[] {
  const pinned = list.filter((p) => !p.approximateLocation);
  const loose = list.filter((p) => p.approximateLocation);
  if (pinned.length === 0) return list;

  const remaining = [...pinned];
  const ordered: Place[] = [remaining.shift() as Place];
  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1];
    let best = 0;
    let bestDistance = Infinity;
    remaining.forEach((p, i) => {
      const d = haversineKm(last, p);
      if (d < bestDistance) {
        bestDistance = d;
        best = i;
      }
    });
    ordered.push(remaining.splice(best, 1)[0]);
  }
  return [...ordered, ...loose];
}

function dayDistanceKm(dayPlaces: Place[]): number {
  const pinned = dayPlaces.filter((p) => !p.approximateLocation);
  let total = 0;
  for (let i = 1; i < pinned.length; i++) total += haversineKm(pinned[i - 1], pinned[i]);
  return Math.round(total * 10) / 10;
}

export function generateTripPlan({
  startLocation,
  destination,
  tripType,
  province,
  days,
  interests,
  budget,
  travelerStyle = 'Solo',
  travellers = 1,
  startMonth,
}: GenerateTripParams): SmartTripPlan {
  const month = startMonth && startMonth >= 1 && startMonth <= 12 ? startMonth : undefined;
  const party = Math.max(1, Math.min(10, Math.round(travellers)));
  const styleCategories = STYLE_CATEGORIES[travelerStyle];

  // Score every place: matches the chosen interests (+3), suits the traveller style (+2),
  // and is out of season for the chosen month (-1). Ties keep the original data order.
  const pool = places
    .filter((p) => province === 'All' || p.province === province)
    .map((place, index) => {
      const score =
        (interests.includes(place.category) ? 3 : 0) +
        (styleCategories.includes(place.category) ? 2 : 0) -
        (isOutOfSeason(place.province, month) ? 1 : 0);
      return { place, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.place);

  const placesPerDay = Math.max(2, Math.min(4, Math.floor(pool.length / Math.max(days, 1))));
  const selected = pool.slice(0, placesPerDay * days);
  const ordered = orderByProximity(selected);

  // Rain backups: one indoor-friendly place per day, in the same province, not used elsewhere.
  const used = new Set(selected.map((p) => p.id));
  const itinerary = [];
  const dayStats: DayStat[] = [];

  for (let i = 1; i <= days; i++) {
    const dayPlaces = ordered.slice((i - 1) * placesPerDay, i * placesPerDay);
    const anchor = dayPlaces[0];

    const rainBackup =
      pool.find(
        (p) =>
          INDOOR_CATEGORIES.includes(p.category) &&
          !used.has(p.id) &&
          (!anchor || p.province === anchor.province)
      ) ?? null;
    if (rainBackup) used.add(rainBackup.id);

    const distanceKm = dayDistanceKm(dayPlaces);
    dayStats.push({
      day: i,
      distanceKm,
      driveMinutes: Math.round((distanceKm / AVERAGE_DRIVE_KMH) * 60),
      unpinnedCount: dayPlaces.filter((p) => p.approximateLocation).length,
      rainBackup,
    });

    itinerary.push({
      day: i,
      places: dayPlaces,
      description:
        dayPlaces.length > 0
          ? `Visit ${dayPlaces.map((p) => p.name).join(', ')} with optimized local transfers and flexible photo/rest stops.`
          : 'Leisure buffer day for rest, local market walk, and optional attraction add-ons.',
    });
  }

  const m = budgetMultipliers[budget];
  const transport = Math.round(dailyBaseCost.transport * days * m * party);
  const hotel = Math.round(dailyBaseCost.hotel * days * m * party);
  const food = Math.round(dailyBaseCost.food * days * m * party);
  const activities = Math.round(dailyBaseCost.activities * days * m * party);
  const total = transport + hotel + food + activities;

  const planProvinces = Array.from(new Set(selected.map((p) => p.province)));
  const hotelSuggestions = pickHotelsForProvince(province, budget);
  const nearbyTouristAttractions = pool.slice(0, 8);
  const timings = buildTimings(days, tripType);

  return {
    id: `trip-${Date.now()}`,
    title: `${days}-Day ${destination} Smart Trip`,
    province,
    days,
    interests,
    budget,
    itinerary,
    startLocation,
    destination,
    tripType,
    bestRoute: `${startLocation} -> ${destination}${tripType === 'Round-trip' ? ` -> ${startLocation}` : ''}`,
    travelTimings: timings.travel,
    foodBreakTimings: timings.breaks,
    hotelSuggestions,
    estimatedBudgetLkr: {
      transport,
      hotel,
      food,
      activities,
      total,
    },
    nearbyTouristAttractions,
    aiAssistantSummary:
      `Planned a ${days}-day ${tripType.toLowerCase()} itinerary for ${party} ${party === 1 ? 'traveller' : 'travellers'} ` +
      `(${travelerStyle.toLowerCase()} style) from ${startLocation} to ${destination} with ${budget.toLowerCase()} budget optimization. ` +
      `Stops are grouped by distance to cut driving time, and each day has an indoor backup for rain.`,
    travelerStyle,
    travellers: party,
    startMonth: month,
    dayStats,
    seasonWarnings: seasonWarnings(month, planProvinces),
    totalDistanceKm: Math.round(dayStats.reduce((sum, d) => sum + d.distanceKm, 0) * 10) / 10,
    perPersonLkr: Math.round(total / party),
  };
}
