import {
  normalizeServiceProviderCategory,
  preserveValidSubCategories,
  resolveServiceProviderCategory,
} from "@/constants/serviceProviderTaxonomy";
import {
  selectAccountType,
  selectRefreshToken,
  selectUser,
} from "@/features/auth/authSelectors";
import {
  setTradeCategory,
  updateUserProfile
} from "@/features/auth/authSlice";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import {
  useGetTenantProfileQuery,
  useLogoutMutation,
} from "@/services/authApi";
import { useUpdateTenantProfileMutation } from "@/services/tenantApi";
import { GuarantorInfo } from "@/types/tenant";
import {
  buildTenantProfileUpdateWithGuarantor,
  isEligibleForGuarantorProfileRole,
} from "@/utils/guarantorForm";
import {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
} from "@/services/serviceProviderApi";
import {
  useGetAgentProfileQuery,
  useUpdateAgentProfileMutation,
} from "@/services/agentApi";
import {
  useGetUserProfileQuery,
  useUpdateGeneralKycMutation,
} from "@/services/userApi";
import { UpdateAgentProfilePayload } from "@/types/agent";
import { JobCategory } from "@/types/job";
import { UpdateServiceProviderProfilePayload } from "@/types/service-provider";
import { UpdateGeneralKycPayload } from "@/types/user";
import {
  backendRoleToAccountRole,
  normalizeBackendRole,
  resolveUserRoleInfo,
} from "@/utils/roles";
import {
  resolveServiceProviderProfileState,
  resolveServiceProviderVerificationState,
} from "@/utils/serviceProviderState";

