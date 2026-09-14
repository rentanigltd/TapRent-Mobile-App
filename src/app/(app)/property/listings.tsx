import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { useGetPropertiesQuery } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function ListingsScreen() {
  const router = useRouter();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const reduxProperties = useSelector(selectAllProperties);

  const { data: apiProperties, isLoading } = useGetPropertiesQuery();

  const currentUserName = user?.name || (accountType === 'Landlord' ? 'Property Owner' : 'Verified Agent');
  const currentUserAvatar =
    user?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';

  // Merge API properties and Redux properties, mapping agent metadata to real user profile
  const rawListings = (apiProperties && apiProperties.length > 0) ? apiProperties : reduxProperties;

  const displayProperties: Property[] = rawListings.map((prop) => ({
    ...prop,
    agentName: currentUserName,
    agentAvatar: currentUserAvatar,
  }));

  const handlePropertyPress = (property: Property) => {
    router.push({
      pathname: '/(app)/property/details',
      params: { id: property.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity
          onPress={() => router.push('/(app)/property/create-listing')}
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
            properties={displayProperties}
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
