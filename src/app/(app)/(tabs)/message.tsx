import { ConversationList } from '@/components/messages/ConversationList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useChatWebSocket } from '@/hooks/useChatWebSocket';
import { useGetConversationsQuery } from '@/services/chatApi';
import { Conversation } from '@/types/message';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatConversationTime = (isoString?: string): string => {
    if (!isoString) return '';
    try {
        const date = new Date(isoString);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();

        if (isToday) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
        return '';
    }
};

const Message = () => {
    const router = useRouter();
    const { toast } = useToast();

    const { data: responseData, isLoading, isFetching, refetch } = useGetConversationsQuery();
    const { latestMessage } = useChatWebSocket();

    useEffect(() => {
        if (latestMessage) {
            refetch();
        }
    }, [latestMessage, refetch]);

    const rawData = responseData?.data;
    let apiConversations: any[] = [];
    if (Array.isArray(rawData)) {
        apiConversations = rawData;
    } else if (rawData && typeof rawData === 'object') {
        if (Array.isArray((rawData as any).conversations)) {
            apiConversations = (rawData as any).conversations;
        } else if (Array.isArray((rawData as any).items)) {
            apiConversations = (rawData as any).items;
        } else if (Array.isArray((rawData as any).data)) {
            apiConversations = (rawData as any).data;
        }
    } else if (Array.isArray(responseData)) {
        apiConversations = responseData as any;
    }

    const formattedConversations: Conversation[] = apiConversations.map((item) => {
        const participantName = item.participant?.full_name || item.participant?.name || 'Renta User';
        const avatar = item.participant?.avatar_url || item.participant?.avatar;

        let lastMsgText = 'No messages yet';
        if (item.last_message?.content) {
            lastMsgText = item.last_message.content;
        } else if (item.last_message?.message_type === 'image') {
            lastMsgText = '📷 Photo attachment';
        } else if (item.last_message?.message_type === 'document') {
            lastMsgText = '📄 Document attachment';
        }

        const rawTime = item.last_message?.created_at || item.updated_at || item.created_at;

        return {
            ...item,
            userName: participantName,
            userAvatar: avatar,
            lastMessage: lastMsgText,
            timestamp: formatConversationTime(rawTime),
            unread: (item.unread_count || 0) > 0,
        };
    });

    const handleConversationPress = (conversation: Conversation) => {
        router.push({
            pathname: '/(app)/message/details',
            params: {
                id: conversation.id,
                userName: conversation.userName,
                userAvatar: conversation.userAvatar,
            },
        });
    };

    const handleSupportPress = () => {
        toast.info('Contact Support');
    };


    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Top Dark Green Inbox Header Bar */}
            <View style={styles.headerBar}>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Inbox</Text>
                </View>
                <TouchableOpacity
                    style={styles.supportButton}
                    onPress={handleSupportPress}
                    activeOpacity={0.7}
                >
                    <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
                </TouchableOpacity>
            </View>

            {/* Conversation List */}
            <View style={styles.contentWrapper}>
                <ConversationList
                    conversations={formattedConversations}
                    isLoading={isLoading && formattedConversations.length === 0}
                    onConversationPress={handleConversationPress}
                />
            </View>
        </SafeAreaView>
    );
};

export default Message;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    headerBar: {
        height: 54,
        backgroundColor: Palette.primary.darkGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.md,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
        marginLeft: 24, // Center title balancing alert icon
    },
    headerTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.neutrals.white,
    },
    supportButton: {
        padding: SpacingScale.xs,
    },
    contentWrapper: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
    },
});