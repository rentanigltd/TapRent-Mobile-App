import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface StoreUpdateModalProps {
  visible: boolean;
  latestVersion: string;
  installedVersion: string;
  forceUpdate: boolean;
  releaseNotes?: string;
  onUpdate: () => Promise<boolean> | void;
  onDismiss: () => void;
}

export const StoreUpdateModal = React.memo(function StoreUpdateModal({
  visible,
  latestVersion,
  installedVersion,
  forceUpdate,
  releaseNotes,
  onUpdate,
  onDismiss,
}: StoreUpdateModalProps) {
  const [isOpeningStore, setIsOpeningStore] = useState(false);

  const title = forceUpdate ? 'Update Required' : 'New Update Available';
  const subtitle = forceUpdate
    ? `Your current version (v${installedVersion}) is no longer supported. Update to v${latestVersion} to keep using TAPRENT.`
    : `A newer version of TAPRENT (v${latestVersion}) is ready with improvements and fixes.`;

  const handleUpdatePress = async () => {
    if (isOpeningStore) return;
    setIsOpeningStore(true);
    try {
      await onUpdate();
    } finally {
      setIsOpeningStore(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={forceUpdate ? () => {} : onDismiss}
    >
      <Pressable
        style={styles.overlay}
        onPress={forceUpdate ? undefined : onDismiss}
        accessible={false}
      >
        <Pressable style={styles.container} onPress={() => {}} accessible={false}>
          {/* Top Brand/Warning Icon Badge */}
          <View
            style={[
              styles.iconBadge,
              forceUpdate ? styles.iconBadgeRequired : styles.iconBadgeOptional,
            ]}
          >
            <Ionicons
              name={forceUpdate ? 'alert-circle-outline' : 'cloud-download-outline'}
              size={28}
              color={forceUpdate ? Palette.accent.darkGold : Palette.primary.forestGreen}
            />
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          {/* Version Diff Pill */}
          <View style={styles.versionPill}>
            <Text style={styles.versionCurrent}>v{installedVersion}</Text>
            <Ionicons
              name="arrow-forward"
              size={14}
              color={Palette.primary.forestGreen}
              style={styles.versionArrow}
            />
            <Text style={styles.versionLatest}>v{latestVersion}</Text>
          </View>

          {/* Release Notes Box */}
          {Boolean(releaseNotes) && (
            <View style={styles.notesCard}>
              <Text style={styles.notesHeading}>What&apos;s New</Text>
              <ScrollView
                style={styles.notesScroll}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                <Text style={styles.notesBody}>{releaseNotes}</Text>
              </ScrollView>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {!forceUpdate && (
              <TouchableOpacity
                style={[styles.button, styles.laterButton]}
                onPress={onDismiss}
                disabled={isOpeningStore}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Remind me later"
              >
                <Text style={styles.laterText}>Later</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                styles.updateButton,
                forceUpdate ? styles.updateButtonFull : styles.updateButtonFlex,
              ]}
              onPress={handleUpdatePress}
              disabled={isOpeningStore}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={forceUpdate ? 'Update Now' : 'Update'}
            >
              {isOpeningStore ? (
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
              ) : (
                <>
                  <Ionicons
                    name="open-outline"
                    size={16}
                    color={Palette.neutrals.white}
                    style={styles.updateIcon}
                  />
                  <Text style={styles.updateText}>
                    {forceUpdate ? 'Update Now' : 'Update'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 41, 24, 0.55)',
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
    alignItems: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: Radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
    borderWidth: 1,
  },
  iconBadgeOptional: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.lightGreen,
  },
  iconBadgeRequired: {
    backgroundColor: Palette.accent.paleGold,
    borderColor: Palette.semantic.warningBorder,
  },
  title: {
    ...Typography.h3,
    fontSize: 18,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    marginBottom: SpacingScale.xs,
  },
  subtitle: {
    fontSize: 13.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SpacingScale.md,
  },
  versionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.pill,
    paddingVertical: 6,
    paddingHorizontal: SpacingScale.md,
    marginBottom: SpacingScale.md,
  },
  versionCurrent: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
  },
  versionArrow: {
    marginHorizontal: SpacingScale.xs,
  },
  versionLatest: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  notesCard: {
    width: '100%',
    backgroundColor: Surface.canvas,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  notesHeading: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  notesScroll: {
    maxHeight: 140,
  },
  notesBody: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 19,
  },
  buttonContainer: {
    width: '100%',
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  button: {
    minHeight: TouchTarget.min,
    paddingVertical: SpacingScale.sm,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.card,
  },
  laterText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  updateButton: {
    backgroundColor: Palette.primary.forestGreen,
  },
  updateButtonFlex: {
    flex: 1.4,
  },
  updateButtonFull: {
    width: '100%',
  },
  updateIcon: {
    marginRight: 6,
  },
  updateText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
