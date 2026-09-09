import { BorderRadius, Palette, Typography } from '@/constants/theme';
import React, { useRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface OtpInputProps {
  length?: number;
  otp: string[];
  onChangeOtp: (otp: string[]) => void;
  error?: string;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  length = 4,
  otp,
  onChangeOtp,
  error,
}) => {
  const inputRefs = useRef<Array<TextInput | null>>([]);

  const handleTextChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    onChangeOtp(newOtp);

    if (text && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.otpContainer}>
        {Array.from({ length }).map((_, index) => {
          const digit = otp[index] || '';
          return (
            <TextInput
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              style={[
                styles.otpBox,
                Boolean(digit) && styles.otpBoxFilled,
                Boolean(error) && styles.otpBoxError,
              ]}
              value={digit}
              onChangeText={(text) => handleTextChange(text.slice(-1), index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          );
        })}
      </View>
      {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 8,
  },
  otpBox: {
    width: 52,
    height: 52,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    borderRadius: 12,
    textAlign: 'center',
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    backgroundColor: '#FFFFFF',
  },
  otpBoxFilled: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F3F9F5',
  },
  otpBoxError: {
    borderColor: Palette.semantic.error,
  },
  errorText: {
    ...Typography.caption,
    color: Palette.semantic.error,
    marginTop: 4,
    textAlign: 'center',
  },
});
