import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface ChatMessage {
    id: string;
    text: string;
    timestamp: string;
    isSender: boolean;
    isSystem?: boolean;
    systemIcon?: string;
    isTyping?: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
    {
        id: '1',
        text: 'Hold on I need at least a few minutes!',
        timestamp: '8:00am',
        isSender: false,
    },
    {
        id: '2',
        text: 'Hold on I need at least a few minutes!',
        timestamp: '8:02am',
        isSender: true,
    },
    {
        id: '3',
        text: 'Your booking has been rescheduled',
        timestamp: '8:03am',
        isSender: false,
        isSystem: true,
        systemIcon: 'sparkles',
    },
    {
        id: '4',
        text: 'Rorem ipsum dolor sit amet, consectetur adipiscing elit.',
        timestamp: '8:05am',
        isSender: true,
    },
    {
        id: '5',
        text: 'Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.',
        timestamp: '8:08am',
        isSender: false,
    },
    {
        id: '6',
        text: 'Sorem ipsum dolor sit amet, consectetur adipiscing elit.',
        timestamp: '8:10am',
        isSender: true,
    },
];

const ChatDetails = () => {
    const router = useRouter();
    const { toast } = useToast();
    const params = useLocalSearchParams<{
        id?: string;
        userName?: string;
        userAvatar?: string;
    }>();

    const userName = params.userName || 'Jenny Wilson';
    const userAvatar =
        params.userAvatar ||
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80';

    const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
    const [inputText, setInputText] = useState('');
    const [menuVisible, setMenuVisible] = useState(false);
    const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);

    const flatListRef = useRef<FlatList>(null);

    const isSelectionMode = selectedMessageIds.length > 0;

    const handleSendMessage = () => {
        if (!inputText.trim()) return;

        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            text: inputText.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSender: true,
        };

        setMessages((prev) => [...prev, newMessage]);
        setInputText('');

        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    const handleLongPressMessage = (id: string) => {
        if (selectedMessageIds.includes(id)) {
            setSelectedMessageIds(selectedMessageIds.filter((item) => item !== id));
        } else {
            setSelectedMessageIds([...selectedMessageIds, id]);
        }
    };

    const handlePressMessage = (id: string) => {
        if (isSelectionMode) {
            handleLongPressMessage(id);
        }
    };

    const handleClearSelection = () => {
        setSelectedMessageIds([]);
    };

    const handleDeleteSelected = () => {
        setMessages((prev) => prev.filter((m) => !selectedMessageIds.includes(m.id)));
        toast.info(`${selectedMessageIds.length} message(s) deleted`);
        setSelectedMessageIds([]);
    };

    const handleStarSelected = () => {
        toast.success(`${selectedMessageIds.length} message(s) starred`);
        setSelectedMessageIds([]);
    };

    const handleReplySelected = () => {
        toast.info('Replying to selected message');
        setSelectedMessageIds([]);
    };

    const handleForwardSelected = () => {
        toast.info('Forwarding selected message');
        setSelectedMessageIds([]);
    };

    const handleMenuOption = (option: string) => {
        setMenuVisible(false);
        if (option === 'Report Chat') {
            toast.info('Report submitted. Thank you for helping keep Renta safe.');
        } else {
            toast.info(`${option} successful`);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                {/* Header Bar */}
                {isSelectionMode ? (
                    /* Selection Mode Header Bar */
                    <View style={styles.headerBar}>
                        <View style={styles.headerLeftGroup}>
                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={handleClearSelection}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                            <Text style={styles.selectionCount}>{selectedMessageIds.length}</Text>
                        </View>

                        <View style={styles.headerRightIcons}>
                            <TouchableOpacity style={styles.headerIconButton} onPress={handleReplySelected}>
                                <Ionicons name="arrow-undo-outline" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.headerIconButton} onPress={handleStarSelected}>
                                <Ionicons name="star-outline" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.headerIconButton} onPress={handleDeleteSelected}>
                                <Ionicons name="trash-outline" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.headerIconButton} onPress={handleForwardSelected}>
                                <Ionicons name="arrow-redo-outline" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.headerIconButton} onPress={() => setMenuVisible(true)}>
                                <Ionicons name="ellipsis-vertical" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    /* Normal Chat Header Bar */
                    <View style={styles.headerBar}>
                        <TouchableOpacity
                            style={styles.headerIconButton}
                            onPress={() => router.back()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
                        </TouchableOpacity>

                        <View style={styles.headerUserInfo}>
                            <View style={styles.avatarWrapper}>
                                <Image source={{ uri: userAvatar }} style={styles.headerAvatar} />
                                <View style={styles.onlineBadge} />
                            </View>
                            <View style={styles.headerTextGroup}>
                                <Text style={styles.headerUserName}>{userName}</Text>
                                <Text style={styles.headerUserStatus}>Active now</Text>
                            </View>
                        </View>

                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={() => toast.info(`Calling ${userName}...`)}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="call-outline" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.headerIconButton}
                                onPress={() => setMenuVisible(true)}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="ellipsis-vertical" size={20} color={Palette.neutrals.white} />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Dropdown Menu Modal */}
                <Modal
                    visible={menuVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setMenuVisible(false)}
                >
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={() => setMenuVisible(false)}
                    >
                        <View style={styles.dropdownMenu}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => handleMenuOption('Pin Chat')}
                            >
                                <Text style={styles.menuItemText}>Pin Chat</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => handleMenuOption('Lock Chat')}
                            >
                                <Text style={styles.menuItemText}>Lock Chat</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => handleMenuOption('Clear Chat')}
                            >
                                <Text style={styles.menuItemText}>Clear Chat</Text>
                            </TouchableOpacity>

                            <View style={styles.menuDivider} />

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => handleMenuOption('Report Chat')}
                            >
                                <Text style={styles.menuItemText}>Report Chat</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>

                {/* Messages List Area */}
                <View style={styles.chatBackground}>
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.messagesListContent}
                        showsVerticalScrollIndicator={false}
                        ListHeaderComponent={() => (
                            <View style={styles.dateHeaderContainer}>
                                <View style={styles.dateHeaderBadge}>
                                    <Text style={styles.dateHeaderText}>Today</Text>
                                </View>
                            </View>
                        )}
                        renderItem={({ item }) => {
                            const isSelected = selectedMessageIds.includes(item.id);

                            // System Notification Badge Component
                            if (item.isSystem) {
                                return (
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => handlePressMessage(item.id)}
                                        onLongPress={() => handleLongPressMessage(item.id)}
                                        style={styles.systemMessageContainer}
                                    >
                                        <View style={[styles.systemMessageCard, isSelected && styles.bubbleSelected]}>
                                            <Ionicons
                                                name="sparkles"
                                                size={15}
                                                color={Palette.primary.darkGreen}
                                                style={styles.systemIcon}
                                            />
                                            <Text style={styles.systemMessageText}>{item.text}</Text>
                                        </View>
                                        <Text style={styles.systemMessageTime}>{item.timestamp}</Text>
                                    </TouchableOpacity>
                                );
                            }

                            // Outgoing Right Bubble
                            if (item.isSender) {
                                return (
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => handlePressMessage(item.id)}
                                        onLongPress={() => handleLongPressMessage(item.id)}
                                        style={[
                                            styles.bubbleWrapperRight,
                                            isSelected && styles.bubbleSelected,
                                        ]}
                                    >
                                        <View style={styles.outgoingBubble}>
                                            <Text style={styles.outgoingText}>{item.text}</Text>
                                            <View style={styles.timestampRowRight}>
                                                <Text style={styles.outgoingTimestamp}>{item.timestamp}</Text>
                                                <Ionicons name="checkmark-done" size={14} color="#A7F3D0" />
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            }

                            // Incoming Left Bubble
                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => handlePressMessage(item.id)}
                                    onLongPress={() => handleLongPressMessage(item.id)}
                                    style={[
                                        styles.bubbleWrapperLeft,
                                        isSelected && styles.bubbleSelected,
                                    ]}
                                >
                                    <View style={styles.incomingBubble}>
                                        <Text style={styles.incomingText}>{item.text}</Text>
                                        <Text style={styles.incomingTimestamp}>{item.timestamp}</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>

                {/* Bottom Input Action Bar */}
                <View style={styles.bottomInputContainer}>
                    <TouchableOpacity style={styles.attachmentButton} activeOpacity={0.7}>
                        <Ionicons name="add" size={22} color={Palette.primary.darkGreen} />
                    </TouchableOpacity>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            placeholder="Type a message..."
                            placeholderTextColor="#9CA3AF"
                            style={styles.input}
                            value={inputText}
                            onChangeText={setInputText}
                            multiline={false}
                            onSubmitEditing={handleSendMessage}
                        />

                        <TouchableOpacity style={styles.emojiButton} activeOpacity={0.7}>
                            <Ionicons name="happy-outline" size={20} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    {inputText.trim().length > 0 ? (
                        <TouchableOpacity
                            style={styles.sendIconButton}
                            onPress={handleSendMessage}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="send" size={16} color={Palette.neutrals.white} style={{ marginLeft: 2 }} />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.micButton} activeOpacity={0.7}>
                            <Ionicons name="mic-outline" size={20} color={Palette.primary.darkGreen} />
                        </TouchableOpacity>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ChatDetails;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    keyboardAvoidingView: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
    },
    headerBar: {
        height: 60,
        backgroundColor: Palette.primary.darkGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.md,
    },
    headerLeftGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.md,
    },
    selectionCount: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    headerUserInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: SpacingScale.xs,
        gap: SpacingScale.sm,
    },
    avatarWrapper: {
        position: 'relative',
    },
    headerAvatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1.5,
        borderColor: Palette.neutrals.white,
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#10B981',
        borderWidth: 1.5,
        borderColor: Palette.primary.darkGreen,
    },
    headerTextGroup: {
        justifyContent: 'center',
    },
    headerUserName: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.neutrals.white,
    },
    headerUserStatus: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 11,
        color: '#A7F3D0',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    headerIconButton: {
        padding: SpacingScale.xs,
    },
    headerRightIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 56,
        right: 16,
        width: 150,
        backgroundColor: Palette.neutrals.white,
        borderRadius: 12,
        paddingVertical: 8,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
    },
    menuItem: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    },
    menuItemText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        color: Palette.neutrals.ink,
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginVertical: 4,
    },
    chatBackground: {
        flex: 1,
        backgroundColor: '#F4F7F5',
    },
    messagesListContent: {
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.md,
        gap: SpacingScale.md,
    },
    dateHeaderContainer: {
        alignItems: 'center',
        marginVertical: SpacingScale.xs,
    },
    dateHeaderBadge: {
        backgroundColor: '#E2E8F0',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    dateHeaderText: {
        ...Typography.caption,
        fontFamily: 'P600',
        fontSize: 11,
        color: '#64748B',
    },

    // System Message Card
    systemMessageContainer: {
        alignItems: 'center',
        marginVertical: SpacingScale.xs,
    },
    systemMessageCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EAF2EC',
        borderColor: '#C6E2CF',
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 8,
        maxWidth: '88%',
        gap: 6,
    },
    systemIcon: {
        marginRight: 2,
    },
    systemMessageText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 12,
        color: Palette.primary.darkGreen,
        textAlign: 'center',
        flexShrink: 1,
    },
    systemMessageTime: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 10,
        color: Palette.neutrals.ash,
        marginTop: 3,
    },

    // Left Incoming Bubble
    bubbleWrapperLeft: {
        alignSelf: 'flex-start',
        maxWidth: '82%',
        marginVertical: 2,
    },
    incomingBubble: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 18,
        borderBottomLeftRadius: 4,
        paddingHorizontal: 14,
        paddingVertical: 10,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 1,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    incomingText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        fontSize: 14,
        color: '#1F2937',
        lineHeight: 20,
    },
    incomingTimestamp: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 10,
        color: '#9CA3AF',
        alignSelf: 'flex-end',
        marginTop: 4,
    },

    // Right Outgoing Bubble
    bubbleWrapperRight: {
        alignSelf: 'flex-end',
        maxWidth: '82%',
        marginVertical: 2,
    },
    outgoingBubble: {
        backgroundColor: Palette.primary.darkGreen,
        borderRadius: 18,
        borderBottomRightRadius: 4,
        paddingHorizontal: 14,
        paddingVertical: 10,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    outgoingText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        fontSize: 14,
        color: Palette.neutrals.white,
        lineHeight: 20,
    },
    timestampRowRight: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 4,
        marginTop: 4,
    },
    outgoingTimestamp: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 10,
        color: '#E5E7EB',
    },

    bubbleSelected: {
        opacity: 0.7,
    },

    // Bottom Input Bar
    bottomInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: 10,
        backgroundColor: Palette.neutrals.white,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        gap: SpacingScale.sm,
    },
    attachmentButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 22,
        paddingHorizontal: 14,
        height: 42,
    },
    input: {
        flex: 1,
        fontFamily: 'P400',
        fontSize: 14,
        color: Palette.neutrals.ink,
        paddingVertical: 0,
    },
    emojiButton: {
        paddingLeft: 6,
    },
    micButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendIconButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: Palette.primary.darkGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
