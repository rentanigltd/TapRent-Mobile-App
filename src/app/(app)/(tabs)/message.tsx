import { StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const Message = () => {
    return (
        <SafeAreaView style={styles.container}>
            <Text>Message</Text>
        </SafeAreaView>
    )
}

export default Message

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
})