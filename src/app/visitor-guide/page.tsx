import Link from 'next/link';
import { Calendar, ExternalLink, Info, Phone, Route } from 'lucide-react';

export const metadata = { title: 'Visitor Guide | Sri Lanka Travel Explorer' };

const officialLinks = [
  { label: 'Visa / ETA application', href: 'https://eta.gov.lk', note: 'Check current visa rules and fees before you travel.' },
  { label: 'Immigration and Emigration', href: 'https://www.immigration.gov.lk', note: 'Visa extensions and entry rules.' },
  { label: 'Train seat reservation', href: 'https://seatreservation.railway.gov.lk', note: 'Book early for the hill-country line.' },
  { label: 'Tourism Development Authority', href: 'https://www.sltda.gov.lk', note: 'Registered accommodation and tourism services.' },
  { label: 'Official travel website', href: 'https://www.srilanka.travel', note: 'National tourism information.' },
  { label: 'Weather and warnings', href: 'https://www.meteo.gov.lk', note: 'Check before hikes, sea trips and waterfalls.' },
];

const tips = [
  'At temples, kovils, mosques and churches cover shoulders and knees. Remove shoes and hats where asked.',
  'Never pose with your back to a Buddha statue.',
  'Agree the fare before a tuk-tuk ride, or ask for the meter.',
  'Drink bottled or treated water, and protect yourself from mosquitoes.',
  'The south and west coasts are best from about November to April, the east coast from about May to September.',
  'For tourist information call 1912. In an emergency call 119 (police) or 1990 (ambulance).',
];

const festivals = [
  { month: 'January', name: 'Duruthu Perahera and Thai Pongal', where: 'Kelaniya; Tamil communities island-wide' },
  { month: 'February or March', name: 'Maha Shivaratri', where: 'Koneswaram, Thiruketheeswaram, Munneswaram' },
  { month: 'April', name: 'Sinhala and Tamil New Year', where: 'Island-wide' },
  { month: 'May', name: 'Vesak', where: 'Island-wide, lanterns and free food stalls' },
  { month: 'June', name: 'Poson', where: 'Mihintale and Anuradhapura' },
  { month: 'July or August', name: 'Esala Perahera', where: 'Kandy and Kataragama' },
  { month: 'August or September', name: 'Nallur Festival', where: 'Jaffna' },
  { month: 'October or November', name: 'Deepavali', where: 'Hindu communities island-wide' },
];

const routes = [
  { name: 'North: 3 days', stops: ['Nallur Kandaswamy Kovil', 'Jaffna Fort', 'Nagadeepa Purana Vihara', 'Casuarina Beach', 'Delft Island', 'Point Pedro'] },
  { name: 'East: 4 days', stops: ['Koneswaram Temple', 'Nilaveli Beach', 'Pigeon Island National Park', 'Pasikuda Beach', 'Batticaloa Fort', 'Arugam Bay', 'Kumana National Park'] },
  { name: 'Uva hills: 3 days', stops: ['Nine Arches Bridge', 'Ella Rock', 'Dunhinda Falls', 'Bogoda Wooden Bridge', 'Diyaluma Falls', 'Buduruwagala Temple'] },
];

const card = 'bg-card border border-border rounded-2xl p-5';
const heading = 'flex items-center gap-2 text-xl font-bold text-foreground mb-3';

export default function VisitorGuidePage() {
  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Visitor Guide</h1>
        <p className="text-muted-foreground mt-1">For foreign and local travellers. Confirm rules, dates and prices with the official source.</p>
      </div>

      <section>
        <h2 className={heading}><ExternalLink className="w-5 h-5 text-primary" /> Official links</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {officialLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`${card} hover:border-primary`}>
              <span className="font-semibold text-primary">{l.label}</span>
              <p className="text-sm text-muted-foreground mt-1">{l.note}</p>
            </a>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className={heading}><Info className="w-5 h-5 text-primary" /> Good to know</h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
          {tips.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <Link href="/emergency" className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-primary">
          <Phone className="w-4 h-4" /> All emergency contacts
        </Link>
      </section>

      <section className={card}>
        <h2 className={heading}><Calendar className="w-5 h-5 text-primary" /> Festivals through the year</h2>
        <ul className="divide-y divide-border">
          {festivals.map((f) => (
            <li key={f.name} className="py-3 grid sm:grid-cols-[12rem_1fr] gap-1">
              <span className="text-sm font-semibold text-primary">{f.month}</span>
              <span className="text-sm text-foreground">{f.name}<span className="block text-muted-foreground">{f.where}</span></span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground mt-3">Many dates follow the lunar calendar and change each year.</p>
      </section>

      <section>
        <h2 className={heading}><Route className="w-5 h-5 text-primary" /> Explore beyond the usual routes</h2>
        <div className="grid md:grid-cols-3 gap-3">
          {routes.map((r) => (
            <div key={r.name} className={card}>
              <h3 className="font-semibold text-foreground mb-2">{r.name}</h3>
              <ol className="list-decimal pl-5 space-y-1 text-sm">
                {r.stops.map((s) => (
                  <li key={s}><Link href={`/places/?q=${encodeURIComponent(s)}`} className="text-muted-foreground hover:text-primary">{s}</Link></li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
