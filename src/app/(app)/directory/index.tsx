import { Palette, SpacingScale, Typography } from "@/constants/theme";
import {
  PublicServiceProviderProfile,
  useDirectories,
} from "@/hooks/useDirectories";
import { useGetEntitlementsQuery } from "@/services/billingApi";
import { useCreateConversationMutation } from "@/services/chatApi";
import { PublicAgentProfile, PublicLandlordProfile } from "@/types/directory";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DirectoryScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    landlordsList,
    agentsList,
    serviceProvidersList,
    isLoading,
    refreshing,
    handleRefresh,
    toggleSaveToDirectory,
    isItemSaved,
    autoAddToDirectoryOnEngagement,
  } = useDirectories();

  const { data: entitlements } = useGetEntitlementsQuery();
  const [createConversation] = useCreateConversationMutation();

  const hasJobPlugAccess = React.useMemo(() => {
    return Boolean(
      entitlements?.some(
        (e) =>
          e.service_code === "job_plug" &&
          (e.has_access || e.status === "active"),
      ),
    );
  }, [entitlements]);

  // Service Request Modal State
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    name: string;
    role: string;
  } | null>(null);
  const [requestTitle, setRequestTitle] = useState("");
  const [requestDescription, setRequestDescription] = useState("");
  const [requestUrgency, setRequestUrgency] = useState<
    "Normal" | "Urgent" | "Emergency"
  >("Normal");
  const [requestDate, setRequestDate] = useState("Today");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [passModalVisible, setPassModalVisible] = useState(false);

  const openServiceRequest = (id: string, name: string, role: string) => {
    setSelectedRecipient({ id, name, role });
    if (!hasJobPlugAccess) {
      setPassModalVisible(true);
      return;
    }
    setRequestTitle("");
    setRequestDescription("");
    setRequestUrgency("Normal");
    setRequestDate("Today");
    setRequestModalVisible(true);
  };

  const handleSendServiceRequest = async () => {
    if (!requestTitle.trim() || !requestDescription.trim()) {
      toast.error("Please enter a request title and description.");
      return;
    }
    if (!selectedRecipient?.id) {
      toast.error("Recipient not found.");
      return;
    }

    try {
      setIsSubmittingRequest(true);
      const messageBody = `[${requestTitle.trim()}]\n${requestDescription.trim()}\nUrgency: ${requestUrgency}\nTarget Date: ${requestDate}`;
      const res = await createConversation({
        recipient_id: selectedRecipient.id,
        context_type: "service_request",
        context_id: `srv_dir_${Date.now()}`,
        initial_message: messageBody,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: "Request Failed",
          message: (res as any)?.message || (res as any)?.error || "Failed to submit service request.",
        });
        return;
      }

      setRequestModalVisible(false);
      autoAddToDirectoryOnEngagement(
        selectedRecipient.id,
        selectedRecipient.name,
      );

      modal.success({
        title: "Service Request Sent",
        message: `Your request has been delivered to ${selectedRecipient.name}. They have been added to your directory for progress tracking!`,
      });

      const conversationId = res?.data?.id || (res as any)?.id;
      if (conversationId) {
        router.push({
          pathname: "/(app)/message/details",
          params: { id: conversationId, userName: selectedRecipient.name },
        });
      }
    } catch (err: any) {
      modal.error({
        title: "Request Failed",
        message:
          err?.data?.message ||
          err?.message ||
          "Failed to submit service request.",
      });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const renderAgentCard = ({ item }: { item: PublicAgentProfile }) => {
    const isVerified =
      item.verification_status === "verified" ||
      item.is_email_verified ||
      item.is_phone_verified;
    const rating = item.rating || 5.0;
    const isSaved = isItemSaved(item.id);

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() =>
            router.push(`/(app)/directory/agent/${item.id}` as any)
          }
        >
          <View style={styles.cardHeader}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons
                name="briefcase"
                size={24}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.cardMainInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.cardName}>{item.full_name}</Text>
                {isVerified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color="#059669"
                    />
                    <Text style={styles.verifiedText}>Verified Agent</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardSubtitle}>
                {item.agency_name || "Independent Real Estate Agent"}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => toggleSaveToDirectory(item.id, item.full_name)}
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
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.statText}>{rating.toFixed(1)} Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons
                name="home"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.statText}>
                {item.active_listings_count || 0} Active Listings
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Action Row */}
        <View style={styles.cardActionButtonsRow}>
          <TouchableOpacity
            style={styles.cardSecondaryBtn}
            activeOpacity={0.8}
            onPress={() =>
              router.push({
                pathname: "/(app)/message/details",
                params: { id: item.id, userName: item.full_name },
              })
            }
          >
            <Ionicons
              name="chatbubble-outline"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.cardSecondaryBtnText}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cardPrimaryBtn}
            activeOpacity={0.85}
            onPress={() => openServiceRequest(item.id, item.full_name, "Agent")}
          >
            <Ionicons name="send-outline" size={14} color="#FFFFFF" />
            <Text style={styles.cardPrimaryBtnText}>Request Service</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderLandlordCard = ({ item }: { item: PublicLandlordProfile }) => {
    const isVerified =
      item.verification_status === "verified" ||
      item.is_email_verified ||
      item.is_phone_verified;
    const isSaved = isItemSaved(item.id);

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() =>
            router.push(`/(app)/directory/landlord/${item.id}` as any)
          }
        >
          <View style={styles.cardHeader}>
            <View
              style={[styles.avatarPlaceholder, { backgroundColor: "#ECFDF5" }]}
            >
              <Ionicons
                name="business"
                size={24}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.cardMainInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.cardName}>{item.full_name}</Text>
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
                {item.company_name ||
                  (item.is_corporate
                    ? "Corporate Landlord"
                    : "Individual Landlord")}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => toggleSaveToDirectory(item.id, item.full_name)}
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
                {item.is_corporate ? "Corporate Entity" : "Individual Owner"}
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
                {item.active_listings_count || 0} Active Listings
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Action Row */}
        <View style={styles.cardActionButtonsRow}>
          <TouchableOpacity
            style={styles.cardSecondaryBtn}
            activeOpacity={0.8}
            onPress={() =>
              router.push({
                pathname: "/(app)/message/details",
                params: { id: item.id, userName: item.full_name },
              })
            }
          >
            <Ionicons
              name="chatbubble-outline"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.cardSecondaryBtnText}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cardPrimaryBtn}
            activeOpacity={0.85}
            onPress={() =>
              openServiceRequest(item.id, item.full_name, "Landlord")
            }
          >
            <Ionicons name="send-outline" size={14} color="#FFFFFF" />
            <Text style={styles.cardPrimaryBtnText}>Contact Landlord</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderServiceProviderCard = ({
    item,
  }: {
    item: PublicServiceProviderProfile;
  }) => {
    const isSaved = isItemSaved(item.id);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View
            style={[styles.avatarPlaceholder, { backgroundColor: "#EFF6FF" }]}
          >
            <Ionicons name="construct" size={24} color="#2563EB" />
          </View>
          <View style={styles.cardMainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{item.full_name}</Text>
              {item.is_verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={14} color="#059669" />
                  <Text style={styles.verifiedText}>Certified</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.cardSubtitle,
                { color: "#2563EB", fontFamily: "P600" },
              ]}
            >
              {item.trade}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => toggleSaveToDirectory(item.id, item.full_name)}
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
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.statText}>{item.rating.toFixed(1)} Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="checkmark-done-circle" size={14} color="#059669" />
            <Text style={styles.statText}>
              {item.completed_jobs_count} Jobs Done
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={14} color="#4B5563" />
            <Text style={styles.statText}>{item.location}</Text>
          </View>
        </View>

        {item.bio && (
          <Text style={styles.spBioText} numberOfLines={2}>
            {item.bio}
          </Text>
        )}

        {/* Action Row */}
        <View style={styles.cardActionButtonsRow}>
          <TouchableOpacity
            style={styles.cardSecondaryBtn}
            activeOpacity={0.8}
            onPress={() =>
              router.push({
                pathname: "/(app)/message/details",
                params: { id: item.id, userName: item.full_name },
              })
            }
          >
            <Ionicons
              name="chatbubble-outline"
              size={14}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.cardSecondaryBtnText}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cardPrimaryBtn}
            activeOpacity={0.85}
            onPress={() =>
              openServiceRequest(item.id, item.full_name, "Service Provider")
            }
          >
            <Ionicons name="construct-outline" size={14} color="#FFFFFF" />
            <Text style={styles.cardPrimaryBtnText}>Request Service</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Professional Directory</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.content}>
        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Palette.neutrals.ash} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              activeTab === "agents"
                ? "Search agents by name or agency..."
                : activeTab === "landlords"
                  ? "Search landlords by name or company..."
                  : "Search certified artisans by trade or name..."
            }
            placeholderTextColor={Palette.neutrals.ash}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={Palette.neutrals.ash}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Tab Selection */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === "agents" && styles.activeTabBtn,
            ]}
            activeOpacity={0.8}
            onPress={() => setActiveTab("agents")}
          >
            <Ionicons
              name="people"
              size={16}
              color={
                activeTab === "agents"
                  ? Palette.primary.darkGreen
                  : Palette.neutrals.ash
              }
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "agents" && styles.activeTabText,
              ]}
            >
              Agents
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === "landlords" && styles.activeTabBtn,
            ]}
            activeOpacity={0.8}
            onPress={() => setActiveTab("landlords")}
          >
            <Ionicons
              name="home"
              size={16}
              color={
                activeTab === "landlords"
                  ? Palette.primary.darkGreen
                  : Palette.neutrals.ash
              }
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "landlords" && styles.activeTabText,
              ]}
            >
              Landlords
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabBtn,
              activeTab === "service_providers" && styles.activeTabBtn,
            ]}
            activeOpacity={0.8}
            onPress={() => setActiveTab("service_providers")}
          >
            <Ionicons
              name="construct"
              size={16}
              color={
                activeTab === "service_providers"
                  ? Palette.primary.darkGreen
                  : Palette.neutrals.ash
              }
            />
            <Text
              style={[
                styles.tabText,
                activeTab === "service_providers" && styles.activeTabText,
              ]}
            >
              Artisans
            </Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        {isLoading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>
              Loading {activeTab.replace("_", " ")}...
            </Text>
          </View>
        ) : activeTab === "agents" ? (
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
                <Ionicons
                  name="people-outline"
                  size={48}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.emptyTitle}>No agents found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery
                    ? `No results matching "${searchQuery}"`
                    : "No agents available."}
                </Text>
              </View>
            }
          />
        ) : activeTab === "landlords" ? (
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
                <Ionicons
                  name="business-outline"
                  size={48}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.emptyTitle}>No landlords found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery
                    ? `No results matching "${searchQuery}"`
                    : "No landlords available."}
                </Text>
              </View>
            }
          />
        ) : (
          <FlatList
            data={serviceProvidersList}
            keyExtractor={(item) => item.id}
            renderItem={renderServiceProviderCard}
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
                <Ionicons
                  name="construct-outline"
                  size={48}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.emptyTitle}>
                  No service providers found
                </Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery
                    ? `No results matching "${searchQuery}"`
                    : "No artisans registered yet."}
                </Text>
              </View>
            }
          />
        )}
      </View>

      {/* SERVICE REQUEST SUBMISSION MODAL */}
      <Modal
        visible={requestModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRequestModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.requestIconBadge}>
                  <Ionicons
                    name="paper-plane"
                    size={22}
                    color={Palette.primary.darkGreen}
                  />
                </View>
                <Text style={styles.modalTitle}>Submit Service Request</Text>
                <Text style={styles.modalSubtitle}>
                  Direct dispatch to {selectedRecipient?.name} (
                  {selectedRecipient?.role})
                </Text>
              </View>

              <Text style={styles.fieldLabel}>Request / Task Title *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Inverter Battery Check / AC Leakage..."
                placeholderTextColor="#9CA3AF"
                value={requestTitle}
                onChangeText={setRequestTitle}
              />

              <Text style={styles.fieldLabel}>Detailed Description *</Text>
              <TextInput
                style={styles.modalTextArea}
                placeholder="Describe what needs to be fixed or inspected..."
                placeholderTextColor="#9CA3AF"
                value={requestDescription}
                onChangeText={setRequestDescription}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.fieldLabel}>Urgency</Text>
              <View style={styles.urgencyRow}>
                {(["Normal", "Urgent", "Emergency"] as const).map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    style={[
                      styles.urgencyPill,
                      requestUrgency === lvl && styles.urgencyPillActive,
                    ]}
                    onPress={() => setRequestUrgency(lvl)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.urgencyText,
                        requestUrgency === lvl && styles.urgencyTextActive,
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Target Date</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Today, Tomorrow, or specific date"
                placeholderTextColor="#9CA3AF"
                value={requestDate}
                onChangeText={setRequestDate}
              />

              <View style={styles.autoAddNotice}>
                <Ionicons name="bookmark" size={14} color="#059669" />
                <Text style={styles.autoAddNoticeText}>
                  Engaging with {selectedRecipient?.name} will automatically
                  save them into your directory for future service needs and
                  ratings.
                </Text>
              </View>

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setRequestModalVisible(false)}
                  disabled={isSubmittingRequest}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalSubmitBtn,
                    isSubmittingRequest && { opacity: 0.6 },
                  ]}
                  onPress={handleSendServiceRequest}
                  disabled={isSubmittingRequest}
                >
                  {isSubmittingRequest ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalSubmitBtnText}>
                      Submit Request
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Job-Plug Pass / Proposals Entitlement Gating Modal */}
      <Modal
        visible={passModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPassModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPassModalVisible(false)}
        >
          <View style={[styles.modalCard, { padding: 20 }]}>
            <View style={{ alignItems: "center", marginBottom: 12 }}>
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: "#FFFBEB",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10,
                }}
              >
                <Ionicons name="hammer" size={26} color="#D97706" />
              </View>
              <Text style={[styles.modalTitle, { textAlign: "center" }]}>
                Job-Plug Pass Required
              </Text>
              <Text
                style={{
                  ...Typography.bodyS,
                  fontFamily: "P400",
                  color: Palette.neutrals.charcoal,
                  textAlign: "center",
                  marginTop: 6,
                  lineHeight: 20,
                }}
              >
                Direct service engagements with verified artisans and service
                providers require an active{" "}
                <Text
                  style={{
                    fontFamily: "P700",
                    color: Palette.primary.darkGreen,
                  }}
                >
                  Job-Plug Pass
                </Text>{" "}
                or proposals entitlement.
              </Text>
            </View>

            <View
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                padding: 12,
                gap: 8,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text
                  style={{
                    ...Typography.caption,
                    fontFamily: "P600",
                    color: Palette.neutrals.ink,
                  }}
                >
                  Direct artisan hotline & proposal requests
                </Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text
                  style={{
                    ...Typography.caption,
                    fontFamily: "P600",
                    color: Palette.neutrals.ink,
                  }}
                >
                  Priority quotation and escrow safety guarantee
                </Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text
                  style={{
                    ...Typography.caption,
                    fontFamily: "P600",
                    color: Palette.neutrals.ink,
                  }}
                >
                  Auto-sync with Document Vault & Progress Tracking
                </Text>
              </View>
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setPassModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Maybe Later</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalSubmitBtn,
                  { backgroundColor: Palette.primary.darkGreen },
                ]}
                onPress={() => {
                  setPassModalVisible(false);
                  router.push({
                    pathname: "/(app)/profile/premium",
                    params: { serviceCode: "job_plug" },
                  });
                }}
              >
                <Text style={styles.modalSubmitBtnText}>Get Job-Plug Pass</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  content: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.neutrals.white,
    marginHorizontal: SpacingScale.md,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.sm,
    paddingHorizontal: SpacingScale.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    height: 44,
    gap: SpacingScale.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: Palette.neutrals.white,
    marginHorizontal: SpacingScale.md,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    marginBottom: SpacingScale.sm,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  activeTabBtn: {
    backgroundColor: Palette.primary.paleGreen,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  activeTabText: {
    color: Palette.primary.darkGreen,
  },
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    gap: SpacingScale.md,
    paddingBottom: 40,
  },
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
  statDivider: {
    width: 1,
    height: 12,
    backgroundColor: "#E5E7EB",
  },
  statText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
    fontSize: 11,
  },
  spBioText: {
    fontSize: 11,
    fontFamily: "P400",
    color: "#6B7280",
    marginTop: 2,
    lineHeight: 16,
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SpacingScale["3xl"],
    gap: SpacingScale.sm,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  requestIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: "P400",
    color: "#6B7280",
    textAlign: "center",
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  modalInput: {
    height: 42,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: "P500",
    color: Palette.neutrals.ink,
  },
  modalTextArea: {
    height: 72,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 10,
    fontSize: 13,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    textAlignVertical: "top",
  },
  urgencyRow: {
    flexDirection: "row",
    gap: 8,
  },
  urgencyPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  urgencyPillActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  urgencyText: {
    fontSize: 12,
    fontFamily: "P500",
    color: "#4B5563",
  },
  urgencyTextActive: {
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  autoAddNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  autoAddNoticeText: {
    fontSize: 11,
    fontFamily: "P500",
    color: "#065F46",
    flex: 1,
    lineHeight: 16,
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontFamily: "P600",
    color: "#4B5563",
  },
  modalSubmitBtn: {
    flex: 1.5,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSubmitBtnText: {
    fontSize: 13,
    fontFamily: "P700",
    color: "#FFFFFF",
  },
});
