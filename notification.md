update-app.tsx:
/**
 * UpdateApp — Background OTA Strategy
 *
 * How it works:
 * 1. App launches immediately — no blocking at startup.
 * 2. After a short delay (so the app is fully rendered), we silently
 *    check and download any available update in the background.
 * 3. Once downloaded, a subtle slide-up banner appears at the bottom
 *    of the screen, inviting the user to restart at their convenience.
 * 4. The user taps "Restart" or dismisses the banner — their choice.
 *
 * This replaces the old approach of calling reloadAsync() immediately,
 * which was causing the jarring reload users were experiencing.
 */

import { COLORS } from '@/constants/theme'
import { responsiveFontSize, scale, verticalScale } from '@/utils/use-responsive'
import { Ionicons } from '@expo/vector-icons'
import * as Updates from 'expo-updates'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface UpdateAppProps {
  onReady: () => void
}

// How long to wait after app mounts before checking (ms)
const CHECK_DELAY_MS = 3000

const UpdateApp: React.FC<UpdateAppProps> = ({ onReady }) => {
  const insets = useSafeAreaInsets()
  const [updateReady, setUpdateReady] = useState(false)
  const slideAnim = useRef(new Animated.Value(100)).current
  const hasSignaled = useRef(false)

  // Signal the splash screen to hide — always called immediately
  const signalReady = useCallback(() => {
    if (!hasSignaled.current) {
      hasSignaled.current = true
      onReady()
    }
  }, [onReady])

  const showBanner = useCallback(() => {
    setUpdateReady(true)
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
      tension: 60,
    }).start()
  }, [slideAnim])

  const hideBanner = useCallback(() => {
    Animated.timing(slideAnim, {
      toValue: 150,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setUpdateReady(false))
  }, [slideAnim])

  const handleRestart = useCallback(async () => {
    try {
      await Updates.reloadAsync()
    } catch {
      // If reload fails, just hide the banner
      hideBanner()
    }
  }, [hideBanner])

  useEffect(() => {
    // Signal the app to be ready immediately — no waiting
    signalReady()

    if (!Updates.isEnabled) return

    // Wait a few seconds so the app is fully loaded before doing
    // any network calls, preventing competition with auth/data fetches
    const timer = setTimeout(async () => {
      try {
        const check = await Updates.checkForUpdateAsync()
        if (!check.isAvailable) return

        // Download silently in the background
        await Updates.fetchUpdateAsync()

        // Now show the gentle banner — update is ready to apply
        showBanner()
      } catch {
        // Silently fail — never block the user for an update error
      }
    }, CHECK_DELAY_MS)

    return () => clearTimeout(timer)
  }, [signalReady, showBanner])

  if (!updateReady) return null

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          bottom: insets.bottom + verticalScale(16),
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.iconWrap}>
        <Ionicons name="rocket-outline" size={responsiveFontSize(22)} color={COLORS.primary} />
      </View>

      <View style={styles.textWrap}>
        <Text style={styles.title}>Update Ready</Text>
        <Text style={styles.subtitle}>Restart the app to apply the latest update.</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.dismissBtn} onPress={hideBanner}>
          <Text style={styles.dismissText}>Later</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.restartBtn} onPress={handleRestart}>
          <Text style={styles.restartText}>Restart</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )
}

export default UpdateApp

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: scale(16),
    right: scale(16),
    backgroundColor: '#FFFFFF',
    borderRadius: scale(20),
    padding: scale(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    zIndex: 9999,
  },
  iconWrap: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(12),
    backgroundColor: 'rgba(25, 118, 210, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  textWrap: {
    marginBottom: verticalScale(14),
  },
  title: {
    fontSize: responsiveFontSize(15),
    fontFamily: 'D600',
    color: '#0F172A',
    marginBottom: verticalScale(3),
  },
  subtitle: {
    fontSize: responsiveFontSize(13),
    fontFamily: 'D400',
    color: '#64748B',
    lineHeight: responsiveFontSize(18),
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
  },
  dismissBtn: {
    flex: 1,
    height: verticalScale(40),
    borderRadius: scale(10),
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissText: {
    fontSize: responsiveFontSize(14),
    fontFamily: 'D500',
    color: '#64748B',
  },
  restartBtn: {
    flex: 2,
    height: verticalScale(40),
    borderRadius: scale(10),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restartText: {
    fontSize: responsiveFontSize(14),
    fontFamily: 'D600',
    color: '#FFFFFF',
  },
})


//StoreUpdateHandler.tsx:

import { useGetAppVersionQuery } from '@/service/endpoints/appVersionEndpoints'
import Constants from 'expo-constants'
import React, { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { isUpdateAvailable, openStore } from './store-update'
import { StoreUpdateModal } from './StoreUpdateModal'

export const StoreUpdateHandler = () => {
  const [showModal, setShowModal] = useState(false)
  const [updateConfig, setUpdateConfig] = useState<any>(null)
  
  // Ensure platform is only 'ios' or 'android'
  const platformOS = Platform.OS
  
  // Skip hook if platform is not supported
  const shouldSkip = platformOS !== 'ios' && platformOS !== 'android'
  const platform: 'ios' | 'android' = platformOS === 'ios' || platformOS === 'android' 
    ? platformOS 
    : 'ios' // fallback (won't be used due to skip)
  
  const { data, isSuccess, isError } = useGetAppVersionQuery(
    { platform },
    {
      skip: shouldSkip, // Skip query if not mobile platform
      pollingInterval: 6 * 60 * 60 * 1000, // Poll every 6 hours
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  )
  
  useEffect(() => {
    if (shouldSkip) {
      console.log('Store updates not supported on platform:', platformOS)
      return
    }

    if (!isSuccess || !data?.success) return
    
    const currentVersion = Constants.expoConfig?.version || '1.0.0'
    const versionData = data.data
    
    // Maintenance mode
    if (versionData.maintenance_mode) {
      setUpdateConfig({
        currentVersion,
        latestVersion: versionData.latest_version,
        minVersion: versionData.min_supported_version,
        forceUpdate: true,
        updateUrl: versionData.update_url,
        message: versionData.message,
        maintenanceMode: true,
      })
      setShowModal(true)
      return
    }
    
    // Check if update needed
    const needsUpdate = isUpdateAvailable(currentVersion, versionData.latest_version)
    const belowMinVersion = versionData.min_supported_version
      ? isUpdateAvailable(currentVersion, versionData.min_supported_version)
      : false
    
    if (needsUpdate || belowMinVersion) {
      setUpdateConfig({
        currentVersion,
        latestVersion: versionData.latest_version,
        minVersion: versionData.min_supported_version,
        forceUpdate: belowMinVersion,
        updateUrl: versionData.update_url,
        message: versionData.message,
        maintenanceMode: false,
      })
      setShowModal(true)
    }
  }, [data, isSuccess, shouldSkip, platformOS])
  
  if (shouldSkip || !showModal || !updateConfig) return null
  
  return (
    <StoreUpdateModal
      visible={showModal}
      version={updateConfig.latestVersion}
      currentVersion={updateConfig.currentVersion}
      forceUpdate={updateConfig.forceUpdate}
      message={updateConfig.message}
      maintenanceMode={updateConfig.maintenanceMode}
      onUpdate={() => openStore(updateConfig.updateUrl)}
      onDismiss={() => setShowModal(false)}
    />
  )
}
