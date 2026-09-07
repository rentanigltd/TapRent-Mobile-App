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
        timestamp: '8:00am',
        isSender: false,
        isSystem: true,
        systemIcon: 'sparkles',
    },
    {
        id: '4',
        text: 'Rorem ipsum dolor sit amet, consectetur adipiscing elit.',
        timestamp: '8:02am',
        isSender: true,
    },
    {
        id: '5',
        text: 'Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.',
        timestamp: '8:00am',
        isSender: false,
    },
    {
        id: '6',
        text: 'Sorem ipsum dolor sit amet, consectetur adipiscing elit.',
        timestamp: '8:02am',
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
        <SafeAreaView style={styles.container} edges={['top']}>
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

                        <View style={styles.headerCenter}>
                            <Image source={{ uri: userAvatar }} style={styles.headerAvatar} />
                            <Text style={styles.headerUserName}>{userName}</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.headerIconButton}
                            onPress={() => setMenuVisible(true)}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="ellipsis-vertical" size={20} color={Palette.neutrals.white} />
                        </TouchableOpacity>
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
                        renderItem={({ item }) => {
                            const isSelected = selectedMessageIds.includes(item.id);

                            if (item.isSender) {
                                return (
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => handlePressMessage(item.id)}
                                        onLongPress={() => handleLongPressMessage(item.id)}
                                        style={[
                                            styles.bubbleContainerRight,
                                            isSelected && styles.bubbleSelected,
                                        ]}
                                    >
                                        <View style={styles.outgoingBubble}>
                                            <Text style={styles.outgoingText}>{item.text}</Text>
                                            <Text style={styles.outgoingTimestamp}>{item.timestamp}</Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            }

                            return (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => handlePressMessage(item.id)}
                                    onLongPress={() => handleLongPressMessage(item.id)}
                                    style={[
                                        styles.bubbleContainerLeft,
                                        isSelected && styles.bubbleSelected,
                                    ]}
                                >
                                    <View style={styles.incomingBubble}>
                                        <View style={styles.incomingContentRow}>
                                            <Text style={styles.incomingText}>{item.text}</Text>
                                            {item.isSystem && (
                                                <Ionicons
                                                    name="sparkles"
                                                    size={16}
                                                    color={Palette.primary.darkGreen}
                                                    style={styles.systemIcon}
                                                />
                                            )}
                                        </View>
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
                        <Ionicons name="attach-outline" size={24} color={Palette.primary.darkGreen} />
                    </TouchableOpacity>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            placeholder="Type a message"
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
                            <Ionicons name="send" size={18} color={Palette.neutrals.white} />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.micButton} activeOpacity={0.7}>
                            <Ionicons name="mic-outline" size={22} color={Palette.primary.darkGreen} />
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
        backgroundColor: Palette.neutrals.white,
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    headerBar: {
        height: 58,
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
    headerCenter: {
        flexDirection: 'column',
        alignItems: 'center',
    },
    headerAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        marginBottom: 2,
    },
    headerUserName: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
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
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    dropdownMenu: {
        position: 'absolute',
        top: 50,
        right: 16,
        width: 140,
        backgroundColor: Palette.neutrals.white,
        borderRadius: 10,
        paddingVertical: 6,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
    menuItem: {
        paddingVertical: 8,
        paddingHorizontal: 14,
    },
    menuItemText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        color: Palette.neutrals.ink,
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 4,
    },
    chatBackground: {
        flex: 1,
        backgroundColor: '#F7F9F7',
    },
    messagesListContent: {
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.md,
        gap: SpacingScale.md,
    },
    bubbleContainerLeft: {
        alignSelf: 'flex-start',
        maxWidth: '82%',
        borderRadius: 14,
    },
    bubbleContainerRight: {
        alignSelf: 'flex-end',
        maxWidth: '82%',
        borderRadius: 14,
    },
    bubbleSelected: {
        backgroundColor: 'rgba(26, 92, 58, 0.15)',
        borderRadius: 14,
    },
    incomingBubble: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 10,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    incomingContentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 6,
    },
    incomingText: {
        ...Typography.bodyS,
        fontFamily: 'P500',
        color: Palette.neutrals.ink,
        lineHeight: 18,
        flex: 1,
    },
    systemIcon: {
        marginLeft: 4,
    },
    incomingTimestamp: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 10,
        color: Palette.neutrals.ash,
        alignSelf: 'flex-end',
        marginTop: 4,
    },
    outgoingBubble: {
        backgroundColor: Palette.primary.darkGreen,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    outgoingText: {
        ...Typography.bodyS,
        fontFamily: 'P500',
        color: Palette.neutrals.white,
        lineHeight: 18,
    },
    outgoingTimestamp: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 10,
        color: '#D1D5DB',
        alignSelf: 'flex-end',
        marginTop: 4,
    },
    bottomInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.sm,
        backgroundColor: Palette.neutrals.white,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        gap: SpacingScale.sm,
    },
    attachmentButton: {
        padding: 4,
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Palette.neutrals.white,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 24,
        paddingHorizontal: 14,
        height: 42,
    },
    input: {
        flex: 1,
        fontFamily: 'P400',
        fontSize: 13,
        color: Palette.neutrals.ink,
        paddingVertical: 0,
    },
    emojiButton: {
        paddingLeft: 6,
    },
    micButton: {
        padding: 4,
    },
    sendIconButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Palette.primary.darkGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
