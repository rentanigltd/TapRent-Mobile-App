import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftAccessory?: React.ReactNode;
  rightAccessory?: React.ReactNode;
  isPassword?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  hint,
  leftAccessory,
  rightAccessory,
  isPassword,
  secureTextEntry,
  containerStyle,
  inputContainerStyle,
  inputStyle,
  labelStyle,
  placeholderTextColor = Palette.neutrals.ash,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const isSecure = isPassword ? !isPasswordVisible : secureTextEntry;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {Boolean(label) && (
        <Text style={[styles.label, labelStyle]}>{label}</Text>
      )}

      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          Boolean(error) && styles.inputContainerError,
          inputContainerStyle,
        ]}
      >
        {leftAccessory}

        <TextInput
          style={[styles.input, inputStyle]}
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={isSecure}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={props.accessibilityLabel || label}
          accessibilityHint={error || hint}
          aria-invalid={Boolean(error)}
          {...props}
        />

        {isPassword ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.eyeButton}
            hitSlop={{ top: 2, bottom: 2, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            accessibilityHint="Toggles password visibility between plain text and hidden"
            accessibilityState={{ checked: isPasswordVisible }}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Palette.primary.forestGreen}
            />
          </TouchableOpacity>
        ) : (
          rightAccessory
        )}
      </View>

      {Boolean(error) ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : Boolean(hint) ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
};

export default AppInput;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SpacingScale.base,
    width: '100%',
  },
  label: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    overflow: 'hidden',
    paddingHorizontal: SpacingScale.md,
  },
  inputContainerFocused: {
    borderColor: Surface.inputFocus,
    borderWidth: 1.5,
  },
  inputContainerError: {
    borderColor: Palette.semantic.error,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minHeight: 46,
    ...Typography.bodyM,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    paddingVertical: 10,
    paddingHorizontal: SpacingScale.xs,
  },
  eyeButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    marginTop: SpacingScale.xs,
    marginLeft: SpacingScale['2xs'],
  },
  hintText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.xs,
    marginLeft: SpacingScale['2xs'],
  },
});
