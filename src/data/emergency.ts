import { EmergencyContact } from '@/lib/types';

export const emergencyContacts: EmergencyContact[] = [
  {
    id: 'e1',
    title: 'Suwa Seriya Ambulance',
    description: 'Free island-wide ambulance for medical emergencies.',
    phone: '1990',
    type: 'Medical',
  },
  {
    id: 'e2',
    title: 'Police',
    description: 'For general police assistance and reporting crimes.',
    phone: '119',
    type: 'Police',
  },
  {
    id: 'e3',
    title: 'Fire Brigade',
    description: 'For fire and rescue emergencies. If unreachable, try 111.',
    phone: '110',
    type: 'Hotline',
  },
  {
    id: 'e4',
    title: 'Tourist Police Hotline',
    description: 'Specialized police unit dedicated to assisting tourists in Sri Lanka.',
    phone: '+94 11 242 1052',
    type: 'Specialized',
  },
  {
    id: 'e5',
    title: 'Women Help Line',
    description: 'Dedicated support and emergency assistance for women.',
    phone: '1938',
    type: 'Specialized',
  },
  {
    id: 'e6',
    title: 'Disaster Management',
    description: 'For natural disasters, floods, landslides, and extreme weather emergencies.',
    phone: '117',
    type: 'Specialized',
  },
  {
    id: 'e7',
    title: 'Coast Guard',
    description: 'For marine emergencies, water safety, and coastal incidents.',
    phone: '106',
    type: 'Specialized',
  },
  {
    id: 'e8',
    title: 'Tourist Hotline',
    description: 'Sri Lanka Tourism help and information line for visitors.',
    phone: '1912',
    type: 'Specialized',
  }
];
