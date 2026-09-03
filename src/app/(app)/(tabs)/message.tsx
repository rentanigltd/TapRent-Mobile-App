import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { StyleSheet } from 'react-native'

const Message = () => {
    return (
        <ThemedView>
            <ThemedText>Message</ThemedText>
        </ThemedView>
    )
}

export default Message

const styles = StyleSheet.create({})