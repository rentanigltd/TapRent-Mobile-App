import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useDirectories } from '@/hooks/useDirectories';
import { PublicAgentProfile, PublicLandlordProfile } from '@/types/directory';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DirectoryScreen() {
  const router = useRouter();
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    landlordsList,
    agentsList,
    isLoading,
    refreshing,
    handleRefresh,
  } = useDirectories();

  const renderAgentCard = ({ item }: { item: PublicAgentProfile }) => {
    const isVerified = item.verification_status === 'verified' || item.is_email_verified || item.is_phone_verified;
    const rating = item.rating || 5.0;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => router.push(`/(app)/directory/agent/${item.id}` as any)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="briefcase" size={24} color={Palette.primary.darkGreen} />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{item.full_name}</Text>
              {isVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#059669" />
                  <Text style={styles.verifiedText}>Verified Agent</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardSubtitle}>
              {item.agency_name || 'Independent Real Estate Agent'}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.statText}>{rating.toFixed(1)} Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="home" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.statText}>{item.active_listings_count || 0} Active Listings</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.viewProfileText}>View Profile & Listings</Text>
          <Ionicons name="chevron-forward" size={16} color={Palette.primary.darkGreen} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderLandlordCard = ({ item }: { item: PublicLandlordProfile }) => {
    const isVerified = item.verification_status === 'verified' || item.is_email_verified || item.is_phone_verified;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => router.push(`/(app)/directory/landlord/${item.id}` as any)}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.avatarPlaceholder, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="business" size={24} color={Palette.primary.darkGreen} />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{item.full_name}</Text>
              {isVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#059669" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardSubtitle}>
              {item.company_name || (item.is_corporate ? 'Corporate Landlord' : 'Individual Landlord')}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="shield-checkmark" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.statText}>{item.is_corporate ? 'Corporate Entity' : 'Individual Owner'}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="home" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.statText}>{item.active_listings_count || 0} Active Listings</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.viewProfileText}>View Profile & Properties</Text>
          <Ionicons name="chevron-forward" size={16} color={Palette.primary.darkGreen} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Directory & Profiles</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.content}>
        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Palette.neutrals.ash} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              activeTab === 'agents'
                ? 'Search agents by name or agency...'
                : 'Search landlords by name or company...'
            }
            placeholderTextColor={Palette.neutrals.ash}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          )}
        </View>

        {/* Tab Selection */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'agents' && styles.activeTabBtn]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('agents')}
          >
            <Ionicons
              name="people"
              size={18}
              color={activeTab === 'agents' ? Palette.primary.darkGreen : Palette.neutrals.ash}
            />
            <Text style={[styles.tabText, activeTab === 'agents' && styles.activeTabText]}>
              Verified Agents
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'landlords' && styles.activeTabBtn]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('landlords')}
          >
            <Ionicons
              name="home"
              size={18}
              color={activeTab === 'landlords' ? Palette.primary.darkGreen : Palette.neutrals.ash}
            />
            <Text style={[styles.tabText, activeTab === 'landlords' && styles.activeTabText]}>
              Landlords
            </Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        {isLoading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>
              Loading {activeTab === 'agents' ? 'Agents' : 'Landlords'} directory...
            </Text>
          </View>
        ) : activeTab === 'agents' ? (
          <FlatList
            data={agentsList}
            keyExtractor={(item, index) => item.id || `agent-${index}`}
            renderItem={renderAgentCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={Palette.primary.darkGreen}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={48} color={Palette.primary.darkGreen} />
                <Text style={styles.emptyTitle}>No agents found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery ? `No results matching "${searchQuery}"` : 'Directory is currently empty.'}
                </Text>
              </View>
            }
          />
        ) : (
          <FlatList
            data={landlordsList}
            keyExtractor={(item, index) => item.id || `landlord-${index}`}
            renderItem={renderLandlordCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={Palette.primary.darkGreen}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="business-outline" size={48} color={Palette.primary.darkGreen} />
                <Text style={styles.emptyTitle}>No landlords found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery ? `No results matching "${searchQuery}"` : 'Directory is currently empty.'}
                </Text>
              </View>
            }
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
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    paddingHorizontal: SpacingScale.md,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    marginBottom: SpacingScale.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
    marginBottom: SpacingScale.md,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  activeTabBtn: {
    backgroundColor: Palette.neutrals.white,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  activeTabText: {
    color: Palette.primary.darkGreen,
  },
  listContent: {
    gap: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
  },
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMainInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  cardName: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  verifiedText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: '#059669',
    fontSize: 10,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 10,
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#E5E7EB',
  },
  statText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  viewProfileText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  loadingContainer: {
    paddingVertical: SpacingScale['2xl'],
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: SpacingScale.xs,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  emptySubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
});
