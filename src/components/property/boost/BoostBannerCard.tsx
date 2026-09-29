import { Palette, SpacingScale } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";

export function BoostBannerCard() {
  return (
    <View style={styles.bannerCard}>
      <View style={styles.bannerTextContainer}>
        <Text style={styles.bannerTitle}>Accelerate Property Deals</Text>
        <Text style={styles.bannerSub}>
          Promote your listing to thousands of active verified tenants & buyers
          looking for properties.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 18,
    padding: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.primary.darkGreen,
  },
  bannerSub: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
});
