'use client';

import { directionsUrl } from '@/lib/maps';
import React, { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/common/SectionHeader';
import SriLankaMap from '@/components/places/SriLankaMap';
import { provinces } from '@/data/provinces';
import { places } from '@/data/places';
import { PlaceCategory, SmartTripPlan, TripType, BudgetType, TravelerStyle } from '@/lib/types';
import { generateTripPlan } from '@/lib/tripEngine';
import {
  Calendar,
  MapPin,
  Wallet,
  Check,
  Navigation,
  Share2,
  Save,
  Sparkles,
  UserCircle,
  Route,
  CloudSun,
  Clock3,
  Hotel,
  Car,
  Printer,
  Users,
  Umbrella,
  AlertTriangle,
  Trophy,
  Phone,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import Image from 'next/image';

const interestsList: PlaceCategory[] = ['Nature', 'Beach', 'Culture', 'Wildlife', 'Adventure', 'Religious', 'City'];
const travelerStyles: TravelerStyle[] = ['Solo', 'Family', 'Couple', 'Budget', 'Adventure'];
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const LEVELS = [
  { min: 30, name: 'Island Master' },
  { min: 15, name: 'Trail Blazer' },
  { min: 5, name: 'Explorer' },
  { min: 0, name: 'Beginner Explorer' },
];
const VISITED_KEY = 'visitedPlaces';

interface TripInput {
  startLocation: string;
  destination: string;
  tripType: TripType;
  province: string;
  days: number;
  interests: PlaceCategory[];
  budget: BudgetType;
  travelerStyle: TravelerStyle;
  travellers: number;
  startMonth: number;
}

const placeById = new Map(places.map((p) => [p.id, p]));

function buildPlan(input: TripInput): SmartTripPlan {
  return generateTripPlan(input);
}

export default function TripPlannerPage() {
  const { t } = useLanguage();

  const [startLocation, setStartLocation] = useState('Colombo');
  const [destination, setDestination] = useState('Kandy');
  const [tripType, setTripType] = useState<TripType>('Round-trip');
  const [province, setProvince] = useState<string>('Central Province');
  const [days, setDays] = useState<number>(5);
  const [selectedInterests, setSelectedInterests] = useState<PlaceCategory[]>(['Culture', 'Nature']);
  const [budget, setBudget] = useState<BudgetType>('Medium');
  const [travelerStyle, setTravelerStyle] = useState<TravelerStyle>('Solo');
  const [travellers, setTravellers] = useState<number>(1);
  const [startMonth, setStartMonth] = useState<number>(() => new Date().getMonth() + 1);

  const [generatedPlan, setGeneratedPlan] = useState<SmartTripPlan | null>(null);
  const tripPlaces = useMemo(
    () => (generatedPlan ? generatedPlan.itinerary.flatMap((d) => d.places) : []),
    [generatedPlan]
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);
  const [usdRate, setUsdRate] = useState<number>(300);
  const [eurRate, setEurRate] = useState<number>(330);

  const currentInput: TripInput = {
    startLocation,
    destination,
    tripType,
    province,
    days,
    interests: selectedInterests,
    budget,
    travelerStyle,
    travellers,
    startMonth,
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoggedIn(!!localStorage.getItem('userSession'));
    try {
      const stored = JSON.parse(localStorage.getItem(VISITED_KEY) || '[]');
      if (Array.isArray(stored)) setVisitedIds(stored.filter((id) => typeof id === 'string'));
    } catch {
      setVisitedIds([]);
    }

    // Open a shared plan: the link carries only the trip inputs, and the plan is rebuilt from them.
    const shared = new URLSearchParams(window.location.search).get('plan');
    if (shared) {
      try {
        const input = JSON.parse(shared) as Partial<TripInput>;
        const restored: TripInput = {
          startLocation: String(input.startLocation ?? 'Colombo'),
          destination: String(input.destination ?? 'Kandy'),
          tripType: input.tripType === 'One-way' ? 'One-way' : 'Round-trip',
          province: String(input.province ?? 'All'),
          days: Math.min(14, Math.max(1, Number(input.days) || 5)),
          interests: Array.isArray(input.interests)
            ? (input.interests.filter((i) => interestsList.includes(i)) as PlaceCategory[])
            : [],
          budget: (['Low', 'Medium', 'Luxury'] as BudgetType[]).includes(input.budget as BudgetType)
            ? (input.budget as BudgetType)
            : 'Medium',
          travelerStyle: travelerStyles.includes(input.travelerStyle as TravelerStyle)
            ? (input.travelerStyle as TravelerStyle)
            : 'Solo',
          travellers: Math.min(10, Math.max(1, Number(input.travellers) || 1)),
          startMonth: Math.min(12, Math.max(1, Number(input.startMonth) || new Date().getMonth() + 1)),
        };
        setStartLocation(restored.startLocation);
        setDestination(restored.destination);
        setTripType(restored.tripType);
        setProvince(restored.province);
        setDays(restored.days);
        setSelectedInterests(restored.interests);
        setBudget(restored.budget);
        setTravelerStyle(restored.travelerStyle);
        setTravellers(restored.travellers);
        setStartMonth(restored.startMonth);
        setGeneratedPlan(buildPlan(restored));
      } catch {
        // A damaged link is ignored; the planner opens normally.
      }
    }
  }, []);

  const [weatherText, setWeatherText] = useState('Checking weather...');
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=7.8731&longitude=80.7718&current=temperature_2m,weather_code'
        );
        const data = await res.json();
        const temp = data?.current?.temperature_2m;
        if (typeof temp === 'number') {
          setWeatherText(`Sri Lanka avg now: ${temp.toFixed(1)}°C`);
        } else {
          setWeatherText('Weather data temporarily unavailable');
        }
      } catch {
        setWeatherText('Weather data temporarily unavailable');
      }
    };

    fetchWeather();
  }, []);

  const toggleInterest = (interest: PlaceCategory) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setIsSaved(false);

    setTimeout(() => {
      setGeneratedPlan(buildPlan(currentInput));
      setIsGenerating(false);
    }, 1300);
  };

  const handleSavePlan = () => {
    if (!generatedPlan) return;
    if (!isLoggedIn) {
      alert('Please login to save trip plans.');
      return;
    }

    const savedPlans = JSON.parse(localStorage.getItem('savedTrips') || '[]');
    localStorage.setItem('savedTrips', JSON.stringify([...savedPlans, generatedPlan]));
    setIsSaved(true);
    window.dispatchEvent(new Event('tripsUpdated'));
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}?plan=${encodeURIComponent(
      JSON.stringify(currentInput)
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      window.prompt('Copy this link to share your plan:', url);
    }
  };

  const toggleVisited = (id: string) => {
    setVisitedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id];
      localStorage.setItem(VISITED_KEY, JSON.stringify(next));
      return next;
    });
  };

  const openDirections = (place: { name: string; district: string }) => {
    window.open(directionsUrl(place), '_blank', 'noopener,noreferrer');
  };

  const quickBudget = useMemo(() => {
    if (!generatedPlan) return null;
    return generatedPlan.estimatedBudgetLkr;
  }, [generatedPlan]);

  const visitedPlaces = useMemo(
    () => visitedIds.map((id) => placeById.get(id)).filter((p): p is (typeof places)[number] => !!p),
    [visitedIds]
  );
  const countWhere = (test: (p: (typeof places)[number]) => boolean) => visitedPlaces.filter(test).length;
  const badges = [
    { label: 'First Stop', hint: 'Visit 1 place', earned: visitedPlaces.length >= 1 },
    { label: 'Beach Lover', hint: 'Visit 5 beaches', earned: countWhere((p) => p.category === 'Beach') >= 5 },
    { label: 'Culture Seeker', hint: 'Visit 5 culture or temple sites', earned: countWhere((p) => p.category === 'Culture' || p.category === 'Religious') >= 5 },
    { label: 'Wildlife Spotter', hint: 'Visit 3 wildlife parks', earned: countWhere((p) => p.category === 'Wildlife') >= 3 },
    { label: 'Hill Country Hiker', hint: 'Visit 5 Central Province places', earned: countWhere((p) => p.province === 'Central Province') >= 5 },
  ];
  const level = LEVELS.find((l) => visitedPlaces.length >= l.min) ?? LEVELS[LEVELS.length - 1];
  const nextLevel = [...LEVELS].reverse().find((l) => l.min > visitedPlaces.length);
  const levelProgress = nextLevel
    ? Math.round(((visitedPlaces.length - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  const planVisited = generatedPlan ? tripPlaces.filter((p) => visitedIds.includes(p.id)).length : 0;
  const planStops = tripPlaces.length;
  const planProgress = planStops ? Math.round((planVisited / planStops) * 100) : 0;

  const total = quickBudget?.total ?? 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
      <div className="no-print">
        <SectionHeader
          title={t('tripPlanner')}
          subtitle="Plan start-to-finish trips with smart routing, rain plans, seasonal guidance, hotels and a live map."
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
        <div className="xl:col-span-1 space-y-6 no-print">
          <div className="bg-card p-6 rounded-3xl shadow-sm border border-border">
            {!isLoggedIn && (
              <div className="mb-6 p-4 bg-primary-50 border border-primary-100 rounded-2xl flex items-start gap-3">
                <UserCircle className="w-5 h-5 text-primary-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-primary-900">Login Recommended</h4>
                  <p className="text-xs text-primary-700 mt-1 mb-2">Login to save generated plans and sync future trip drafts.</p>
                  <Link href="/login" className="text-xs font-bold text-primary-700 hover:underline">Go to Login</Link>
                </div>
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">Start Location</label>
                <input
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="e.g. Colombo"
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">Destination</label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Ella"
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-foreground mb-2 block">Trip Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['One-way', 'Round-trip'] as TripType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setTripType(type)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                        tripType === type
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-card border-border text-muted-foreground hover:border-primary-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                    <Users className="w-4 h-4 text-primary-700" /> Travellers
                  </label>
                  <select
                    value={travellers}
                    onChange={(e) => setTravellers(parseInt(e.target.value, 10))}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary-500"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                    <Calendar className="w-4 h-4 text-primary-700" /> Travel Month
                  </label>
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(parseInt(e.target.value, 10))}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary-500"
                  >
                    {monthNames.map((name, i) => (
                      <option key={name} value={i + 1}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                  <MapPin className="w-4 h-4 text-primary-700" /> Region Focus
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary-500"
                >
                  <option value="All">All of Sri Lanka</option>
                  {provinces.map((p) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                  <Calendar className="w-4 h-4 text-primary-700" /> Travel Days
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="14"
                    value={days}
                    onChange={(e) => setDays(parseInt(e.target.value, 10))}
                    className="flex-1 accent-primary-600"
                  />
                  <span className="w-12 text-center font-bold text-foreground bg-muted py-1.5 rounded-lg border border-border">{days}</span>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                  <Users className="w-4 h-4 text-primary-700" /> Traveller Style
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {travelerStyles.map((style) => (
                    <button
                      key={style}
                      onClick={() => setTravelerStyle(style)}
                      className={`py-2 rounded-xl text-sm font-medium border ${
                        travelerStyle === style
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-card border-border text-muted-foreground hover:border-primary-300'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                  <Sparkles className="w-4 h-4 text-primary-700" /> Interests
                </label>
                <div className="flex flex-wrap gap-2">
                  {interestsList.map((interest) => (
                    <button
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                        selectedInterests.includes(interest)
                          ? 'bg-primary-50 border-primary-300 text-primary-700'
                          : 'bg-card border-border text-muted-foreground hover:border-primary-300'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                  <Wallet className="w-4 h-4 text-primary-700" /> Budget Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Low', 'Medium', 'Luxury'] as BudgetType[]).map((b) => (
                    <button
                      key={b}
                      onClick={() => setBudget(b)}
                      className={`py-2 rounded-xl text-sm font-medium border ${
                        budget === b
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-card border-border text-muted-foreground hover:border-primary-300'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full mt-8 bg-gradient-primary hover:opacity-90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70"
            >
              {isGenerating ? 'Generating...' : 'Generate AI Trip Plan'}
            </button>
          </div>

          <div className="bg-card p-5 rounded-3xl border border-border shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-primary-700" /> Live Conditions
              </h3>
            </div>
            <p className="text-sm text-muted-foreground">{weatherText}</p>
            <a href="https://www.meteo.gov.lk" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary-700 hover:underline">
              Official forecast: Department of Meteorology
            </a>
          </div>

          <div className="bg-card p-5 rounded-3xl border border-border shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Trophy className="w-4 h-4 text-primary-700" /> Explorer Level
              </h3>
              <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2 py-1 rounded-full">{level.name}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {visitedPlaces.length} places visited{nextLevel ? ` · ${nextLevel.min - visitedPlaces.length} more to ${nextLevel.name}` : ' · top level reached'}
            </p>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-gradient-primary transition-all" style={{ width: `${levelProgress}%` }} />
            </div>
            <div className="grid grid-cols-1 gap-2 pt-1">
              {badges.map((b) => (
                <div key={b.label} className={`flex items-center justify-between text-xs rounded-xl px-3 py-2 border ${b.earned ? 'border-primary-300 bg-primary-50 text-primary-800' : 'border-border bg-muted text-muted-foreground'}`}>
                  <span className="font-semibold">{b.label}</span>
                  <span>{b.earned ? 'Earned' : b.hint}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Route className="w-4 h-4 text-primary-700" /> Trip Map
              </h3>
              <span className="text-xs text-muted-foreground">OpenStreetMap</span>
            </div>
            <div className="h-[340px] sm:h-[420px] w-full">
              <SriLankaMap className="h-full min-h-0 border-0 rounded-none shadow-none" places={tripPlaces} />
            </div>
            {!generatedPlan && (
              <p className="text-xs text-muted-foreground px-4 py-3">Generate a plan to see its stops on the map.</p>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!generatedPlan && !isGenerating ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-[320px] flex flex-col items-center justify-center bg-muted border border-dashed border-border rounded-3xl p-8 text-center"
              >
                <Sparkles className="w-10 h-10 text-primary-300 mb-3" />
                <h3 className="text-xl font-bold text-foreground mb-2">AI assistant is ready</h3>
                <p className="text-muted-foreground max-w-md">Fill your trip inputs and generate a complete smart plan with route, rain plans, timings, hotels and cost estimates.</p>
              </motion.div>
            ) : isGenerating ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="min-h-[320px] flex flex-col items-center justify-center bg-card border border-border rounded-3xl p-8 text-center"
              >
                <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-6" />
                <h3 className="text-lg font-bold text-foreground">Building your smart itinerary...</h3>
                <p className="text-sm text-muted-foreground mt-2">Grouping stops by distance, adding rain plans and checking the season.</p>
              </motion.div>
            ) : (
              generatedPlan && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="bg-card border border-border shadow-sm rounded-3xl overflow-hidden">
                    <div className="bg-gradient-primary p-6 text-white flex flex-col sm:flex-row justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold mb-1">{generatedPlan.title}</h2>
                        <p className="text-sm text-white">{generatedPlan.bestRoute}</p>
                        <p className="text-xs text-white/90 mt-2">
                          {generatedPlan.travellers} {generatedPlan.travellers === 1 ? 'traveller' : 'travellers'} · {generatedPlan.travelerStyle} style
                          {generatedPlan.startMonth ? ` · ${monthNames[generatedPlan.startMonth - 1]}` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 no-print">
                        <button onClick={handleShare} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-3 py-2 rounded-xl text-sm">
                          {linkCopied ? <><Check className="w-4 h-4" /> Link copied</> : <><Share2 className="w-4 h-4" /> Share</>}
                        </button>
                        <button onClick={() => window.print()} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-3 py-2 rounded-xl text-sm">
                          <Printer className="w-4 h-4" /> Print
                        </button>
                        <button
                          onClick={handleSavePlan}
                          disabled={isSaved}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${isSaved ? 'bg-green-500 text-white' : 'bg-card text-primary-800'}`}
                        >
                          {isSaved ? <><Check className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save</>}
                        </button>
                      </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="bg-muted rounded-2xl p-4 border border-border">
                        <p className="text-muted-foreground">Total driving</p>
                        <p className="font-bold text-foreground text-lg">{generatedPlan.totalDistanceKm ?? 0} km</p>
                      </div>
                      <div className="bg-muted rounded-2xl p-4 border border-border">
                        <p className="text-muted-foreground">Stops planned</p>
                        <p className="font-bold text-foreground text-lg">{planStops}</p>
                      </div>
                      <div className="bg-muted rounded-2xl p-4 border border-border">
                        <p className="text-muted-foreground">Your progress</p>
                        <p className="font-bold text-foreground text-lg">{planVisited} / {planStops} visited</p>
                        <div className="h-1.5 bg-card rounded-full overflow-hidden mt-2">
                          <div className="h-full bg-gradient-primary transition-all" style={{ width: `${planProgress}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                      <div className="bg-primary-50 rounded-2xl p-4 border border-primary-100">
                        <h4 className="font-bold text-primary-900 mb-2 flex items-center gap-2"><Clock3 className="w-4 h-4" /> Travel Timings</h4>
                        <ul className="space-y-1 text-primary-800">
                          {generatedPlan.travelTimings.map((tLine, i) => <li key={i}>{tLine}</li>)}
                        </ul>
                      </div>

                      <div className="bg-primary-50 rounded-2xl p-4 border border-primary-100">
                        <h4 className="font-bold text-primary-900 mb-2">Food / Rest Breaks</h4>
                        <ul className="space-y-1 text-primary-800">
                          {generatedPlan.foodBreakTimings.map((tLine, i) => <li key={i}>{tLine}</li>)}
                        </ul>
                      </div>

                      <div className="bg-muted rounded-2xl p-4 border border-border md:col-span-2">
                        <h4 className="font-bold text-foreground mb-2 flex items-center gap-2"><Car className="w-4 h-4 text-primary-700" /> AI Travel Assistant</h4>
                        <p className="text-foreground">{generatedPlan.aiAssistantSummary}</p>
                      </div>
                    </div>
                  </div>

                  {generatedPlan.seasonWarnings && generatedPlan.seasonWarnings.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6">
                      <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Season Warnings</h3>
                      <ul className="space-y-2 text-sm text-amber-900">
                        {generatedPlan.seasonWarnings.map((w) => <li key={w}>• {w}</li>)}
                      </ul>
                      <p className="text-xs text-amber-800 mt-3">
                        This is a general monsoon guide, not a forecast. Check the Department of Meteorology before you travel.
                      </p>
                    </div>
                  )}

                  <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
                    <h3 className="font-bold text-foreground mb-4">Day by Day</h3>
                    <div className="space-y-5">
                      {generatedPlan.itinerary.map((day) => {
                        const stat = generatedPlan.dayStats?.find((s) => s.day === day.day);
                        return (
                          <div key={day.day} className="bg-muted border border-border rounded-2xl p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <h4 className="font-bold text-foreground">Day {day.day}</h4>
                              {stat && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Car className="w-3 h-3" />
                                  {stat.distanceKm > 0
                                    ? `${stat.distanceKm} km · about ${stat.driveMinutes} min driving`
                                    : 'No long drives'}
                                </span>
                              )}
                            </div>

                            {day.places.length === 0 ? (
                              <p className="text-sm text-muted-foreground">{day.description}</p>
                            ) : (
                              <ul className="space-y-2">
                                {day.places.map((place) => {
                                  const done = visitedIds.includes(place.id);
                                  return (
                                    <li key={place.id} className="flex items-center gap-3 bg-card border border-border rounded-xl p-2">
                                      <button
                                        onClick={() => toggleVisited(place.id)}
                                        aria-label={done ? `Mark ${place.name} as not visited` : `Mark ${place.name} as visited`}
                                        className={`w-7 h-7 shrink-0 rounded-full border flex items-center justify-center ${done ? 'bg-primary-600 border-primary-600 text-white' : 'border-border text-transparent hover:border-primary-400'}`}
                                      >
                                        <Check className="w-4 h-4" />
                                      </button>
                                      <Image src={place.image} alt={place.name} width={48} height={48} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                                      <div className="min-w-0 flex-1">
                                        <p className={`font-semibold text-sm truncate ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{place.name}</p>
                                        <p className="text-xs text-muted-foreground truncate">{place.district}{place.approximateLocation ? ' · location approximate' : ''}</p>
                                      </div>
                                      <button onClick={() => openDirections(place)} className="text-xs font-semibold text-primary-700 inline-flex items-center gap-1 shrink-0 no-print">
                                        <Navigation className="w-3 h-3" /> Directions
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}

                            {stat?.rainBackup && (
                              <div className="mt-3 flex items-center gap-2 text-xs text-primary-800 bg-primary-50 border border-primary-100 rounded-xl px-3 py-2">
                                <Umbrella className="w-4 h-4 shrink-0" />
                                <span className="flex-1">Rain plan: <strong>{stat.rainBackup.name}</strong> ({stat.rainBackup.district})</span>
                                <button onClick={() => openDirections(stat.rainBackup!)} className="font-semibold text-primary-700 no-print">Directions</button>
                              </div>
                            )}
                            {stat && stat.unpinnedCount > 0 && (
                              <p className="text-[11px] text-muted-foreground mt-2">
                                {stat.unpinnedCount} stop(s) have approximate locations. Check Directions before you go.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground no-print">
                      <Phone className="w-3 h-3" />
                      <Link href="/emergency" className="font-semibold text-primary-700 hover:underline">Emergency numbers</Link>
                    </div>
                  </div>

                  {quickBudget && (
                    <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
                      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                        <h3 className="font-bold text-foreground">Budget Estimation (LKR)</h3>
                        {generatedPlan.perPersonLkr !== undefined && (
                          <span className="text-xs text-muted-foreground">
                            About LKR {generatedPlan.perPersonLkr.toLocaleString()} per person
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                        <div className="bg-muted rounded-xl p-3"><p className="text-muted-foreground">Transport</p><p className="font-bold">{quickBudget.transport.toLocaleString()}</p></div>
                        <div className="bg-muted rounded-xl p-3"><p className="text-muted-foreground">Hotel</p><p className="font-bold">{quickBudget.hotel.toLocaleString()}</p></div>
                        <div className="bg-muted rounded-xl p-3"><p className="text-muted-foreground">Food</p><p className="font-bold">{quickBudget.food.toLocaleString()}</p></div>
                        <div className="bg-muted rounded-xl p-3"><p className="text-muted-foreground">Activities</p><p className="font-bold">{quickBudget.activities.toLocaleString()}</p></div>
                        <div className="bg-primary-50 rounded-xl p-3 border border-primary-200"><p className="text-primary-700">Total</p><p className="font-bold text-primary-900">{total.toLocaleString()}</p></div>
                      </div>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm no-print">
                        <label className="flex items-center justify-between gap-3 bg-muted rounded-xl p-3">
                          <span className="text-muted-foreground">LKR per USD</span>
                          <input type="number" min={1} value={usdRate} onChange={(e) => setUsdRate(Math.max(1, Number(e.target.value) || 1))} className="w-24 px-2 py-1 rounded-lg bg-card border border-border text-right" />
                        </label>
                        <label className="flex items-center justify-between gap-3 bg-muted rounded-xl p-3">
                          <span className="text-muted-foreground">LKR per EUR</span>
                          <input type="number" min={1} value={eurRate} onChange={(e) => setEurRate(Math.max(1, Number(e.target.value) || 1))} className="w-24 px-2 py-1 rounded-lg bg-card border border-border text-right" />
                        </label>
                      </div>
                      <p className="text-sm text-foreground mt-3">
                        About <strong>USD {Math.round(total / usdRate).toLocaleString()}</strong> or <strong>EUR {Math.round(total / eurRate).toLocaleString()}</strong>. Rates are your own estimate; update them to today&apos;s rate.
                      </p>
                    </div>
                  )}

                  <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
                    <h3 className="font-bold text-foreground mb-4 flex items-center gap-2"><Hotel className="w-4 h-4 text-primary-700" /> Hotel Suggestions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {generatedPlan.hotelSuggestions.map((h) => (
                        <div key={h.id} className="bg-muted border border-border rounded-2xl p-4">
                          <p className="font-bold text-foreground">{h.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{h.district} · {h.starRating}-star · {h.priceRange}</p>
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{h.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
                    <h3 className="font-bold text-foreground mb-4">Nearby Tourist Attractions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {generatedPlan.nearbyTouristAttractions.slice(0, 6).map((place) => (
                        <div key={place.id} className="bg-muted border border-border rounded-2xl p-3 flex gap-3">
                          <Image src={place.image} alt={place.name} width={64} height={64} className="w-16 h-16 rounded-lg object-cover" />
                          <div>
                            <p className="font-semibold text-foreground text-sm">{place.name}</p>
                            <p className="text-xs text-muted-foreground">{place.district}</p>
                            <button onClick={() => openDirections(place)} className="text-xs font-semibold text-primary-700 mt-1 inline-flex items-center gap-1 no-print">
                              <Navigation className="w-3 h-3" /> Directions
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
