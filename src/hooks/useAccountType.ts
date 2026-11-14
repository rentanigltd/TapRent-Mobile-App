import {
  resolveServiceProviderCategory,
} from "@/constants/serviceProviderTaxonomy";
import { setAuthSuccess } from "@/features/auth/authSlice";
import { useRegisterMutation } from "@/services/authApi";
import { JobCategory } from "@/types/job";
import { AccountRole } from "@/types/user";
import { saveAuthSession } from "@/utils/authStorage";
import { setOnboardingCompleted } from "@/utils/onboardingStorage";
import {
  accountRoleToBackendRole,
  backendRoleToAccountRole,
  normalizeBackendRole,
} from "@/utils/roles";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";

export function useAccountType() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const params = useLocalSearchParams<{
    fullName?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    referralCode?: string;
  }>();

  const [selectedType, setSelectedType] = useState<AccountRole | null>(
    "Landlord",
  );
  const [selectedTrade, setSelectedTrade] = useState<string>("plumbing");

  const [registerUser, { isLoading: isRegistering }] = useRegisterMutation();
  const isSubmittingRef = useRef(false);

  const handleContinue = async () => {
    if (isSubmittingRef.current || isRegistering) {
      return;
    }

    if (!selectedType) {
      toast.info("Please select an account type to continue");
      return;
    }

    const backendRole = accountRoleToBackendRole(selectedType);
    if (!backendRole) {
      modal.error({
        title: "Invalid Account Type",
        message: "Please select a supported account role to continue.",
      });
      return;
    }

    let resolvedTradeCategory: JobCategory | undefined;
    if (backendRole === "service_provider") {
      const tradeResolution = resolveServiceProviderCategory(selectedTrade);
      if (tradeResolution.status !== "supported") {
        modal.error({
          title: "Unsupported Trade Category",
          message:
            tradeResolution.reason ||
            "Please select a supported trade category to continue.",
        });
        return;
      }
      resolvedTradeCategory = tradeResolution.category;
    }

    const payload = {
      password: params.password || "",
      confirm_password: params.confirmPassword || params.password || "",
      full_name: params.fullName || "",
      phone_number: params.phoneNumber || "",
      email: params.email || "",
      role: backendRole,
      referral_code: params.referralCode ? params.referralCode : undefined,
    };

    isSubmittingRef.current = true;
    try {
      const response = await registerUser(payload).unwrap();
      const token = response.data?.access_token || response.data?.token;
      const refreshToken = response.data?.refresh_token;

      if (response.success && response.data && token) {
        const returnedRole =
          normalizeBackendRole(response.data.user?.role) || backendRole;
        const displayRole =
          backendRoleToAccountRole(returnedRole) || selectedType;

        const userObj = {
          id: response.data.user?.id,
          full_name: response.data.user?.full_name || params.fullName,
          email: response.data.user?.email || params.email,
          phone_number: response.data.user?.phone_number || params.phoneNumber,
          role: returnedRole,
          active_role: returnedRole,
          accountType: displayRole,
          referral_code:
            response.data.user?.referral_code || params.referralCode,
          tradeCategory:
            backendRole === "service_provider"
              ? resolvedTradeCategory
              : undefined,
        };

        await saveAuthSession({
          token,
          refreshToken,
          user: userObj,
        });
        await setOnboardingCompleted();

        dispatch(
          setAuthSuccess({
            token,
            refresh_token: refreshToken,
            user: userObj,
          }),
        );
        modal.success({
          title: "Success",
          message: response.message || "Account registered successfully!",
        });
        router.replace("/(app)/(tabs)");
      } else if (response.success && response.message) {
        modal.success({
          title: "Success",
          message: response.message,
        });
        router.replace("/(auth)/welcome");
      } else {
        modal.error({
          title: "Error",
          message: response.error || "Registration failed",
        });
      }
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Registration failed";
      modal.error({
        title: "Error",
        message: errorMessage,
      });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return {
    router,
    selectedType,
    setSelectedType,
    selectedTrade,
    setSelectedTrade,
    isRegistering,
    handleContinue,
  };
}
