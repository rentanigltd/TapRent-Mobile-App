import { MaintenanceTicket } from '@/types/porter';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TICKETS_STORAGE_KEY = '@renta_porter_tickets';

const INITIAL_DEMO_TICKETS: MaintenanceTicket[] = [
  {
    id: 'tkt-001',
    trade: 'plumbing',
    tradeLabel: 'Plumbing & Water',
    urgency: 'urgent',
    description: 'Master bathroom shower mixer is leaking and dripping through the wall pipe fitting.',
    address: 'Flat 4B, Emerald Gardens, Lekki Phase 1',
    contactPhone: '+234 803 123 4567',
    photos: [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80',
    ],
    status: 'in_progress',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    assignedArtisan: {
      name: 'Adewale Johnson',
      phone: '+234 812 345 6789',
      trade: 'Certified Plumber',
    },
  },
  {
    id: 'tkt-002',
    trade: 'ac',
    tradeLabel: 'AC & Refrigeration',
    urgency: 'normal',
    description: 'Living room inverter AC requires scheduled gas recharge and filter servicing.',
    address: 'Flat 4B, Emerald Gardens, Lekki Phase 1',
    contactPhone: '+234 803 123 4567',
    photos: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=80',
    ],
    status: 'submitted',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

export async function getStoredTickets(): Promise<MaintenanceTicket[]> {
  try {
    const raw = await AsyncStorage.getItem(TICKETS_STORAGE_KEY);
    if (!raw) {
      await AsyncStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_TICKETS));
      return INITIAL_DEMO_TICKETS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_TICKETS;
  } catch (error) {
    console.warn('Failed to load maintenance tickets:', error);
    return INITIAL_DEMO_TICKETS;
  }
}

export async function saveNewTicket(newTicket: MaintenanceTicket): Promise<MaintenanceTicket[]> {
  try {
    const current = await getStoredTickets();
    const updated = [newTicket, ...current];
    await AsyncStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.warn('Failed to save maintenance ticket:', error);
    return [newTicket];
  }
}
