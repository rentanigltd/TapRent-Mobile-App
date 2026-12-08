import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

export const LEGAL_URLS = {
  terms: 'https://www.usetaprent.com/terms',
  privacy: 'https://www.usetaprent.com/privacy',
} as const;

export async function openLegalUrl(url: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  }
}

