import { Palette } from '@/constants/theme'
import { StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const More = () => {
    return (
        <SafeAreaView style={styles.container}>
            <Text>More</Text>
        </SafeAreaView>
    )
}

export default More

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
})