import { Palette, SpacingScale } from '@/constants/theme'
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  container: {
    width: '100%',
    maxWidth: SpacingScale['2xl'],
    backgroundColor: Palette.neutrals.white,
    borderRadius: SpacingScale.xl,
    padding: SpacingScale.xxl,
  },
  title: {
    fontSize: TypographyScale.lg,
    fontFamily: 'D600',
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: moderateScale(12),
  },
  description: {
    fontSize: moderateScale(14),
    fontFamily: 'D400',
    color: COLORS.dark40,
    lineHeight: moderateScale(20),
    textAlign: 'center',
    marginBottom: moderateScale(16),
  },
  versionInfo: {
    backgroundColor: COLORS.grey200,
    borderRadius: moderateScale(8),
    padding: moderateScale(12),
    marginBottom: moderateScale(20),
  },
  versionText: {
    fontSize: moderateScale(13),
    fontFamily: 'D400',
    color: COLORS.dark40,
    marginBottom: moderateScale(4),
  },
  versionBold: {
    fontFamily: 'D600',
    color: COLORS.dark,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  button: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.grey200,
    backgroundColor: 'transparent',
  },
  laterText: {
    fontSize: moderateScale(15),
    fontFamily: 'D500',
    color: COLORS.dark,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    minWidth: moderateScale(120),
  },
  updateText: {
    fontSize: moderateScale(15),
    fontFamily: 'D600',
    color: COLORS.backgroundWhite,
  },
})