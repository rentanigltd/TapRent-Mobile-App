import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { LandlordTenantItem } from '@/types/landlord';
import { formatTenancyOptionLabel } from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

interface TenancySelectionPanelProps {
  isLandlord: boolean;
  isLoadingTenancies: boolean;
  isTenanciesError: boolean;
  tenanciesErrorMessage?: string | null;
  activeTenancies: LandlordTenantItem[];
  selectedTenancyId: string;
  selectedTenancy: LandlordTenantItem | null;
  tenancyIdError?: string;
  onSelectTenancy: (item: LandlordTenantItem) => void;
  onRetryTenancies: () => void;
  onSwitchToManual: () => void;
}

export function TenancySelectionPanel({
  isLandlord,
  isLoadingTenancies,
  isTenanciesError,
  tenanciesErrorMessage,
  activeTenancies,
  selectedTenancyId,
  selectedTenancy,
  tenancyIdError,
  onSelectTenancy,
  onRetryTenancies,
  onSwitchToManual,
}: TenancySelectionPanelProps) {
  return (
    <>
      <Text style={styles.fieldCaption}>Active tenancy *</Text>

      {!isLandlord ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateBoxTitle}>Your tenancies aren’t available here</Text>
          <Text style={styles.stateBoxText}>
            Tenancy selection is available for landlord accounts. You can still create a receipt by entering the details manually.
          </Text>
          <TouchableOpacity style={styles.inlineLinkBtn} onPress={onSwitchToManual}>
            <Text style={styles.inlineLinkText}>Enter details manually</Text>
          </TouchableOpacity>
        </View>
      ) : isLoadingTenancies ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={C.green} />
          <Text style={styles.loadingText}>Loading active tenancies...</Text>
        </View>
      ) : isTenanciesError ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateBoxTitle}>Unable to load tenancies</Text>
          <Text style={styles.stateBoxText}>
            {tenanciesErrorMessage || 'Failed to fetch active tenancies.'}
          </Text>
          <View style={styles.stateActionsRow}>
            <TouchableOpacity style={styles.inlineLinkBtn} onPress={onRetryTenancies}>
              <Text style={styles.inlineLinkText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.inlineLinkBtn} onPress={onSwitchToManual}>
              <Text style={styles.inlineLinkText}>Enter details manually</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : activeTenancies.length === 0 ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateBoxTitle}>No active tenancies found</Text>
          <Text style={styles.stateBoxText}>
            No active tenancies were found. You can enter your property and tenant details manually instead.
          </Text>
          <TouchableOpacity style={styles.inlineLinkBtn} onPress={onSwitchToManual}>
            <Text style={styles.inlineLinkText}>Enter details manually</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.tenancyList}>
          {activeTenancies.map((item) => {
            const id = item.tenancy_id || item.id;
            const isSelected = selectedTenancyId === id;
            return (
              <TouchableOpacity
                key={id}
                style={[styles.tenancyOptionCard, isSelected && styles.tenancyOptionCardActive]}
                onPress={() => onSelectTenancy(item)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={19}
                  color={isSelected ? C.green : C.subtle}
                />
                <View style={styles.tenancyOptionBody}>
                  <Text style={styles.tenancyOptionTitle}>{formatTenancyOptionLabel(item)}</Text>
                  <Text style={styles.tenancyOptionMeta}>Tenancy ID: {id}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {Boolean(tenancyIdError) && <Text style={styles.inlineFieldError}>{tenancyIdError}</Text>}

      {selectedTenancy && (
        <View style={styles.selectedPreviewBox}>
          <Ionicons name="checkmark-circle-outline" size={18} color={C.green} />
          <Text style={styles.selectedPreviewText}>
            {selectedTenancy.tenant_name}’s tenancy is selected. Property, tenant and rent period details will be filled automatically.
          </Text>
        </View>
      )}
    </>
  );
}

