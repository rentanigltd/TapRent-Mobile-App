import { ConversationList } from '@/components/messages/ConversationList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Conversation } from '@/types/message';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Message = () => {
    const router = useRouter();
    const { toast } = useToast();
    const [conversations] = useState<Conversation[]>([]);
    const [isLoading] = useState<boolean>(false);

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
                    conversations={conversations}
                    isLoading={isLoading}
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