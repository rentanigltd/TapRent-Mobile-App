import { AppButton } from '@/components/ui/app-button';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { Palette, Radii, Surface, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React, { type ReactNode } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export function LegalDocTopBar({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={22} color={C.ink} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.backButton} />
      </View>
    </>
  );
}

export function LegalDocIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.intro}>
      <View style={styles.eyebrowRow}>
        <View style={styles.eyebrowDot} />
        <Text style={styles.eyebrow}>{eyebrow}</Text>
      </View>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageDescription}>{description}</Text>
    </View>
  );
}

/** Quiet section boundaries rather than boxed cards or oversized headings. */
export function LegalDocFormSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionNumber}>{number}</Text>
        <View style={styles.sectionHeadingText}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {description ? (
            <Text style={styles.sectionDescription}>{description}</Text>
          ) : null}
        </View>
      </View>
      <View style={styles.fields}>{children}</View>
    </View>
  );
}

export function LegalDocHalfRow({ children }: { children: ReactNode }) {
  return <View style={styles.twoColumns}>{children}</View>;
}

export function LegalDocHalf({ children }: { children: ReactNode }) {
  return <View style={styles.half}>{children}</View>;
}

export function LegalDocFooter({
  hint = 'Review all details before generating.',
  actionLabel,
  onPress,
  loading = false,
  disabled = false,
}: {
  hint?: string;
  actionLabel: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const isDisabled = disabled || loading;
  return (
    <View style={styles.footer}>
      <View style={styles.legalNoticeBanner}>
        <Ionicons name="shield-checkmark" size={16} color={C.green} style={{ marginTop: 1 }} />
        <Text style={styles.legalNoticeText}>
          Every document generated is reviewed, approved, and authenticated by a licensed attorney, making it legally binding and fully admissible in a court of law.
        </Text>
      </View>
      {hint ? <Text style={styles.footerHint}>{hint}</Text> : null}
      <TouchableOpacity
        style={[styles.primaryAction, isDisabled && styles.primaryActionDisabled]}
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.84}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator color={C.paper} size="small" />
        ) : (
          <>
            <Text style={styles.primaryActionText}>{actionLabel}</Text>
            <Ionicons name="arrow-forward" size={19} color={C.paper} />
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

export function LegalDocNotFound({
  title = 'Document not found',
  description = 'This template may have been moved or is no longer available.',
  actionLabel = 'Back to documents',
  onBack,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name="document-text-outline" size={35} color={C.subtle} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
      <AppButton title={actionLabel} onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    minHeight: 56,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  backButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radii.pill,
  },
  topBarTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: C.ink,
    flex: 1,
    textAlign: 'center',
  },
  intro: {
    paddingTop: 29,
    paddingBottom: 30,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  eyebrowDot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: C.green,
    marginRight: 9,
  },
  eyebrow: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.green,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  pageTitle: {
    fontFamily: 'P700',
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.65,
    color: C.ink,
  },
  pageDescription: {
    fontFamily: 'P400',
    fontSize: 13,
    lineHeight: 21,
    color: C.muted,
    marginTop: 9,
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 23,
    paddingBottom: 25,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  sectionNumber: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.subtle,
    width: 32,
    paddingTop: 3,
  },
  sectionHeadingText: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: 'P600',
    fontSize: 17,
    color: C.ink,
    letterSpacing: -0.2,
    lineHeight: 23,
  },
  sectionDescription: {
    fontFamily: 'P400',
    fontSize: 12,
    color: C.muted,
    lineHeight: 18,
    marginTop: 3,
  },
  fields: {
    gap: 12,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  half: {
    flex: 1,
    minWidth: 0,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 13,
    paddingBottom: 12,
    backgroundColor: C.paper,
    borderTopColor: C.line,
    borderTopWidth: 1,
  },
  legalNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.sm,
    padding: 10,
    gap: 8,
    marginBottom: 8,
  },
  legalNoticeText: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.primary.darkGreen,
    lineHeight: 17,
  },
  footerHint: {
    fontFamily: 'P400',
    fontSize: 12,
    color: C.muted,
    textAlign: 'center',
    marginBottom: 10,
  },
  primaryAction: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: C.green,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  primaryActionDisabled: {
    opacity: 0.65,
  },
  primaryActionText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: C.paper,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 13,
  },
  emptyTitle: {
    fontFamily: 'P600',
    fontSize: 19,
    color: C.ink,
  },
  emptyDescription: {
    fontFamily: 'P400',
    fontSize: 13,
    color: C.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
});