import {
  clearAppSessionAndCache,
  updateStoredAuthUser
} from "@/utils/authStorage";
import { pickAndUploadImage } from "@/utils/cloudinary";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export function useProfile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const refreshToken = useSelector(selectRefreshToken);

  const [logoutApi] = useLogoutMutation();
  const {
    data: generalProfileRes,
    isLoading: isLoadingGeneralProfile,
    error: generalProfileError,
  } = useGetUserProfileQuery();
  const generalData = generalProfileRes?.data;

  const [updateGeneralKyc, { isLoading: isSavingGeneralKyc }] =
    useUpdateGeneralKycMutation();
  const [updateServiceProviderProfile, { isLoading: isSavingServiceProvider }] =
    useUpdateServiceProviderProfileMutation();
  const [updateAgentProfile, { isLoading: isSavingAgent }] =
    useUpdateAgentProfileMutation();
  const isSavingProfile = isSavingGeneralKyc || isSavingServiceProvider || isSavingAgent;

  const roleInfo = resolveUserRoleInfo({
    active_role: generalData?.active_role,
    activeRole: user?.activeRole,
    accountType: user?.accountType || accountType,
  });

  const isTenant = roleInfo.isTenant;
  const isAgent = roleInfo.isAgent;
  const isServiceProvider = roleInfo.isServiceProvider;
  const shouldFetchSpProfile =
    isServiceProvider || Boolean(generalData?.personas?.has_service_provider_profile);

  const {
    data: tenantProfileRes,
    isLoading: isLoadingTenantProfile,
    error: tenantProfileError,
    refetch: refetchTenantProfile,
  } = useGetTenantProfileQuery(undefined, {
    skip: !isTenant,
  });
  const tenantData = tenantProfileRes?.data;
  const [updateTenantProfile, { isLoading: isSavingGuarantor }] =
    useUpdateTenantProfileMutation();

  const {
    data: agentProfileRes,
    isLoading: isLoadingAgentProfile,
  } = useGetAgentProfileQuery(undefined, {
    skip: !isAgent,
  });
  const agentData = agentProfileRes?.data;

  const {
    data: serviceProviderProfileRes,
    isLoading: isLoadingServiceProviderProfile,
    error: serviceProviderProfileError,
  } = useGetServiceProviderProfileQuery(undefined, {
    skip: !shouldFetchSpProfile,
  });
  const serviceProviderData = serviceProviderProfileRes?.data;

  const spProfileState = resolveServiceProviderProfileState({
    generalData,
    isLoadingUserProfile: isLoadingGeneralProfile,
    userProfileError: generalProfileError,
    serviceProviderData,
    isLoadingSpProfile: isLoadingServiceProviderProfile,
    spProfileError: serviceProviderProfileError,
  });

  const spVerificationState = resolveServiceProviderVerificationState({
    generalData,
    isLoadingUserProfile: isLoadingGeneralProfile,
    userProfileError: generalProfileError,
    serviceProviderData,
    isLoadingSpProfile: isLoadingServiceProviderProfile,
    spProfileError: serviceProviderProfileError,
    profileState: spProfileState,
  });

  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Service Provider Edit Fields
  const [editBusinessName, setEditBusinessName] = useState("");
  const [editYearsExperience, setEditYearsExperience] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editSubCategories, setEditSubCategories] = useState<string[]>([]);
  const [editServiceRadiusKm, setEditServiceRadiusKm] = useState<number>(25);
  const [editCertifications, setEditCertifications] = useState<string[]>([]);
  const [isUploadingCert, setIsUploadingCert] = useState(false);

  // Agent Edit Fields
  const [editAgencyName, setEditAgencyName] = useState("");
  const [editLicenseNumber, setEditLicenseNumber] = useState("");
  const [editCacNumber, setEditCacNumber] = useState("");
  const [editAgentYearsExperience, setEditAgentYearsExperience] = useState("");
  const [editSpecialties, setEditSpecialties] = useState<string[]>([]);
  const [editOfficeStreet, setEditOfficeStreet] = useState("");
  const [editOfficeCity, setEditOfficeCity] = useState("");
  const [editOfficePostalCode, setEditOfficePostalCode] = useState("");

  const {
    stateName: editState,
    setStateName: setEditState,
    lga: editLga,
    setLga: setEditLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
  } = useLocationPicker(generalData?.kyc?.state || "");

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (generalData) {


      const effectiveName = user?.name || generalData.full_name || "";
      const effectivePhone = user?.phone || generalData.phone_number || "";
      const rawEffectiveRole =
        generalData.active_role ||
        user?.activeRole ||
        user?.accountType ||
        accountType;
      const effectiveRole =
        normalizeBackendRole(rawEffectiveRole) || rawEffectiveRole;
      const effectiveAccountType =
        backendRoleToAccountRole(effectiveRole) || effectiveRole;
      const effectiveAvatar = user?.avatar || generalData.kyc?.avatar_url || "";

      setEditName(effectiveName);
      setEditPhone(effectivePhone);
      if (generalData.kyc?.state) {
        setEditState(generalData.kyc.state);
      }
      if (generalData.kyc?.lga) {
        setEditLga(generalData.kyc.lga);
      }
      setEditAvatar(effectiveAvatar);

      dispatch(
        updateUserProfile({
          name: effectiveName,
          email: generalData.email,
          phone: effectivePhone,
          activeRole: effectiveRole,
          avatar: effectiveAvatar,
          kycStatus: generalData.kyc?.verification_status,
          country: generalData.kyc?.country,
          state: generalData.kyc?.state,
          lga: generalData.kyc?.lga,
          is_prime_user: generalData.is_prime_user,
          isPrimeUser: generalData.is_prime_user,
        }),
      );
      updateStoredAuthUser({
        full_name: effectiveName,
        name: effectiveName,
        email: generalData.email,
        phone_number: effectivePhone,
        phone: effectivePhone,
        active_role: effectiveRole,
        role: effectiveRole,
        accountType: effectiveAccountType,
        avatar: effectiveAvatar,
        kycStatus: generalData.kyc?.verification_status,
        country: generalData.kyc?.country,
        state: generalData.kyc?.state,
        lga: generalData.kyc?.lga,
        is_prime_user: generalData.is_prime_user,
        isPrimeUser: generalData.is_prime_user,
      });
    } else if (user) {
      setEditName(user.name || "");
      setEditPhone(user.phone || "");
      setEditAvatar(user.avatar || "");
    }
  }, [generalData, user, dispatch, accountType, setEditLga, setEditState]);

  useEffect(() => {
    if (serviceProviderData) {
      if (serviceProviderData.business_name) {
        setEditBusinessName(serviceProviderData.business_name);
      }
      if (serviceProviderData.category) {
        const canonicalCat =
          normalizeServiceProviderCategory(serviceProviderData.category) ||
          serviceProviderData.category;
        setEditCategory(canonicalCat);
        if (user?.tradeCategory !== canonicalCat) {
          dispatch(setTradeCategory(canonicalCat));
          updateStoredAuthUser({ tradeCategory: canonicalCat });
        }
      }
      if (serviceProviderData.years_of_experience !== undefined) {
        setEditYearsExperience(String(serviceProviderData.years_of_experience));
      }
      setEditSubCategories(preserveValidSubCategories(serviceProviderData.sub_categories));
      if (
        typeof serviceProviderData.service_radius_km === "number" &&
        Number.isFinite(serviceProviderData.service_radius_km) &&
        serviceProviderData.service_radius_km > 0
      ) {
        setEditServiceRadiusKm(serviceProviderData.service_radius_km);
      }
      setEditCertifications(
        Array.isArray(serviceProviderData.certifications)
          ? serviceProviderData.certifications.map((c) => c.trim()).filter(Boolean)
          : []
      );
    } else if (user?.tradeCategory) {
      const normalizedLocal =
        normalizeServiceProviderCategory(user.tradeCategory) || user.tradeCategory;
      setEditCategory(normalizedLocal);
    }
  }, [serviceProviderData, user?.tradeCategory, dispatch]);

  useEffect(() => {
    if (agentData) {
      if (agentData.agency_name) {
        setEditAgencyName(agentData.agency_name);
      }
      if (agentData.license_number) {
        setEditLicenseNumber(agentData.license_number);
      }
      if (agentData.cac_number) {
        setEditCacNumber(agentData.cac_number);
      }
      if (agentData.experience_years !== undefined && agentData.experience_years !== null) {
        setEditAgentYearsExperience(String(agentData.experience_years));
      }
      if (agentData.specialties && Array.isArray(agentData.specialties)) {
        setEditSpecialties(agentData.specialties);
      }
      if (agentData.office_address?.street) {
        setEditOfficeStreet(agentData.office_address.street);
      }
      if (agentData.office_address?.city) {
        setEditOfficeCity(agentData.office_address.city);
      }
      if (agentData.office_address?.postal_code) {
        setEditOfficePostalCode(agentData.office_address.postal_code);
      }
    }
  }, [agentData]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const userName =
    user?.name || generalData?.full_name || tenantData?.full_name || agentData?.full_name || "";
  const userEmail =
    generalData?.email || tenantData?.email || agentData?.email || user?.email || "";
  const userPhone =
    generalData?.phone_number || tenantData?.phone_number || agentData?.phone_number || user?.phone || "";
  const userAvatar =
    editAvatar ||
    generalData?.kyc?.avatar_url ||
    tenantData?.avatar_url ||
    tenantData?.profile_image_url ||
    user?.avatar ||
    "";
  const userLocation =
    generalData?.kyc?.lga && generalData?.kyc?.state
      ? `${generalData.kyc.lga}, ${generalData.kyc.state}${generalData.kyc.country ? `, ${generalData.kyc.country}` : ""}`
      : tenantData?.lga && tenantData?.state
        ? `${tenantData.lga}, ${tenantData.state}${tenantData.country ? `, ${tenantData.country}` : ""}`
        : "";

  const rawKycStatus = (
    generalData?.kyc?.verification_status ||
    tenantData?.verification_status ||
    agentData?.verification_status ||
    user?.kycStatus ||
    "unverified"
  ).toLowerCase();

  const verificationStatus =
    rawKycStatus === "verified"
      ? "Verified"
      : rawKycStatus === "pending"
      ? "Pending Review"
      : rawKycStatus === "declined" || rawKycStatus === "rejected"
      ? "Declined"
      : "Unverified";

  const handlePickAvatar = async () => {
    try {
      setIsUploadingAvatar(true);
      const url = await pickAndUploadImage();
      if (url) {
        setEditAvatar(url);
        toast.success("New profile photo uploaded!");
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.message || "Failed to upload profile photo",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // 90-Day Name Change Cooldown Calculation
  const lastNameChangeDate =
    (user as any)?.lastNameChangeDate ||
    (generalData as any)?.lastNameChangeDate ||
    (generalData?.kyc as any)?.last_name_change_at;

  let isNameLocked = false;
  let nameCooldownDaysRemaining = 0;

  if (lastNameChangeDate) {
    const lastChangeMs = new Date(lastNameChangeDate).getTime();
    if (!isNaN(lastChangeMs)) {
      const elapsedDays = Math.floor((Date.now() - lastChangeMs) / (1000 * 60 * 60 * 24));
      if (elapsedDays < 90) {
        isNameLocked = true;
        nameCooldownDaysRemaining = 90 - elapsedDays;
      }
    }
  }

  const handleSaveProfile = async () => {
    try {
      // 0. Enforce 90-day name change restriction
      const isNameChanged = editName.trim() && editName.trim() !== userName.trim();
      if (isNameChanged && isNameLocked) {
        modal.error({
          title: "Name Change Restricted",
          message: `Account name can only be changed once every 90 days to prevent identity fraud. You have ${nameCooldownDaysRemaining} day(s) remaining before you can update your name.`,
        });
        return;
      }

      // 0b. Pre-validate Service Provider category before mutating profile (SP-001)
      // Never fallback to a generic placeholder or overwrite a locked backend category.
      let resolvedSpCategory: JobCategory | null = null;
      if (isServiceProvider) {
        const lockedBackendCategory = serviceProviderData?.category?.trim();
        if (lockedBackendCategory) {
          const lockedResolution = resolveServiceProviderCategory(lockedBackendCategory);
          if (lockedResolution.status !== "supported") {
            modal.error({
              title: "Unsupported Trade Category",
              message:
                lockedResolution.reason ||
                `Your stored trade category ("${lockedBackendCategory}") is not supported by the current service catalog. Please contact support or complete trade verification.`,
            });
            return;
          }
          // Always preserve the existing locked backend category
          resolvedSpCategory = lockedResolution.category;
        } else {
          const candidateResolution = resolveServiceProviderCategory(editCategory);
          if (candidateResolution.status !== "supported") {
            modal.error({
              title: "Select a Supported Trade Category",
              message:
                candidateResolution.reason ||
                "Please select a valid primary trade category before saving your Service Provider profile.",
            });
            return;
          }
          resolvedSpCategory = candidateResolution.category;
        }
      }

      // 1. General Profile / KYC Update (Strict Postman Update Profile KYC contract)
      // Only include full_name when the user actually changed it to avoid triggering the 90-day name-change lock on unrelated profile edits.
      const kycPayload: UpdateGeneralKycPayload = {
        country: generalData?.kyc?.country || "Nigeria",
        state: editState || generalData?.kyc?.state || undefined,
        lga: editLga || generalData?.kyc?.lga || undefined,
        avatar_url: editAvatar || userAvatar || generalData?.kyc?.avatar_url || undefined,
      };
      if (isNameChanged && !isNameLocked && editName.trim()) {
        kycPayload.full_name = editName.trim();
      }

      // Preserve existing verified/submitted KYC identity fields; do not fabricate numbers
      if (generalData?.kyc?.id_type) {
        kycPayload.id_type = generalData.kyc.id_type;
      }
      if (generalData?.kyc?.id_number) {
        kycPayload.id_number = generalData.kyc.id_number;
      }
      if (generalData?.kyc?.id_image_url) {
        kycPayload.id_image_url = generalData.kyc.id_image_url;
      }

      const kycRes = await updateGeneralKyc(kycPayload).unwrap();
      if ((kycRes as any)?.error || (kycRes as any)?.success === false) {
        modal.error({
          title: "Update Failed",
          message: (kycRes as any)?.message || (kycRes as any)?.error || "Failed to update profile details",
        });
        return;
      }

      // KYC succeeded: sync local Redux state and stored auth user immediately
      const updatedLastNameChangeDate = isNameChanged
        ? new Date().toISOString()
        : (user as any)?.lastNameChangeDate;

      dispatch(
        updateUserProfile({
          name: editName,
          phone: editPhone,
          avatar: editAvatar || userAvatar,
          state: editState,
          lga: editLga,
          lastNameChangeDate: updatedLastNameChangeDate,
        } as any),
      );
      if (resolvedSpCategory) {
        dispatch(setTradeCategory(resolvedSpCategory));
      }
      updateStoredAuthUser({
        full_name: editName,
        name: editName,
        phone_number: editPhone,
        phone: editPhone,
        avatar: editAvatar || userAvatar,
        state: editState,
        lga: editLga,
        tradeCategory: resolvedSpCategory || user?.tradeCategory || undefined,
        lastNameChangeDate: updatedLastNameChangeDate,
      } as any);

      // 2. Service Provider Profile Update (if Service Provider)
      let spUpdateError: string | null = null;
      if (isServiceProvider && resolvedSpCategory) {
        try {
          const businessName =
            editBusinessName.trim() ||
            serviceProviderData?.business_name ||
            editName.trim() ||
            "Artisan Services";
          const parsedYears = editYearsExperience
            ? parseInt(editYearsExperience, 10)
            : (serviceProviderData?.years_of_experience ?? 1);

          const validRadiusKm =
            typeof editServiceRadiusKm === "number" &&
            Number.isFinite(editServiceRadiusKm) &&
            editServiceRadiusKm > 0
              ? editServiceRadiusKm
              : (serviceProviderData?.service_radius_km ?? 25);

          const spPayload: UpdateServiceProviderProfilePayload = {
            business_name: businessName,
            category: resolvedSpCategory,
            sub_categories: preserveValidSubCategories(editSubCategories),
            years_of_experience: Number.isNaN(parsedYears) ? 1 : parsedYears,
            certifications: editCertifications.map((c) => c.trim()).filter(Boolean),
            service_radius_km: validRadiusKm,
          };

          const spRes = await updateServiceProviderProfile(spPayload).unwrap();
          if ((spRes as any)?.error || (spRes as any)?.success === false) {
            spUpdateError = (spRes as any)?.message || (spRes as any)?.error || "Failed to update artisan profile";
          }
        } catch (err: any) {
          spUpdateError = err?.data?.message || err?.data?.error || err?.message || "Failed to update artisan profile";
        }
      }

      // 3. Agent Profile Update (if Agent)
      let agentUpdateError: string | null = null;
      if (isAgent) {
        try {
          const parsedYears = editAgentYearsExperience.trim()
            ? parseInt(editAgentYearsExperience.trim(), 10)
            : (agentData?.experience_years ?? undefined);

          const effectiveStreet = editOfficeStreet.trim() || agentData?.office_address?.street || undefined;
          const effectiveCity = editOfficeCity.trim() || agentData?.office_address?.city || undefined;
          const effectiveState = editState || agentData?.office_address?.state || generalData?.kyc?.state || undefined;
          const effectivePostal = editOfficePostalCode.trim() || agentData?.office_address?.postal_code || undefined;
          const effectiveCountry = agentData?.office_address?.country || generalData?.kyc?.country || "Nigeria";

          const hasAddressInfo = Boolean(effectiveStreet || effectiveCity || effectiveState || effectivePostal);

          const agentPayload: UpdateAgentProfilePayload = {
            agency_name: editAgencyName.trim() || agentData?.agency_name || undefined,
            license_number: editLicenseNumber.trim() || agentData?.license_number || undefined,
            cac_number: editCacNumber.trim() || agentData?.cac_number || undefined,
            experience_years: !Number.isNaN(parsedYears) ? parsedYears : undefined,
            specialties: editSpecialties.length > 0 ? editSpecialties : agentData?.specialties,
            office_address: hasAddressInfo
              ? {
                  street: effectiveStreet,
                  city: effectiveCity,
                  state: effectiveState,
                  postal_code: effectivePostal,
                  country: effectiveCountry,
                }
              : agentData?.office_address || undefined,
          };

          const agentRes = await updateAgentProfile(agentPayload).unwrap();
          if ((agentRes as any)?.error || (agentRes as any)?.success === false) {
            agentUpdateError = (agentRes as any)?.message || (agentRes as any)?.error || "Failed to update agent profile";
          }
        } catch (err: any) {
          agentUpdateError = err?.data?.message || err?.data?.error || err?.message || "Failed to update agent profile";
        }
      }

      // Handle partial failures with clear reporting
      if (agentUpdateError) {
        modal.error({
          title: "Partial Update Failure",
          message: `Personal profile was saved, but updating agency details failed: ${agentUpdateError}. Please check your agency information and try again.`,
        });
        return;
      }

      if (spUpdateError) {
        modal.error({
          title: "Partial Update Failure",
          message: `Personal profile was saved, but updating artisan details failed: ${spUpdateError}. Please check your artisan information and try again.`,
        });
        return;
      }

      modal.success({
        title: "Success",
        message: "Profile updated successfully!",
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error("[Update Profile Error]:", err);
      modal.error({
        title: "Error",
        message:
          err?.data?.message ||
          err?.data?.error ||
          err?.message ||
          "Failed to update profile details",
      });
    }
  };

  const handleLogoutPress = () => {
    modal.info({
      title: "Logout",
      message: "Are you sure you want to log out of your account?",
      confirmLabel: "Logout",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          await logoutApi({
            refresh_token: refreshToken || undefined,
          }).unwrap();
        } catch (error) {
          console.warn("Logout API error:", error);
        } finally {
          await clearAppSessionAndCache(dispatch);
          toast.info("Logged out successfully");
          router.replace("/(auth)/welcome");
        }
      },
    });
  };

  return {
    router,
    isEditing,
    setIsEditing,
    editName,
    setEditName,
    editPhone,
    setEditPhone,
    editAvatar,
    isUploadingAvatar,
    editState,
    editLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setEditLga,
    isSavingProfile,
    generalData,
    accountType,
    userName,
    userEmail,
    userPhone,
    userAvatar,
    userLocation,
    verificationStatus,
    isServiceProvider,
    serviceProviderData,
    isLoadingServiceProviderProfile,
    spProfileState,
    spVerificationState,
    editBusinessName,
    setEditBusinessName,
    editYearsExperience,
    setEditYearsExperience,
    editCategory,
    setEditCategory,
    editSubCategories,
    setEditSubCategories,
    editServiceRadiusKm,
    setEditServiceRadiusKm,
    editCertifications,
    setEditCertifications,
    isUploadingCert,
    handlePickCertification: async () => {
      try {
        setIsUploadingCert(true);
        const uploadedUrl = await pickAndUploadImage({});
        if (uploadedUrl) {
          setEditCertifications((prev) =>
            prev.includes(uploadedUrl) ? prev : [...prev, uploadedUrl]
          );
          toast.success("Certification uploaded!");
        }
      } catch (err: any) {
        modal.error({
          title: "Upload Failed",
          message: err?.message || "Failed to upload certification document",
        });
      } finally {
        setIsUploadingCert(false);
      }
    },
    handleRemoveCertification: (index: number) => {
      setEditCertifications((prev) => prev.filter((_, idx) => idx !== index));
    },
    isAgent,
    agentData,
    isLoadingAgentProfile,
    editAgencyName,
    setEditAgencyName,
    editLicenseNumber,
    setEditLicenseNumber,
    editCacNumber,
    setEditCacNumber,
    editAgentYearsExperience,
    setEditAgentYearsExperience,
    editSpecialties,
    setEditSpecialties,
    editOfficeStreet,
    setEditOfficeStreet,
    editOfficeCity,
    setEditOfficeCity,
    editOfficePostalCode,
    setEditOfficePostalCode,
    isPrimeUser: Boolean(user?.is_prime_user || user?.isPrimeUser || generalData?.is_prime_user),
    handlePickAvatar,
    handleSaveProfile,
    handleSaveGuarantorInfo: async (
      guarantor: GuarantorInfo
    ): Promise<{ ok: boolean; errorMessage?: string }> => {
      if (!isEligibleForGuarantorProfileRole(accountType) || !tenantData) {
        return {
          ok: false,
          errorMessage: "Tenant profile must be loaded before saving guarantor information.",
        };
      }
      try {
        const payload = buildTenantProfileUpdateWithGuarantor({
          existingProfile: tenantData,
          guarantor,
        });
        await updateTenantProfile(payload).unwrap();
        await refetchTenantProfile();
        toast.success("Guarantor information saved.");
        return { ok: true };
      } catch (err: any) {
        const errorMessage =
          err?.data?.message ||
          err?.data?.error ||
          err?.message ||
          "Failed to save guarantor information.";
        return { ok: false, errorMessage };
      }
    },
    isTenant,
    tenantData,
    isLoadingTenantProfile,
    tenantProfileError,
    refetchTenantProfile,
    isSavingGuarantor,
    handleLogoutPress,
    isNameLocked,
    nameCooldownDaysRemaining,
  };
}
