import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import React, { createContext, ReactNode, useEffect, useRef, useState } from "react";

interface BiometricContextType {
  supported: boolean;
  enabled: boolean;
  credentialsExist: boolean;
  biometricAttemptedRef: React.RefObject<boolean>;
  toggleEnabled: (value: boolean) => Promise<void>;
  saveCredentials: (email: string, password: string) => Promise<void>;
  biometricLogin: () => Promise<{ email: string; password: string }>;
  clearBiometricsLogin: () => Promise<void>;
}

export const BiometricContext = createContext<BiometricContextType>(
  {} as BiometricContextType
);

export const BiometricProvider = ({ children }: { children: ReactNode }) => {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [credentialsExist, setCredentialsExist] = useState(false);
  const biometricAttemptedRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (!hasHardware || !enrolled) return;

        setSupported(true);

        const stored = await SecureStore.getItemAsync("biometricEnabled");
        setEnabled(stored === "true");

        const email = await SecureStore.getItemAsync("email");
        const password = await SecureStore.getItemAsync("password");
        if (email && password) setCredentialsExist(true);
      } catch (err) {
        console.warn("Error initializing biometrics:", err);
      }
    })();
  }, []);

  const toggleEnabled = async (value: boolean) => {
    if (!value) {
      await SecureStore.deleteItemAsync("email");
      await SecureStore.deleteItemAsync("password");
      await SecureStore.deleteItemAsync("biometricEnabled");
      setEnabled(false);
      setCredentialsExist(false);
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Enable Biometric login",
    });

    if (result.success) {
      await SecureStore.setItemAsync("biometricEnabled", "true");
      setEnabled(true);
    }
  };

  const saveCredentials = async (email: string, password: string) => {
    await SecureStore.setItemAsync("email", email);
    await SecureStore.setItemAsync("password", password);
    setCredentialsExist(true);
  };

  const biometricLogin = async () => {
    if (!enabled) throw new Error("Biometric login is not enabled");

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Login with Biometrics",
    });
    if (!result.success) throw new Error("BiometricAuthentication failed");

    const email = await SecureStore.getItemAsync("email");
    const password = await SecureStore.getItemAsync("password");
    if (!email || !password) throw new Error("Kindly Login with credentials");

    return { email, password };
  };

  const clearBiometricsLogin = async () => {
    await SecureStore.deleteItemAsync("biometricEnabled");
    await SecureStore.deleteItemAsync("email");
    await SecureStore.deleteItemAsync("password");
    setEnabled(false);
    setCredentialsExist(false);
  };

  return (
    <BiometricContext.Provider
      value={{
        supported,
        enabled,
        biometricAttemptedRef,
        credentialsExist,
        toggleEnabled,
        saveCredentials,
        biometricLogin,
        clearBiometricsLogin,
      }}
    >
      {children}
    </BiometricContext.Provider>
  );
};
