import { Palette, SpacingScale, Typography } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface ChatDateHeaderProps {
  date: string;
}

export const ChatDateHeader: React.FC<ChatDateHeaderProps> = React.memo(({ date }) => {
  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.dateText}>{date}</Text>
      </View>
    </View>
  );
});

ChatDateHeader.displayName = 'ChatDateHeader';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: SpacingScale.sm,
  },
  bubble: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dateText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11,
    color: '#4B5563',
  },
});

