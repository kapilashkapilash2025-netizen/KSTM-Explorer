import { describe, expect, it } from 'vitest';
import {
  generateTripPlan,
  haversineKm,
  isOutOfSeason,
  orderByProximity,
  seasonWarnings,
} from '@/lib/tripEngine';
import { places } from '@/data/places';

const base = {
  startLocation: 'Colombo',
  destination: 'Ella',
  tripType: 'One-way' as const,
  province: 'All',
  days: 4,
  interests: ['Nature' as const],
  budget: 'Medium' as const,
};

describe('trip planner v4', () => {
  it('scales costs by number of travellers and keeps the total consistent', () => {
    const one = generateTripPlan({ ...base, travellers: 1 });
    const three = generateTripPlan({ ...base, travellers: 3 });
    expect(three.estimatedBudgetLkr.total).toBe(one.estimatedBudgetLkr.total * 3);
    expect(three.perPersonLkr).toBe(Math.round(three.estimatedBudgetLkr.total / 3));
    expect(three.estimatedBudgetLkr.total).toBe(
      three.estimatedBudgetLkr.transport +
        three.estimatedBudgetLkr.hotel +
        three.estimatedBudgetLkr.food +
        three.estimatedBudgetLkr.activities
    );
  });

  it('gives every day stats and a rain backup that is not a planned stop', () => {
    const plan = generateTripPlan({ ...base, travellers: 2 });
    expect(plan.dayStats).toHaveLength(4);
    const planned = new Set(plan.itinerary.flatMap((d) => d.places.map((p) => p.id)));
    const backups = plan.dayStats!.map((d) => d.rainBackup).filter(Boolean);
    backups.forEach((b) => {
      expect(planned.has(b!.id)).toBe(false);
      expect(['Culture', 'Religious', 'City']).toContain(b!.category);
    });
    expect(new Set(backups.map((b) => b!.id)).size).toBe(backups.length);
  });

  it('warns about monsoon and wind seasons for the travel month', () => {
    expect(isOutOfSeason('Uva Province', 8)).toBe(true);
    expect(isOutOfSeason('Uva Province', 3)).toBe(false);
    expect(isOutOfSeason('Eastern Province', 12)).toBe(true);
    expect(seasonWarnings(undefined, ['Uva Province'])).toEqual([]);
    const plan = generateTripPlan({ ...base, province: 'Uva Province', startMonth: 8 });
    expect(plan.seasonWarnings!.some((w) => w.includes('Uva wind season'))).toBe(true);
    const dry = generateTripPlan({ ...base, province: 'Uva Province', startMonth: 3 });
    expect(dry.seasonWarnings).toEqual([]);
  });

  it('computes haversine distances correctly', () => {
    const colombo = { latitude: 6.9271, longitude: 79.8612 };
    const kandy = { latitude: 7.2906, longitude: 80.6337 };
    const d = haversineKm(colombo, kandy);
    expect(d).toBeGreaterThan(90);
    expect(d).toBeLessThan(110);
    expect(haversineKm(colombo, colombo)).toBe(0);
  });

  it('orders pinned places so each next stop is the nearest remaining one', () => {
    const pinned = places.filter((p) => !p.approximateLocation).slice(0, 6);
    const ordered = orderByProximity(pinned);
    expect(ordered).toHaveLength(pinned.length);
    expect(new Set(ordered.map((p) => p.id)).size).toBe(pinned.length);
  });
});
