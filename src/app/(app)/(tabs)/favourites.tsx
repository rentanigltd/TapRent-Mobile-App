import { PropertyGrid } from '@/components/home/PropertyGrid';
import { EmptyState } from '@/components/ui/empty-state';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { selectFavoriteProperties } from '@/features/properties/propertiesSelectors';
import { toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetFavoritesQuery, useRemoveFavoriteMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const Favourites = () => {
  const router = useRouter();
  const { toast } = useToast();
  const dispatch = useDispatch();
  const reduxFavoriteProperties = useSelector(selectFavoriteProperties);

  const {
    data: favoritesRes,
    isLoading,
    isError,
    refetch,
  } = useGetFavoritesQuery();
  const [removeFavorite] = useRemoveFavoriteMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingRemovedIds, setPendingRemovedIds] = useState<Record<string, boolean>>({});

  const displayProperties = useMemo<Property[]>(() => {
    const baseList =
      favoritesRes !== undefined
        ? (favoritesRes?.data?.properties ?? []).map((p) => ({ ...p, isFavorite: true }))
        : isError
          ? []
          : reduxFavoriteProperties;

    return baseList.filter((p) => !pendingRemovedIds[String(p.id)]);
  }, [favoritesRes, isError, reduxFavoriteProperties, pendingRemovedIds]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      setPendingRemovedIds({});
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  const handleRetry = useCallback(() => {
    setPendingRemovedIds({});
    refetch();
  }, [refetch]);

  const handleExplorePress = useCallback(() => {
    router.push('/(app)/(tabs)');
  }, [router]);

  const handleSupportPress = useCallback(() => {
    router.push({
      pathname: '/(app)/message/details',
      params: {
        id: 'cnv_support',
        userName: 'RENTA Customer Support',
      },
    });
  }, [router]);

  const handleToggleFavorite = useCallback(
    async (propertyId: string) => {
      const key = String(propertyId);
      // Optimistically remove from shortlist and sync Redux state
      setPendingRemovedIds((prev) => ({ ...prev, [key]: true }));
      dispatch(toggleFavorite(propertyId));

      try {
        await removeFavorite(propertyId).unwrap();
        toast.info('Removed from favorites');
      } catch {
        // Roll back optimistic removal if server request fails
        setPendingRemovedIds((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        dispatch(toggleFavorite(propertyId));
        toast.error('Could not remove from favorites. Please try again.');
      }
    },
    [dispatch, removeFavorite, toast]
  );

  const handlePropertyPress = useCallback(
    (property: Property) => {
      router.push({
        pathname: '/(app)/property/details',
        params: { id: property.id },
      });
    },
    [router]
  );

  const showInitialSkeleton = isLoading && displayProperties.length === 0;
  const showErrorState = isError && !isLoading && displayProperties.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Favorites Header Bar */}
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Favourites
        </Text>
        <TouchableOpacity
          style={styles.supportButton}
          activeOpacity={0.75}
          onPress={handleSupportPress}
          accessibilityRole="button"
          accessibilityLabel="Customer Support"
        >
          <Ionicons name="headset" size={20} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      {/* Shortlist Content */}
      <View style={styles.contentWrapper}>
        {showInitialSkeleton ? (
          <PropertyGridSkeleton count={4} />
        ) : showErrorState ? (
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Shortlist"
            subtitle="We couldn't fetch your saved properties. Check your connection and try again."
            actionLabel="Retry"
            onAction={handleRetry}
          />
        ) : (
          <PropertyGrid
            properties={displayProperties}
            onPropertyPress={handlePropertyPress}
            onToggleFavorite={handleToggleFavorite}
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            ListHeaderComponent={
              displayProperties.length > 0 ? (
                <View style={styles.shortlistHeader}>
                  <Text style={styles.shortlistCount}>
                    {displayProperties.length}{' '}
                    {displayProperties.length === 1 ? 'saved property' : 'saved properties'}
                  </Text>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <EmptyState
                variant="empty"
                iconName="heart-outline"
                title="Your Shortlist Is Empty"
                subtitle="Save properties you like to compare them and revisit them anytime."
                actionLabel="Explore Properties"
                onAction={handleExplorePress}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default Favourites;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  supportButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  shortlistHeader: {
    marginBottom: SpacingScale.sm,
  },
  shortlistCount: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
    letterSpacing: 0.2,
  },
});