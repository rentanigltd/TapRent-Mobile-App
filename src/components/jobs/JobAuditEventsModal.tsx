import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetJobEventsQuery } from '@/services/jobsApi';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface JobAuditEventsModalProps {
  visible: boolean;
  onClose: () => void;
  jobId: string;
  jobTitle?: string;
}

export function JobAuditEventsModal({
  visible,
  onClose,
  jobId,
  jobTitle,
}: JobAuditEventsModalProps) {
  const { data: events, isLoading } = useGetJobEventsQuery(jobId, {
    skip: !jobId || !visible,
  });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Job Audit Timeline</Text>
              {jobTitle ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {jobTitle}
                </Text>
              ) : null}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
            </TouchableOpacity>
          </View>

          {/* Timeline Body */}
          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {isLoading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Fetching audit events timeline...</Text>
              </View>
            ) : !events || events.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="time-outline" size={36} color={Palette.neutrals.ash} />
                <Text style={styles.emptyText}>No audit trail recorded yet.</Text>
              </View>
            ) : (
              <View style={styles.timelineContainer}>
                {events.map((ev, idx) => {
                  const isLast = idx === events.length - 1;
                  const dateStr = new Date(ev.created_at).toLocaleString();

                  return (
                    <View key={ev.id || idx} style={styles.timelineRow}>
                      <View style={styles.leftCol}>
                        <View style={styles.iconDot}>
                          <Ionicons name="ellipse" size={10} color={Palette.primary.darkGreen} />
                        </View>
                        {!isLast ? <View style={styles.verticalLine} /> : null}
                      </View>
                      <View style={styles.rightCol}>
                        <Text style={styles.eventType}>{ev.event_type.replace(/_/g, ' ')}</Text>
                        <Text style={styles.actorName}>By: {ev.actor_name || 'System'}</Text>
                        <Text style={styles.timestamp}>{dateStr}</Text>
                        {ev.from_status || ev.to_status ? (
                          <Text style={styles.statusChange}>
                            Status: {ev.from_status || 'initial'} ➔ {ev.to_status}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingTop: SpacingScale.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.charcoal,
  },
  subtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: SpacingScale.md,
  },
  loadingBox: {
    padding: SpacingScale.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.sm,
  },
  emptyBox: {
    padding: SpacingScale.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.sm,
  },
  timelineContainer: {
    paddingVertical: SpacingScale.sm,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: SpacingScale.md,
  },
  leftCol: {
    width: 24,
    alignItems: 'center',
  },
  iconDot: {
    marginTop: 4,
  },
  verticalLine: {
    flex: 1,
    width: 2,
    backgroundColor: Palette.primary.paleGreen,
    marginTop: 4,
  },
  rightCol: {
    flex: 1,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  eventType: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
    textTransform: 'capitalize',
  },
  actorName: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    marginTop: 2,
  },
  timestamp: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusChange: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.accent.darkGold,
    marginTop: 4,
  },
});
