import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface OtpInputProps {
  length?: number;
  otp: string[];
  onChangeOtp: (otp: string[]) => void;
  error?: string;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  length = 6,
  otp,
  onChangeOtp,
  error,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const isSixDigits = length >= 6;
  const gapSize = isSixDigits ? 8 : 12;

  const handleTextChange = (text: string, index: number) => {
    const cleanedText = text.replace(/[^0-9]/g, '');

    // Handle SMS auto-fill or copy-paste of multiple digits
    if (cleanedText.length > 1) {
      const newOtp = Array(length).fill('');
      const chars = cleanedText.slice(0, length).split('');
      chars.forEach((char, i) => {
        newOtp[i] = char;
      });
      onChangeOtp(newOtp);
      const targetFocusIndex = Math.min(chars.length, length - 1);
      inputRefs.current[targetFocusIndex]?.focus();
      return;
    }

    const newOtp = [...otp];
    // Ensure array length matches props
    while (newOtp.length < length) {
      newOtp.push('');
    }
    newOtp[index] = cleanedText.slice(-1);
    onChangeOtp(newOtp);

    if (cleanedText && index < length - 1) {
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
      <View style={[styles.otpContainer, { gap: gapSize }]}>
        {Array.from({ length }).map((_, index) => {
          const digit = otp[index] || '';
          const isFocused = focusedIndex === index;

          return (
            <TextInput
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              style={[
                styles.otpBox,
                Boolean(digit) && styles.otpBoxFilled,
                isFocused && styles.otpBoxFocused,
                Boolean(error) && styles.otpBoxError,
              ]}
              value={digit}
              onChangeText={(text) => handleTextChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex((prev) => (prev === index ? null : prev))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={length}
              selectTextOnFocus
              selectionColor={Palette.primary.darkGreen}
              accessibilityLabel={`Verification code digit ${index + 1} of ${length}`}
              aria-invalid={Boolean(error)}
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
    width: '100%',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    marginVertical: SpacingScale.sm,
  },
  otpBox: {
    flex: 1,
    minWidth: 38,
    maxWidth: 48,
    height: 52,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    textAlign: 'center',
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    backgroundColor: Surface.card,
  },
  otpBoxFilled: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
    color: Palette.primary.darkGreen,
  },
  otpBoxFocused: {
    borderColor: Surface.inputFocus,
    backgroundColor: Surface.card,
    borderWidth: 1.5,
  },
  otpBoxError: {
    borderColor: Palette.semantic.error,
    backgroundColor: Palette.semantic.errorLight,
  },
  errorText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    marginTop: SpacingScale.xs,
    textAlign: 'center',
  },
});

