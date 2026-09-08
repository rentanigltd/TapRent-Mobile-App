import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

interface ListingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ListingsModal: React.FC<ListingsModalProps> = ({ visible, onClose }) => {
  const router = useRouter();
  const properties = useSelector(selectAllProperties);

  const handlePropertyPress = (property: Property) => {
    onClose();
    router.push({
      pathname: '/(app)/property/details',
      params: { id: property.id },
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Listings</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="add" size={24} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <PropertyGrid
            properties={properties}
            onPropertyPress={handlePropertyPress}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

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
});
