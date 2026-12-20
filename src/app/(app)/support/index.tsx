import { ScreenHeader } from '@/components/ui/screen-header';
import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import {
  useCreateSupportTicketMutation,
  useGetSupportTicketsQuery,
} from '@/services/supportApi';
import {
  SupportTicket,
  SupportTicketCategory,
  SupportTicketPriority,
} from '@/types/support';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES: { value: SupportTicketCategory; label: string }[] = [
  { value: 'technical', label: 'Technical' },
  { value: 'billing', label: 'Billing' },
  { value: 'inspection', label: 'Inspection' },
  { value: 'property', label: 'Property' },
  { value: 'account', label: 'Account' },
  { value: 'dispute', label: 'Dispute' },
  { value: 'other', label: 'Other' },
];

const PRIORITIES: { value: SupportTicketPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function getStatusColors(status: string) {
  const s = status.toLowerCase();
  if (s === 'resolved' || s === 'closed') {
    return { bg: '#ECFDF5', text: '#047857' };
  }
  if (s === 'in_progress') {
    return { bg: '#EFF6FF', text: '#1D4ED8' };
  }
  if (s === 'waiting_on_user') {
    return { bg: '#FEF3C7', text: '#B45309' };
  }
  return { bg: '#F3F4F2', text: '#374151' };
}

export default function SupportCenterScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const insets = useSafeAreaInsets();

  const {
    data: ticketsRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetSupportTicketsQuery({ page: 1, limit: 30 }, { refetchOnMountOrArgChange: true });

  const [createTicket, { isLoading: isCreating }] = useCreateSupportTicketMutation();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<SupportTicketCategory>('technical');
  const [priority, setPriority] = useState<SupportTicketPriority>('normal');

  const tickets: SupportTicket[] = ticketsRes?.data?.tickets ?? [];

  const handleCreateTicket = useCallback(async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Please enter both a subject and message.');
      return;
    }

    try {
      const res = await createTicket({
        subject: subject.trim(),
        message: message.trim(),
        category,
        priority,
      }).unwrap();

      const createdId = res?.data?.ticket?.id;
      toast.success('Support ticket created. Our team will respond shortly.');
      setCreateModalVisible(false);
      setSubject('');
      setMessage('');
      setCategory('technical');
      setPriority('normal');

      if (createdId) {
        router.push(`/(app)/support/${encodeURIComponent(createdId)}` as any);
      }
    } catch (err: any) {
      toast.error(
        err?.data?.error || err?.data?.message || 'Unable to create support ticket.'
      );
    }
  }, [subject, message, category, priority, createTicket, toast, router]);

  const renderTicket = useCallback(
    ({ item }: { item: SupportTicket }) => {
      const statusColors = getStatusColors(item.status || 'open');
      return (
        <TouchableOpacity
          style={styles.ticketCard}
          activeOpacity={0.8}
          onPress={() =>
            router.push(`/(app)/support/${encodeURIComponent(item.id)}` as any)
          }
        >
          <View style={styles.ticketHeader}>
            <Text style={styles.ticketNumber}>
              {item.ticket_number || item.id}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
              <Text style={[styles.statusText, { color: statusColors.text }]}>
                {(item.status || 'open').replace(/_/g, ' ')}
              </Text>
            </View>
          </View>
          <Text style={styles.ticketSubject} numberOfLines={2}>
            {item.subject}
          </Text>
          <View style={styles.ticketMetaRow}>
            <Text style={styles.ticketMeta}>
              {(item.category || 'other').toUpperCase()} · {(item.priority || 'normal').toUpperCase()}
            </Text>
            <Text style={styles.ticketMeta}>
              {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [router]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader
        title="Customer Support"
        variant="light"
        onBack={() => router.back()}
        rightAction={
          <TouchableOpacity
            style={styles.newBtn}
            onPress={() => setCreateModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.newBtnText}>New</Text>
          </TouchableOpacity>
        }
      />

      {isLoading && tickets.length === 0 ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
          <Text style={styles.loadingText}>Loading your support tickets...</Text>
        </View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.id}
          renderItem={renderTicket}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => void refetch()}
              tintColor={Palette.primary.forestGreen}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Ionicons
                  name="headset-outline"
                  size={30}
                  color={Palette.primary.forestGreen}
                />
              </View>
              <Text style={styles.emptyTitle}>Need Help? Contact Support</Text>
              <Text style={styles.emptySubtitle}>
                Submit a support ticket for billing, inspection, property, or account assistance and chat directly with our support team.
              </Text>
              <TouchableOpacity
                style={styles.emptyCta}
                activeOpacity={0.85}
                onPress={() => setCreateModalVisible(true)}
              >
                <Text style={styles.emptyCtaText}>Create Support Ticket</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Create Ticket Modal */}
      <Modal
        visible={createModalVisible}
        transparent
        statusBarTranslucent
        animationType="slide"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(20, insets.bottom + 12) },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Support Ticket</Text>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalScrollContent}
            >
              <Text style={styles.label}>Category</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.value}
                    style={[
                      styles.chip,
                      category === cat.value && styles.chipActive,
                    ]}
                    onPress={() => setCategory(cat.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        category === cat.value && styles.chipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Priority</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[
                      styles.chip,
                      priority === p.value && styles.chipActive,
                    ]}
                    onPress={() => setPriority(p.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        priority === p.value && styles.chipTextActive,
                      ]}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Subject *</Text>
              <TextInput
                style={styles.input}
                value={subject}
                onChangeText={setSubject}
                placeholder="Brief summary of your issue"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Message *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={message}
                onChangeText={setMessage}
                placeholder="Describe what happened so our support team can assist quickly..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
              />

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (isCreating || !subject.trim() || !message.trim()) &&
                    styles.submitBtnDisabled,
                ]}
                disabled={isCreating || !subject.trim() || !message.trim()}
                onPress={() => void handleCreateTicket()}
              >
                {isCreating ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit Support Ticket</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Surface.canvas },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, fontFamily: 'P500', color: Palette.neutrals.slate },
  listContent: { padding: SpacingScale.md, gap: 12, paddingBottom: 32 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
  },
  newBtnText: { fontSize: 12.5, fontFamily: 'P600', color: '#FFFFFF' },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: 14,
    gap: 8,
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketNumber: { fontSize: 11.5, fontFamily: 'P600', color: Palette.neutrals.slate },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontSize: 10.5, fontFamily: 'P600', textTransform: 'uppercase' },
  ticketSubject: { fontSize: 14.5, fontFamily: 'P600', color: Palette.neutrals.ink },
  ticketMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketMeta: { fontSize: 11.5, fontFamily: 'P400', color: Palette.neutrals.ash },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: 28,
    alignItems: 'center',
    marginTop: 24,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 16, fontFamily: 'P700', color: Palette.neutrals.ink },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 18,
  },
  emptyCta: {
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radii.md,
  },
  emptyCtaText: { fontSize: 13.5, fontFamily: 'P600', color: '#FFFFFF' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    maxHeight: '90%',
  },
  modalScrollContent: {
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 16, fontFamily: 'P700', color: Palette.neutrals.ink },
  label: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    marginTop: 12,
    marginBottom: 6,
  },
  chipRow: { gap: 8, paddingVertical: 2 },
  priorityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.subtle,
  },
  chipActive: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
  },
  chipText: { fontSize: 12, fontFamily: 'P500', color: Palette.neutrals.charcoal },
  chipTextActive: { color: Palette.primary.forestGreen, fontFamily: 'P600' },
  input: {
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    backgroundColor: Surface.canvas,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  submitBtn: {
    marginTop: 18,
    marginBottom: 10,
    backgroundColor: Palette.primary.forestGreen,
    paddingVertical: 14,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { fontSize: 14, fontFamily: 'P600', color: '#FFFFFF' },
});

