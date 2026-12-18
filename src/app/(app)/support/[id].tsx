import { ScreenHeader } from '@/components/ui/screen-header';
import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import {
  useGetSupportTicketByIdQuery,
  useReplySupportTicketMutation,
} from '@/services/supportApi';
import { SupportTicketMessage } from '@/types/support';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function SupportTicketDetailScreen() {
  const router = useRouter();
  const keyboardHeight = useKeyboardHeight(true);
  const flatListRef = useRef<FlatList<SupportTicketMessage>>(null);
  const { toast } = useToast();
  const currentUser = useSelector(selectUser);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const ticketId = typeof id === 'string' ? id : '';

  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [replyTicket, { isLoading: isSending }] = useReplySupportTicketMutation();
  const [replyText, setReplyText] = useState('');

  const {
    data: detailRes,
    isLoading,
    refetch,
  } = useGetSupportTicketByIdQuery(ticketId, {
    skip: !ticketId,
    pollingInterval: 4000,
    skipPollingIfUnfocused: true,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const ticket = detailRes?.data?.ticket;
  const messages: SupportTicketMessage[] = (detailRes?.data?.messages ?? []).filter(
    (m) => !m.is_internal_note
  );
  const isClosed =
    ticket?.status === 'closed' || ticket?.status === 'resolved';

  const handleManualRefresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [refetch]);

  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [messages.length, keyboardHeight]);

  const handleSendReply = useCallback(async () => {
    const trimmed = replyText.trim();
    if (!trimmed || !ticketId) return;

    try {
      await replyTicket({
        ticketId,
        body: { message: trimmed, is_internal_note: false },
      }).unwrap();
      setReplyText('');
    } catch (err: any) {
      toast.error(
        err?.data?.error || err?.data?.message || 'Unable to send reply.'
      );
    }
  }, [replyText, ticketId, replyTicket, toast]);

  const renderMessage = useCallback(
    ({ item }: { item: SupportTicketMessage }) => {
      const isMine =
        Boolean(currentUser?.id && item.sender_id === currentUser.id) ||
        (item.sender_role !== 'customer_support' && item.sender_role !== 'admin');
      return (
        <View
          style={[
            styles.msgBubble,
            isMine ? styles.msgMine : styles.msgSupport,
          ]}
        >
          <Text
            style={[
              styles.msgSender,
              isMine ? styles.msgSenderMine : styles.msgSenderSupport,
            ]}
          >
            {isMine
              ? 'You'
              : item.sender_name || 'TAPRENT Support'}
          </Text>
          <Text
            style={[
              styles.msgBody,
              isMine ? styles.msgBodyMine : styles.msgBodySupport,
            ]}
          >
            {item.message}
          </Text>
          <Text
            style={[
              styles.msgTime,
              isMine ? styles.msgTimeMine : styles.msgTimeSupport,
            ]}
          >
            {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </Text>
        </View>
      );
    },
    [currentUser?.id]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <ScreenHeader
        title={ticket?.ticket_number || 'Support Ticket'}
        variant="light"
        onBack={() => router.back()}
      />

      {isLoading && !ticket ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={[
            styles.flex,
            Platform.OS === 'android' && keyboardHeight > 0
              ? { paddingBottom: keyboardHeight }
              : null,
          ]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          {ticket && (
            <View style={styles.ticketSummaryBar}>
              <Text style={styles.summarySubject}>{ticket.subject}</Text>
              <Text style={styles.summaryMeta}>
                Status: {(ticket.status || 'open').replace(/_/g, ' ').toUpperCase()} ·{' '}
                {(ticket.category || 'other').toUpperCase()}
                {ticket.assigned_to_name ? ` · Agent: ${ticket.assigned_to_name}` : ''}
              </Text>
            </View>
          )}

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.messagesList}
            refreshControl={
              <RefreshControl
                refreshing={isManualRefreshing}
                onRefresh={() => void handleManualRefresh()}
                tintColor={Palette.primary.forestGreen}
              />
            }
          />

          {!isClosed ? (
            <View style={styles.composerRow}>
              <TextInput
                style={styles.composerInput}
                value={replyText}
                onChangeText={setReplyText}
                placeholder="Write a reply to support..."
                placeholderTextColor="#9CA3AF"
                multiline
              />
              <TouchableOpacity
                style={[
                  styles.sendBtn,
                  (isSending || !replyText.trim()) && styles.sendBtnDisabled,
                ]}
                disabled={isSending || !replyText.trim()}
                onPress={() => void handleSendReply()}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.closedBar}>
              <Text style={styles.closedText}>
                This ticket is {ticket?.status}. Create a new ticket if you need further help.
              </Text>
            </View>
          )}
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Surface.canvas },
  flex: { flex: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ticketSummaryBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
  },
  summarySubject: { fontSize: 14.5, fontFamily: 'P600', color: Palette.neutrals.ink },
  summaryMeta: {
    fontSize: 11.5,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    marginTop: 3,
  },
  messagesList: { padding: SpacingScale.md, gap: 10 },
  msgBubble: {
    maxWidth: '84%',
    padding: 12,
    borderRadius: Radii.md,
    gap: 4,
  },
  msgMine: {
    alignSelf: 'flex-end',
    backgroundColor: Palette.primary.forestGreen,
  },
  msgSupport: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  msgSender: { fontSize: 11, fontFamily: 'P600' },
  msgSenderMine: { color: '#D1FAE5' },
  msgSenderSupport: { color: Palette.primary.forestGreen },
  msgBody: { fontSize: 13.5, fontFamily: 'P400', lineHeight: 19 },
  msgBodyMine: { color: '#FFFFFF' },
  msgBodySupport: { color: Palette.neutrals.ink },
  msgTime: { fontSize: 10, fontFamily: 'P400', alignSelf: 'flex-end' },
  msgTimeMine: { color: '#A7F3D0' },
  msgTimeSupport: { color: Palette.neutrals.ash },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  composerInput: {
    flex: 1,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    backgroundColor: Surface.canvas,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.primary.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.45 },
  closedBar: {
    padding: 14,
    backgroundColor: Surface.subtle,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    alignItems: 'center',
  },
  closedText: { fontSize: 12, fontFamily: 'P500', color: Palette.neutrals.slate },
});

