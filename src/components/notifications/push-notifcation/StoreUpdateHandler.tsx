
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
