import { checkForStoreUpdate, isUpdateAvailable, StoreUpdateConfig } from '@/components/notifications/push-notifcation/store-update'
import { useEffect, useState } from 'react'
import { AppState, AppStateStatus } from 'react-native'

export const useAppUpdates = () => {
  const [isCheckingStore, setIsCheckingStore] = useState(false)
  const [updateConfig, setUpdateConfig] = useState<StoreUpdateConfig | null>(null)

  const checkForStoreUpdates = async () => {
    setIsCheckingStore(true)
    try {
      const config = await checkForStoreUpdate()

      if (!config) {
        setUpdateConfig(null)
        return
      }

      // Always show for maintenance mode
      if (config.maintenanceMode) {
        setUpdateConfig(config)
        return
      }

      // Check if update is needed
      const needsUpdate = isUpdateAvailable(
        config.currentVersion,
        config.latestVersion
      )

      if (needsUpdate || config.forceUpdate) {
        setUpdateConfig(config)
      } else {
        setUpdateConfig(null)
      }
    } finally {
      setIsCheckingStore(false)
    }
  }

  useEffect(() => {
    // Check on mount
    checkForStoreUpdates()

    // Check when app comes to foreground
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkForStoreUpdates()
      }
    })

    return () => {
      subscription?.remove()
    }
  }, [])

  const dismissUpdate = () => {
    setUpdateConfig(null)
  }

  return {
    isCheckingStore,
    updateConfig,
    checkForStoreUpdates,
    dismissUpdate,
  }
}