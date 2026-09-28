import { MaintenanceTicket } from '@/types/porter';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TICKETS_STORAGE_KEY = '@renta_porter_tickets';

/**
 * @deprecated Maintenance tickets are now stored centrally on the backend via chatApi
 * conversations (context_type: 'service_request'). This module remains only for backward
 * compatibility and purges any remaining local demo tickets from AsyncStorage.
 */
export async function getStoredTickets(): Promise<MaintenanceTicket[]> {
  try {
    await AsyncStorage.removeItem(TICKETS_STORAGE_KEY).catch(() => {});
  } catch (error) {
    console.warn('Failed to purge legacy tickets:', error);
  }
  return [];
}

export async function saveNewTicket(newTicket: MaintenanceTicket): Promise<MaintenanceTicket[]> {
  try {
    await AsyncStorage.removeItem(TICKETS_STORAGE_KEY).catch(() => {});
  } catch (error) {
    console.warn('Failed to clear legacy tickets:', error);
  }
  return [newTicket];
}
