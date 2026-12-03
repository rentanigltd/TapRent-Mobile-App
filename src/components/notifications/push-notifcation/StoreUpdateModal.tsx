import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme'
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

interface StoreUpdateModalProps {
  visible: boolean
  version: string
  currentVersion: string
  forceUpdate: boolean
  message?: string
  maintenanceMode?: boolean
  onUpdate: () => void
  onDismiss: () => void
}

export const StoreUpdateModal = ({
  visible,
  version,
  currentVersion,
  forceUpdate,
  message,
  maintenanceMode,
  onUpdate,
  onDismiss,
}: StoreUpdateModalProps) => {
  const title = maintenanceMode
    ? '🛠️ Maintenance Mode'
    : forceUpdate
      ? '⚠️ Update Required'
      : '🎉 Update Available'

  const description = message || (
    maintenanceMode
      ? 'The app is currently under maintenance. Please check back later.'
      : forceUpdate
        ? `This version (${currentVersion}) is no longer supported. Please update to version ${version} to continue using the app.`
        : `Version ${version} is now available! Update now for the latest features and improvements.`
  )

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={forceUpdate || maintenanceMode ? undefined : onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.description}>{description}</Text>

          {!maintenanceMode && (
            <View style={styles.versionInfo}>
              <Text style={styles.versionText}>
                Current: <Text style={styles.versionBold}>{currentVersion}</Text>
              </Text>
              <Text style={styles.versionText}>
                Latest: <Text style={styles.versionBold}>{version}</Text>
              </Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            {!forceUpdate && !maintenanceMode && (
              <TouchableOpacity
                style={[styles.button, styles.laterButton]}
                onPress={onDismiss}
              >
                <Text style={styles.laterText}>Later</Text>
              </TouchableOpacity>
            )}

            {!maintenanceMode && (
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.updateButton,
                  (!forceUpdate && !maintenanceMode) && { flex: 1 }
                ]}
                onPress={onUpdate}
              >
                <Text style={styles.updateText}>
                  {forceUpdate ? 'Update Now' : 'Update'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  container: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.xl,
  },
  title: {
    ...Typography.h3,
    fontSize: 18,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: SpacingScale.sm,
  },
  description: {
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SpacingScale.md,
  },
  versionInfo: {
    backgroundColor: Surface.canvas,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.sm,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  versionText: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    marginBottom: SpacingScale.xs,
  },
  versionBold: {
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  button: {
    minHeight: TouchTarget.min,
    paddingVertical: SpacingScale.sm,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.canvas,
  },
  laterText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  updateButton: {
    backgroundColor: Palette.primary.forestGreen,
    minWidth: 120,
  },
  updateText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
})