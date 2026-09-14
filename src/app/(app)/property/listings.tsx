import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useListings } from '@/hooks/useListings';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ListingsScreen() {
  const {
    properties,
    isLoading,
    handlePropertyPress,
    handleCreatePress,
    router,
  } = useListings();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity
          onPress={handleCreatePress}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={24} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          </View>
        ) : (
          <PropertyGrid
            properties={properties}
            onPropertyPress={handlePropertyPress}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  content: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
