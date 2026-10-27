import { Palette, SpacingScale, Typography } from "@/constants/theme";
import type { PublicLandlordProfile } from "@/types/directory";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";

interface DirectoryLandlordCardProps {
  landlord: PublicLandlordProfile;
  isSaved: boolean;
  onToggleBookmark: () => void;
  onOpenProfile: () => void;
  onChat: () => void;
  isChatting?: boolean;
}

export function DirectoryLandlordCard({
  landlord,
  isSaved,
  onToggleBookmark,
  onOpenProfile,
  onChat,
  isChatting = false,
}: DirectoryLandlordCardProps) {
  const isVerified =
    landlord.verification_status === "verified" ||
    landlord.is_email_verified ||
    landlord.is_phone_verified;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onOpenProfile}
      >
        <View style={styles.cardHeader}>
          <View
            style={[styles.avatarPlaceholder, { backgroundColor: Palette.primary.lightGreen }]}
          >
            <Ionicons
              name="business"
              size={24}
              color={Palette.primary.darkGreen}
            />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{landlord.full_name}</Text>
              {isVerified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color="#059669"
                  />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardSubtitle}>
              {landlord.company_name ||
                (landlord.is_corporate
                  ? "Corporate Landlord"
                  : "Individual Landlord")}
            </Text>
          </View>

          <TouchableOpacity
            onPress={onToggleBookmark}
            style={styles.bookmarkBtn}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={20}
              color={isSaved ? Palette.primary.darkGreen : "#9CA3AF"}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.statText}>
              {landlord.is_corporate ? "Corporate Entity" : "Individual Owner"}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons
              name="home"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.statText}>
              {landlord.active_listings_count || 0} Active Listings
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Action Row */}
      <View style={styles.cardActionButtonsRow}>
        <TouchableOpacity
          style={[styles.cardSecondaryBtn, isChatting && { opacity: 0.65 }]}
          activeOpacity={0.8}
          disabled={isChatting}
          onPress={onChat}
        >
          {isChatting ? (
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          ) : (
            <>
              <Ionicons
                name="chatbubble-outline"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.cardSecondaryBtnText}>Chat</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardPrimaryBtn}
          activeOpacity={0.85}
          onPress={onOpenProfile}
        >
          <Ionicons name="home-outline" size={14} color="#FFFFFF" />
          <Text style={styles.cardPrimaryBtnText}>See Listings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Preserve the existing StyleSheet values for visual parity; a NativeWind migration
// is outside this presentation-only extraction.
const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.md,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMainInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  cardName: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: "#059669",
    fontSize: 10,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  bookmarkBtn: {
    padding: 6,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 8,
    marginTop: 4,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    height: 12,
    backgroundColor: "#E5E7EB",
  },
  cardActionButtonsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  cardSecondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  cardSecondaryBtnText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
  cardPrimaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Palette.primary.darkGreen,
  },
  cardPrimaryBtnText: {
    fontSize: 12,
    fontFamily: "P700",
    color: "#FFFFFF",
  },
});
