'use client';

import SectionHeader from '@/components/common/SectionHeader';
import { ExternalLink, TrainFront, Bus, Ticket, AlertTriangle, ShieldCheck, Globe } from 'lucide-react';

type Badge = 'Official' | 'Operator' | 'Third party';

const badgeStyle: Record<Badge, string> = {
  Official: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Operator: 'bg-primary-100 text-primary-800 border-primary-200',
  'Third party': 'bg-amber-100 text-amber-800 border-amber-200',
};

function Card({
  title,
  subtitle,
  text,
  href,
  label,
  badge,
  footnote,
}: {
  title: string;
  subtitle?: string;
  text: string;
  href: string;
  label: string;
  badge: Badge;
  footnote?: string;
}) {
  return (
    <div className="group relative bg-muted border border-border rounded-2xl p-5 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-lg hover:border-primary-300">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h3 className="font-bold text-foreground leading-tight">{title}</h3>
          {subtitle && <p className="text-xs font-semibold text-primary-700 mt-1">{subtitle}</p>}
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full border shrink-0 ${badgeStyle[badge]}`}>
          {badge}
        </span>
      </div>
      <p className="text-sm text-muted-foreground flex-1">{text}</p>
      {footnote && <p className="text-xs text-muted-foreground/90 mt-3 italic">{footnote}</p>}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center justify-center gap-2 bg-gradient-primary hover:opacity-90 text-white font-bold py-2.5 rounded-xl text-sm"
      >
        <ExternalLink className="w-4 h-4" /> {label}
      </a>
    </div>
  );
}

const railLinks = [
  {
    title: 'Seat reservation',
    text: 'Reserve train seats online. Your confirmed e-ticket is emailed after payment.',
    href: 'https://seatreservation.railway.gov.lk',
    label: 'Reserve a seat',
    badge: 'Official' as Badge,
  },
  {
    title: 'Sri Lanka Railways',
    text: 'Timetables, route notices and current fares. Check here before you travel.',
    href: 'https://www.railway.gov.lk',
    label: 'Open railway site',
    badge: 'Official' as Badge,
  },
];

const busLinks = [
  {
    title: 'National Transport Commission',
    text: 'Approved bus fare structures and notices. Use this to check the correct AC or expressway fare.',
    href: 'https://www.ntc.gov.lk',
    label: 'Check approved fares',
    badge: 'Official' as Badge,
  },
];

const operators = [
  {
    name: 'Rathna Tours & Travels',
    subtitle: 'Day tours, multi-day tours and transport',
    text: 'Operating since 1998, with day and multi-day tours, including Kandy trips. Their website lists the tour options and prices.',
    href: 'https://rathnatours.lk/',
    label: 'Visit Rathna Tours',
    badge: 'Operator' as Badge,
    footnote: 'Website as listed on their own page. Confirm prices with the company.',
  },
  {
    name: 'Rathna Travels',
    subtitle: 'Bus seat booking, Jaffna, Vavuniya, Mannar and Mullaitivu to Colombo',
    text: 'Founded in Vavuniya. Online bus seat booking with instant confirmation. Phone bookings are also available.',
    href: 'https://www.rathnatravels.lk/',
    label: 'Book bus seats',
    badge: 'Operator' as Badge,
    footnote: 'Official website of Rathna Travels.',
  },
  {
    name: 'Lakpura Leisure',
    subtitle: 'Intercity transfers, private and shared',
    text: 'Ground transfers between tourist towns, including Colombo to Kandy in about 3 hours. The company says it is approved by the Sri Lanka Tourism Development Authority.',
    href: 'https://www.lakpura.com/pages/intercity-transfers',
    label: 'Book on Lakpura',
    badge: 'Operator' as Badge,
  },
  {
    name: 'Ella Excursions Tours',
    subtitle: 'Minivan transfers and train tickets',
    text: 'Ella-based shared and private minivans to Colombo, Kandy and Nuwara Eliya. It also sells train tickets, such as Ella to Kandy.',
    href: 'https://www.bookaway.com/suppliers/ella-excursions-tours',
    label: 'Book on Bookaway',
    badge: 'Third party' as Badge,
  },
  {
    name: 'Tuktukdude Leisure',
    subtitle: 'Minivan transfers',
    text: 'Covers Kandy, Ella, Colombo, Sigiriya and Mirissa. Kandy to Ella minivans are listed from about US$38.',
    href: 'https://www.bookaway.com/suppliers/tuktukdude-leisure',
    label: 'Book on Bookaway',
    badge: 'Third party' as Badge,
  },
  {
    name: 'Sri Lanka Bus Service',
    subtitle: 'Intercity buses',
    text: 'Buses between towns including Colombo, Kandy and Ella, with online reservation. Reviewers quote about US$9 to US$15, and say cash fares can be cheaper.',
    href: 'https://12go.asia/en/operator/sri-lanka-bus-service',
    label: 'Book on 12Go',
    badge: 'Third party' as Badge,
  },
];

const routeChips = ['Colombo → Kandy', 'Kandy → Ella', 'Ella → Colombo', 'Colombo → Galle', 'Jaffna → Colombo'];

export default function TransportPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
      <SectionHeader
        title="Trains & Buses"
        subtitle="Book trains, buses and transfers, from official sites and trusted operators."
      />

      <div className="relative overflow-hidden rounded-3xl bg-gradient-primary text-white p-6 sm:p-8 shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute -right-4 bottom-0 w-24 h-24 rounded-full bg-white/10" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">Plan your journey</p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-2">Get from one town to the next</h2>
          <p className="text-sm text-white/90 mt-2 max-w-xl">
            Official booking sites first, then operators that run the routes you need.
          </p>
          <div className="flex flex-wrap gap-2 mt-5">
            {routeChips.map((r) => (
              <span key={r} className="text-xs font-semibold bg-white/15 border border-white/25 rounded-full px-3 py-1.5">
                {r}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-sm text-amber-900">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          Fares change. Confirm the price on the official or operator site before you pay. Never enter passport or card
          details on an unofficial site.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="font-bold text-foreground text-xl flex items-center gap-2">
          <TrainFront className="w-5 h-5 text-primary-700" /> Trains
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {railLinks.map((item) => (
            <Card key={item.href} title={item.title} text={item.text} href={item.href} label={item.label} badge={item.badge} />
          ))}
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-sm">
          <h3 className="font-bold text-foreground mb-3 flex items-center gap-2"><Ticket className="w-4 h-4 text-primary-700" /> Reference fares</h3>
          <ul className="space-y-3 text-foreground">
            <li>
              <strong>Kandy to Ella (reserved):</strong> 1st class LKR 2,500 · 2nd class LKR 1,700 · 3rd class LKR 1,200.
              <span className="block text-xs text-muted-foreground">From a guide based on railway information. Date not confirmed.</span>
            </li>
            <li>
              <strong>Colombo to Kandy:</strong> not confirmed. Check the seat reservation site.
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-3">
            One 2026 guide says there was no direct Kandy to Ella train in October 2026. Check route status before you plan.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-bold text-foreground text-xl flex items-center gap-2">
          <Bus className="w-5 h-5 text-primary-700" /> Buses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {busLinks.map((item) => (
            <Card key={item.href} title={item.title} text={item.text} href={item.href} label={item.label} badge={item.badge} />
          ))}
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-sm">
          <h3 className="font-bold text-foreground mb-2">Reference fare</h3>
          <p className="text-foreground">
            <strong>Colombo to Kandy, standard bus:</strong> LKR 521 after the July 2026 revision.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Source: Hiru News. This is the standard fare. AC and expressway fares were not confirmed.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-bold text-foreground text-xl flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary-700" /> Operators you can book with
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {operators.map((op) => (
            <Card
              key={op.href}
              title={op.name}
              subtitle={op.subtitle}
              text={op.text}
              href={op.href}
              label={op.label}
              badge={op.badge}
              footnote={op.footnote}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Rathna Travels is a name shared by several businesses. The card above is the bus company at rathnatravels.lk.
        </p>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5 flex items-start gap-3 text-sm">
        <Globe className="w-5 h-5 text-primary-700 shrink-0 mt-0.5" />
        <p className="text-muted-foreground">
          Third-party sites like 12Go and Bookaway sell tickets for many operators. Their prices may be higher than official
          fares, so compare them with the official site first.
        </p>
      </section>
    </div>
  );
}
