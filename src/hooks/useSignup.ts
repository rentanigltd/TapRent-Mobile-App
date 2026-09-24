import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useState } from "react";

export interface SignupErrors {
  fullName?: string;
  phoneNumber?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function useSignup() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 fields
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Step 2 fields
  const [email, setEmail] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Errors state
  const [errors, setErrors] = useState<SignupErrors>({});

  const clearError = (field: keyof SignupErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateStep1 = () => {
    const newErrors: SignupErrors = {};
    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: SignupErrors = {};
    if (!email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else {
      if (validateStep2()) {
        let formattedPhone = phoneNumber.trim();
        if (formattedPhone.startsWith("0")) {
          formattedPhone = "+234" + formattedPhone.slice(1);
        } else if (!formattedPhone.startsWith("+")) {
          formattedPhone = "+234" + formattedPhone;
        }
        modal.success({
          title: "Registration Successful",
          message:
            "Registration details saved. Please select your account type.",
        });

        router.push({
          pathname: "/(auth)/account-type",
          params: {
            fullName,
            phoneNumber: formattedPhone,
            email,
            password,
            confirmPassword,
            referralCode,
          },
        });
      }
    }
  };

  const handleAppleSignIn = () => {
    toast.success("Connected to Apple!");
  };

  const handleGoogleSignIn = () => {
    toast.info("Connecting to Google...");
  };

  return {
    step,
    setStep,
    fullName,
    setFullName,
    phoneNumber,
    setPhoneNumber,
    email,
    setEmail,
    referralCode,
    setReferralCode,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    errors,
    clearError,
    handleNextStep,
    handleAppleSignIn,
    handleGoogleSignIn,
  };
}
