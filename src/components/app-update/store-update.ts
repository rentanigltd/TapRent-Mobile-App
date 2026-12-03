import { appVersionEndpoints } from '@/service/endpoints/appVersionEndpoints'
import { store } from '@/store'
import Constants from 'expo-constants'
import { Linking, Platform } from 'react-native'

interface AppVersionData {
  latest_version: string
  min_supported_version: string
  update_url: string
  maintenance_mode: boolean
  message: string
}

export interface StoreUpdateConfig {
  currentVersion: string
  latestVersion: string
  minVersion?: string
  forceUpdate: boolean
  updateUrl?: string
  message?: string
  maintenanceMode: boolean
}

/**
 * Check for native app updates from backend using RTK Query
 */
export const checkForStoreUpdate = async (): Promise<StoreUpdateConfig | null> => {
  try {
    const currentVersion = Constants.expoConfig?.version || '1.0.0'

    // Ensure platform is only 'ios' or 'android'
    const platformOS = Platform.OS
    if (platformOS !== 'ios' && platformOS !== 'android') {
      console.log('Store updates not supported on platform:', platformOS)
      return null
    }

    const platform: 'ios' | 'android' = platformOS

    // Use RTK Query endpoint
    const result = await store.dispatch(
      appVersionEndpoints.endpoints.getAppVersion.initiate({ platform })
    )

    console.log('Result:', result)
    // Handle error response
    if (result.error) {
      console.error('Failed to fetch version info:', result.error)
      return null
    }

    // Check if response is successful
    if (!result.data || !result.data.success) {
      console.error('Invalid response:', result.data)
      return null
    }

    const data: AppVersionData = result.data.data

    console.log('Data:', data)

    // If maintenance mode is enabled, always force update
    if (data.maintenance_mode) {
      return {
        currentVersion,
        latestVersion: data.latest_version || currentVersion,
        minVersion: data.min_supported_version || undefined,
        forceUpdate: true,
        updateUrl: data.update_url || undefined,
        message: data.message || 'The app is currently under maintenance. Please check back later.',
        maintenanceMode: true,
      }
    }

    // No latest version set by backend - no update available
    if (!data.latest_version) {
      return null
    }

    // Check if current version is below minimum version (force update)
    const belowMinVersion = data.min_supported_version
      ? isUpdateAvailable(currentVersion, data.min_supported_version)
      : false

    return {
      currentVersion,
      latestVersion: data.latest_version,
      minVersion: data.min_supported_version || undefined,
      forceUpdate: belowMinVersion,
      updateUrl: data.update_url || undefined,
      message: data.message || undefined,
      maintenanceMode: false,
    }
  } catch (error) {
    console.error('Error checking for store updates:', error)
    return null
  }
}

/**
 * Compare version strings (e.g., "1.2.3" vs "1.3.0")
 */
export const isUpdateAvailable = (currentVersion: string, latestVersion: string): boolean => {
  const current = currentVersion.split('.').map(Number)
  const latest = latestVersion.split('.').map(Number)

  for (let i = 0; i < Math.max(current.length, latest.length); i++) {
    const curr = current[i] || 0
    const lat = latest[i] || 0

    if (lat > curr) return true
    if (lat < curr) return false
  }

  return false
}

/**
 * Open App Store or Play Store
 */
export const openStore = async (updateUrl?: string) => {
  const appId = Platform.select({
    ios: Constants.expoConfig?.ios?.bundleIdentifier,
    android: Constants.expoConfig?.android?.package,
  })

  const storeUrl = updateUrl || Platform.select({
    ios: `https://apps.apple.com/app/id${appId}`,
    android: `https://play.google.com/store/apps/details?id=${appId}`,
  })

  if (storeUrl) {
    const supported = await Linking.canOpenURL(storeUrl)
    if (supported) {
      await Linking.openURL(storeUrl)
    }
  }
}
