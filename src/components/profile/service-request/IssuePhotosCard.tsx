import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface IssuePhotosCardProps {
  photos: string[];
  isUploading: boolean;
  onPickImages: () => void;
  onRemovePhoto: (index: number) => void;
}

export function IssuePhotosCard({
  photos,
  isUploading,
  onPickImages,
  onRemovePhoto,
}: IssuePhotosCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.photoHeaderRow}>
        <Text style={styles.sectionTitle}>Photos of Issue ({photos.length}/3)</Text>
        {isUploading && <ActivityIndicator size="small" color={Palette.primary.darkGreen} />}
      </View>

      {/* Photo Gallery Grid */}
      {photos.length > 0 && (
        <View style={styles.photoGrid}>
          {photos.map((uri, idx) => (
            <View key={idx} style={styles.thumbnailContainer}>
              <Image source={{ uri }} style={styles.thumbnailImage} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => onRemovePhoto(idx)}
                activeOpacity={0.8}
              >
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Upload Button */}
      {photos.length < 3 && (
        <TouchableOpacity
          style={styles.uploadCard}
          activeOpacity={0.8}
          onPress={onPickImages}
          disabled={isUploading}
        >
          <Ionicons name="camera-outline" size={26} color={Palette.primary.darkGreen} />
          <Text style={styles.uploadTitle}>
            {photos.length === 0 ? 'Attach Photos of Issue' : 'Add Another Photo'}
          </Text>
          <Text style={styles.uploadSub}>Tap to open device gallery (Max 3 photos)</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  photoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  thumbnailContainer: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  removeBtn: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  uploadCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    borderStyle: 'dashed',
    gap: 4,
  },
  uploadTitle: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  uploadSub: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
});
