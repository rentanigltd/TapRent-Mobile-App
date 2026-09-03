import { StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const Favourites = () => {
    return (
        <SafeAreaView style={styles.container}>
            <Text>Favourites</Text>
        </SafeAreaView>
    )
}

export default Favourites

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
})