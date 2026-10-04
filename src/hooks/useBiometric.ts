import { BiometricContext } from "@/context/BiometricProvider";
import { useContext } from "react";

export const useBiometric = () => {
  const context = useContext(BiometricContext);
  if (!context) {
    throw new Error("useBiometric must be used within a BiometricProvider");
  }
  return context;
};
