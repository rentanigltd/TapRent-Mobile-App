# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

### fix(chat): Fix KeyboardAvoidingView Alignment, Safe Area Insets & Auto-Scroll in Message Details Screen

- **Full-Screen `KeyboardAvoidingView` & Dynamic Safe Area Insets ([src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx))**:
  - Replaced `<SafeAreaView edges={['top']}>` wrapper with `useSafeAreaInsets()` so `<KeyboardAvoidingView>` spans the exact screen coordinate space (`frame.y = 0, frame.height = windowHeight`), eliminating the top-inset offset mismatch on iOS.
  - Enabled `behavior={Platform.OS === 'ios' ? 'padding' : 'height'}` so Android Edge-to-Edge properly lifts the chat input bar above the soft keyboard.
  - Applied dynamic bottom safe-area padding (`paddingBottom: isKeyboardVisible ? 0 : insets.bottom`) on the `ChatInputBar` wrapper so it clears the Home Indicator when closed and sits flush on top of the keyboard when open.
  - Added `keyboardShouldPersistTaps="handled"`, interactive keyboard dismissal, and automatic `scrollToEnd` when the keyboard opens; moved all 5 modals outside `KeyboardAvoidingView`.

### fix(navigation): Remove Duplicate Tenant Menu Keys (`documentVault`) & Add ID Deduplication in More Menu

- **Duplicate React Key Resolution ([src/hooks/useMoreMenu.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useMoreMenu.tsx))**:
  - Removed duplicate `"My Portal"` and `"Document Vault"` (`id: "documentVault"`) entries inside the `Tenant` role branch of `useMoreMenu.tsx`, which caused React to log a duplicate key `ERROR` on `<MoreMenuItemRow key={item.id} />`.
  - Converted imports of `MenuItem` and `MenuSection` from `@/components/more` to direct type-only imports.
- **Defensive ID Deduplication Guard ([src/components/more/MoreMenuSection.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/more/MoreMenuSection.tsx))**:
  - Added `seenIds` deduplication and falsy filtering on `section?.items` before mapping to `<MoreMenuItemRow />`.


### feat(client-review): Deliver Phase 2 Remediation (Postman KYC Payload, 90-Day Name Guard, Property View Parity, Inspection Attendance Completion & Job Search)

- **Postman Update Profile KYC Alignment & 90-Day Anti-Fraud Name Cooldown ([src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts), [src/components/profile/BasicInfoCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/BasicInfoCard.tsx), [src/components/profile/ProfileAvatarHero.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfileAvatarHero.tsx))**:
  - Implemented exact Postman `PATCH /user/profile` payload (`full_name`, `country`, `state`, `lga`, `id_type`, `id_number`, `id_image_url`, `avatar_url`).
  - Enforced 90-day anti-fraud cooldown on name updates: disabled name text input, displayed locked icon with remaining days indicator, and added pre-save validation guard.
- **Property View Parity & Dynamic Actions ([src/app/(app)/property/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx), [src/components/home/PropertyCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/PropertyCard.tsx))**:
  - Reorganized property view into the requested 7-section layout with prominent listing status badges (`FOR RENT`, `FOR SALE`, `SHORT LET`) and category badges.
  - Formatted short let pricing frequency as `/night` instead of defaulting to `/annum`.
  - Added dynamic publisher contact actions (`"Call Landlord"` vs `"Call Agent"` and `"Message Landlord"` vs `"Message Agent"`).
  - Kept `"Book Inspection"` permanently accessible in the bottom sticky action bar regardless of application status or landlord ownership.
- **Calendar Inspection Attendance Completion & Escrow Disclaimer ([src/app/(app)/profile/calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx), [src/hooks/useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts))**:
  - Renamed button from `"Confirm Host Attendance"` to `"Confirm Inspection Complete"`.
  - Added confirmation modal with clear escrow settlement disclaimer informing the tenant that verifying completion triggers the release of the inspection fee to the host/agent.
- **Service Provider Taxonomy & Trial Safeguard ([src/components/profile/ProfessionalInfoCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx), [src/hooks/useJobDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useJobDetails.ts))**:
  - Harmonized trade taxonomy: unlocked trade category selection during edit when profile is pending review so users can select from `SERVICE_PROVIDER_CATEGORIES`.
  - Added role check before claiming 30-day artisan trial to prevent raw `"Service provider account not found"` backend rejections.
- **Posted Jobs & Proposals Search Filter ([src/app/(app)/profile/jobs.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx))**:
  - Added search input bar to "My Jobs" / "My Proposals" screen to filter by job title, trade category, location, and description.

### fix(stability): Fix Android SwipeRefreshLayout CircularProgressDrawable Crash on Search & Filter Empty States

- **Android Native Crash Resolution ([src/components/home/ServiceProviderJobFeed.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx), [src/components/home/PropertyGrid.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/PropertyGrid.tsx), [src/app/(app)/(tabs)/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/index.tsx))**:
  - Eliminated `java.lang.ArrayIndexOutOfBoundsException: length=0; index=0` in `CircularProgressDrawable$Ring.setColorIndex` during search/filter zero-result transitions.
  - Consolidated `ServiceProviderJobFeed` into a single stable `<ScrollView>` container with persistent `RefreshControl` rather than unmounting and remounting separate scroll containers on filter keystrokes.
  - Added `ListEmptyComponent` support to `PropertyGrid` and integrated empty state handling directly inside the persistent `FlatList`, preventing unmount/remount transitions of native `SwipeRefreshLayout`.
  - Added missing `colors={[Palette.primary.darkGreen]}` prop to `RefreshControl` across all screens (`ServiceProviderJobFeed`, `PropertyGrid`, `listings.tsx`, `received-reviews.tsx`, `vault/[id].tsx`, `DirectoryListContent.tsx`).

### feat(client-review): Deliver Milestones 2, 3, and 4 (Rebranding, Keyboard Shift, Dynamic Amenities, Calendar Sorting, Artisan Directory & Wallet Billing)

- **Platform Rebranding to TapRent**:
  - Replaced all legacy user-facing "Renta" mentions across 30+ screens, components, alert copy, and hooks with official **TapRent** branding.
  - Updated URLs and callback handlers to `taprent.ng` and `taprent.app`.
- **Keyboard Usability & Shifting (7 Forms Resolved)**:
  - Added responsive `KeyboardAvoidingView` with platform-specific vertical offsets and `140px` bottom scroll padding across all 7 target forms:
    1. Tenant Assignment on Portal (`src/app/(app)/profile/add-tenant.tsx`)
    2. Persona Profile Switching (`src/app/(app)/profile/switch-type.tsx` & `src/app/(app)/verification/service-provider.tsx`)
    3. Inspection Inventory Log (`src/app/(app)/property/post-inspection.tsx` & `src/app/(app)/profile/calendar.tsx`)
    4. Adding Tenant to Property on Portal (`src/app/(app)/profile/add-tenant.tsx`)
    5. Job Creation / Post Job (`src/app/(app)/profile/post-job.tsx`)
    6. Service Provider Proposal Return (`src/components/jobs/SubmitProposalModal.tsx` & `src/app/(app)/service-provider/job-details.tsx`)
    7. Profile Info Update (`src/app/(app)/profile/index.tsx`)
- **Navigation & Routing Harmonization**:
  - Fixed "Document Vault" and "My Portal" more menu routing across Landlord, Tenant, Service Provider, and Agent roles in `src/hooks/useMoreMenu.tsx`.
- **Dynamic Property Type Amenities & Search Parity**:
  - Created `src/constants/propertyAmenities.ts` with tailored features for `Land` (Survey Plan, C of O, Governor's Consent, Perimeter Fencing), `Commercial` (Elevator, Three-Phase Power, Loading Docks, Workstation Desks), and `Residential`.
  - Harmonized `FilterModal.tsx` and `MatchAlertModal.tsx` to dynamically switch amenities and hide bedroom/bathroom filters when filtering for Land.
- **Listing Timestamp Display**:
  - Replaced static/vague "Recently" labels with relative and calendar timestamps (`formatPropertyTimePosted`) across `PropertyCard` and `details.tsx`.
- **Calendar Sorting & Universal 5-Point Checklist**:
  - Sorted inspections and schedule events with upcoming appointments first (ascending by date) followed by completed/cancelled ones.
  - Standardized the universal 5-question inspection checklist (running water, dedicated prepaid meter, tiled floors, security guard, dedicated parking).
- **Artisan Directory Visibility**:
  - Integrated `searchServiceProviders` in `serviceProviderApi.ts` and automated visibility for registered/setup service pro profiles in the Artisan directory.
  - Added direct profile navigation and operational state visibility for Agents and Service Providers.
- **Wallet Points Payment & Legal Notice Banner**:
  - Integrated wallet balance check and payment method prompt ("Pay with Wallet" vs "Pay with Paystack") for billing subscriptions and services in `useSubscriptions.ts`.
  - Added attorney review and court admissibility authentication notice banner across all legal document generation forms in `LegalDocLayout.tsx`.

### fix(client-review): Resolve P0 Critical Stability, Chat Routing, Signup Validation, and Verification Lock Issues

- **Search & Filter Typing Crash Fix ([src/hooks/useHome.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts))**:
  - Fixed runtime crash caused by `parseNumericPrice` calling `.replace()` on non-string price values; added defensive typing handling numbers, strings, and undefined.
  - Added null guards and `.filter(Boolean)` to `sourceProperties`, `displayedSponsoredProperties`, and `filteredProperties` to prevent uncaught exceptions when typing 3+ characters during search/filter queries.
- **Landlord Chat Routing & Ezekiel Removal ([src/hooks/useChatDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useChatDetails.ts), [src/components/porter/TenantLeaseCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/TenantLeaseCard.tsx), [src/app/(app)/profile/porter.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/porter.tsx))**:
  - Eliminated hardcoded demo fallback name `Agwu Ezekiel` and hardcoded demo messages.
  - Supported `recipientId` and `recipientName` query parameters; automatically resolves or creates direct conversation on mount.
  - Updated `TenantLeaseCard` and `porter.tsx` to pass genuine landlord/tenant names as `userName`.
  - Added phone dialer linking via `Linking.openURL('tel:...')` on the header call icon.
  - Enhanced `ChatMessageBubble` to support both `media_urls` and `media_url` with fullscreen preview on press.
- **Signup Phone Number Validation & Error Transparency ([src/components/auth/signup-step-one.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/auth/signup-step-one.tsx), [src/hooks/useSignup.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSignup.ts), [src/hooks/useAccountType.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useAccountType.ts))**:
  - Expanded `maxLength` on phone input to 16 characters to prevent truncation when pasting numbers with country codes or spaces.
  - Sanitized phone input by stripping whitespace and non-digits, standardizing to `+234XXXXXXXXXX`.
  - Trimmed registration payload values and exposed exact backend error messages via toast and modal.
- **ID Verification Premature Lock Prevention ([src/hooks/useVerification.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useVerification.ts))**:
  - Prevented locking new accounts in "VERIFICATION IN PROGRESS" when no document image or ID number has been uploaded; status evaluates to `unverified` so users can proceed with Step 1 upload.


### refactor(chat): Decompose Message Details Screen into Atomic Components and useChatDetails Hook

- **State & Action Hook Extraction ([src/hooks/useChatDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useChatDetails.ts))**:
  - Extracted comprehensive chat orchestration from 3,129-line monolith into a dedicated hook.
  - Encapsulated REST queries and mutations: `useGetConversationMessagesQuery`, `useGetConversationDetailsQuery`, `useDeleteMessageMutation`, `useMarkConversationReadMutation`, `useSendMessageMutation`, `useCheckReviewEligibilityQuery`, `useCreateReviewMutation`, and `useSubmitReportMutation`.
  - Integrated real-time synchronization via `useChatWebSocket` with debounce and optimistic local state reconciliation (`local_*`).
  - Added media attachments handling via `expo-image-picker` and Cloudinary uploads (`uploadImageToCloudinary`).
  - Extracted WhatsApp-style message replies (`reply_to`), multi-select mode with batch actions (copy/star/delete), uncertain delivery reconciliation, and counterpart review/report modal workflows.
- **Atomic UI Components & Reusability ([src/components/chat/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat))**:
  - Reused existing [`SwipeableMessageRow`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/messages/SwipeableMessageRow.tsx) from `@/components/messages/SwipeableMessageRow` for gesture reply actions.
  - Reused existing [`UserAvatar`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/avatar.tsx) from `@/utils/avatar` in `ChatHeader.tsx`.
  - Reused existing [`StarRating`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/review/StarRating.tsx) from `@/components/review/StarRating` in `ChatReviewModal.tsx`.
  - Created [`ChatHeader.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatHeader.tsx) with avatar, online indicator, typing status, and selection mode controls.
  - Created [`ChatMessageBubble.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatMessageBubble.tsx) supporting sender, receiver, system info badges, quote previews, media photos, timestamp, and status ticks (`sending`, `sent`, `delivered`, `read`, `failed` with retry trigger, `unknown`).
  - Created [`ChatDateHeader.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatDateHeader.tsx) for date bubble separators.
  - Created [`ChatQuoteReplyBar.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatQuoteReplyBar.tsx) for quote preview with dismiss action.
  - Created [`ChatInputBar.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatInputBar.tsx) for multiline text input, image attachment preview, and loading send button.
  - Created [`ChatOptionsModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatOptionsModal.tsx) for 3-dots actions.
  - Created [`ChatReportModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatReportModal.tsx) and [`ChatReviewModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatReviewModal.tsx) with keyboard-safe scrollable views.
  - Created [`ChatMediaPreviewModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatMediaPreviewModal.tsx) and [`ChatUncertainMessageModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/ChatUncertainMessageModal.tsx).
  - Added barrel exports in [`src/components/chat/index.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/chat/index.ts).
- **Screen Orchestration ([src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/message/details.tsx))**:
  - Reduced screen line count from 3,129 lines down to 236 lines (92.5% reduction) of clean declarative orchestration.
- **Automated Verification ([scripts/test_chat_details_refactor.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_chat_details_refactor.mjs))**:
  - Added 20 automated assertions verifying hook exports, atomic components, reusability, and screen integration.


### refactor(directory): Decompose Directory Screen into Atomic Components and useDirectoryScreen Hook

- **State & Action Hook Extraction ([src/hooks/useDirectoryScreen.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectoryScreen.ts))**:
  - Unified directory fetching (`useDirectories`), tab navigation, and search query state with debounced query clearing and dynamic search placeholders per tab.
  - Centralized conversation dispatch mutations (`handleChatWithAgent`, `handleChatWithLandlord`) with in-flight debouncing (`startingChatId`), fallback recipient resolution (`user_id || id`), and contextual chat initialization (`hire_agent` vs `direct`).
  - Extracted Service Request modal state (`requestModalVisible`, `selectedRecipient`, `requestUrgency`, `requestDate`, `isSubmittingRequest`), validation, submission (`POST /conversations` with `service_request`), directory auto-addition, and conversation routing.
  - Added dedicated navigation handlers (`handleOpenAgentProfile`, `handleOpenLandlordProfile`, `handleGoBack`).
- **Atomic UI Components & Reusability ([src/components/directory/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory))**:
  - Reused existing [`DirectoryLandlordCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/directory-landlord-card.tsx) without reinvention.
  - Reused existing [`EmptyState.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/empty-state.tsx) for empty states across agents, landlords, and artisans.
  - Created [`DirectoryHeader.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryHeader.tsx) for top navigation bar.
  - Created [`DirectorySearchBar.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectorySearchBar.tsx) for dedicated search input with dynamic placeholders and clear action.
  - Created [`DirectoryTabs.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryTabs.tsx) for tab switching (Agents, Landlords, Artisans).
  - Created [`DirectoryAgentCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryAgentCard.tsx) for agent cards with active listings counts, verified badges, rating, bookmark, and chat/listings actions.
  - Created [`DirectoryServiceProviderCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryServiceProviderCard.tsx) for artisan cards with completed jobs, certified badges, rating, location, bio, and service request actions.
  - Created [`DirectoryListContent.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryListContent.tsx) orchestrating pull-to-refresh lists and empty states.
  - Created [`ServiceRequestModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/ServiceRequestModal.tsx) for task title, description, urgency selector pills, target date, and auto-add notice.
  - Added barrel exports in [`src/components/directory/index.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/index.ts).
- **Screen Orchestration ([src/app/(app)/directory/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/directory/index.tsx))**:
  - Reduced screen line count from 1194 lines down to 109 lines of clean declarative composition.
- **Automated Verification ([scripts/test_directory_refactor.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_directory_refactor.mjs))**:
  - Added 22 automated assertions verifying hook exports, atomic components, reusability of existing components, and screen integration.

### refactor(more): Decompose More Tab into Atomic Components and useMoreMenu Hook

- **State & Menu Hook Extraction ([src/hooks/useMoreMenu.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useMoreMenu.tsx))**:
  - Encapsulated Redux user and session selectors (`selectUser`, `selectAccountType`, `selectRefreshToken`), Service Provider profile query (`useGetServiceProviderProfileQuery`), trade category formatting (`formatServiceProviderCategoryLabel`), and trial/subscription status text resolution.
  - Centralized action handlers for modal logout (`handleLogout` with session clearance), agent hiring requests, customer support navigation, profile navigation, and wallet navigation.
  - Extracted dynamic, role-aware menu sections builder for Landlord, Agent, Tenant, Service Provider, and default roles.
- **Atomic UI Components ([src/components/more/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/more))**:
  - Created `MoreHeader.tsx` for top title and customer support headset button.
  - Created `MoreProfileCard.tsx` reusing existing `UserAvatar` from `@/utils/avatar`, wallet shortcut icon button, user metadata, role/trade badges, and SP trial/subscription banner.
  - Created `MoreMenuItemRow.tsx` for individual menu rows supporting danger color variants and chevrons.
  - Created `MoreMenuSection.tsx` for section card groups with uppercase headings.
  - Added barrel exports in `src/components/more/index.ts`.
- **Screen Orchestration ([src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/more.tsx))**:
  - Decomposed screen from 829 lines down to 67 lines of declarative composition.
- **Automated Verification ([scripts/test_more_refactor.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_more_refactor.mjs))**:
  - Added 21 automated tests covering hook exports, atomic components, UserAvatar reusability, and screen integration.

### refactor(messages): Decompose Message Tab into Atomic Components and useConversations Hook

- **State & Sync Hook Extraction ([src/hooks/useConversations.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useConversations.ts))**:
  - Extracted conversation fetching, pagination (`currentPage`, `totalPages`, `hasMore`, `loadMore`), WebSocket debounced syncing via `useChatWebSocket`, unread counts aggregation, tab filtering (`all`, `property`, `service_request`), search query debouncing, and navigation handlers into a dedicated custom hook.
- **Atomic UI Components ([src/components/messages/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/messages))**:
  - Created `MessageHeader.tsx` for top title and action buttons (support and options menu).
  - Created `MessageSearchBar.tsx` for dedicated search input with badge counters and clear action.
  - Created `ConversationFilterTabs.tsx` for category filter pills (`All`, `Properties`, `Services`) with live unread counts.
  - Created `MessageOptionsModal.tsx` for 3-dots popup menu (search toggle, refresh, help).
  - Added barrel exports in `src/components/messages/index.ts` reusing existing `ConversationList`, `ConversationRow`, and `SwipeableMessageRow`.
- **Screen Orchestration ([src/app/(app)/(tabs)/message.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/message.tsx))**:
  - Refactored `message.tsx` from 538 lines down to ~90 lines of declarative composition.
- **Automated Verification ([scripts/test_message_refactor.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_message_refactor.mjs))**:
  - Added 29 automated assertions verifying hook exports, atomic components, prop contracts, and screen integration.

### fix(listings): Audit, Repair & Complete Configure Slots in Create Listing Step 2 (T24)

- **Pure Slot Validation, Estimation & Exact Payload Builders ([src/utils/listingSlots.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/listingSlots.ts))**:
  - Replaced dead Step 2 slot state with canonical `DraftInspectionSlotConfig` (`single` and `batch`) models grounded strictly in TapRent's documented `POST /properties/:property_id/inspection-slots`, `POST /properties/:property_id/inspection-slots/batch`, `GET /properties/:property_id/inspection-availability`, and `DELETE /inspection-slots/:inspection_id` endpoints.
  - Added strict calendar/time/numeric validators (`isValidIsoDate`, `parseTimeToMinutes`, `parseStrictNonNegativeInt`, `validateDraftSlotConfig`, `findConflictingDraftSlot`), slot estimation (`estimateSlotsPerDay`, `estimateTotalDraftSlots`), exact payload builders stripping client metadata (`buildSingleSlotPayload`, `buildBatchSlotPayload`), and centralized `Landlord`/`Agent` role & session-scope guards (`canConfigureListingAndSlots`, `getSessionScopeKey`) reusing `isLandlordOrAgentRole`.
- **Modular Step 2 & Modal Configure Slots UI ([src/components/listing/ConfigureSlotsCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/ConfigureSlotsCard.tsx), [src/components/listing/ConfigureSlotsModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/ConfigureSlotsModal.tsx), [src/components/listing/step-two-features-form.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-two-features-form.tsx), [src/components/listing/step-three-preview.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-three-preview.tsx))**:
  - Wired `ConfigureSlotsCard` into Step 2 (`StepTwoFeaturesForm`) to display saved draft viewing windows (with Edit/Remove actions) in New Listing mode and live backend inspection slots (loading, error retry, open/booked badges, real `DELETE /inspection-slots/:id`) in Edit Mode.
  - Implemented `ConfigureSlotsModal` with isolated draft-per-open state so Cancel/dismiss never mutates parent draft state, supporting both Batch and Single slot schedules, weekend exclusions, custom weekday filters, duration (`15–180m`), break options, and overlap checks.
  - Added an Inspection Availability Slots summary card with an `Edit Slots` shortcut to Step 3 (`StepThreePreviewForm`).
- **Session-Isolated Flow, Post-Create Slot Persistence & Partial-Failure Recovery ([src/hooks/useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts), [src/app/(app)/property/create-listing.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/property/create-listing.tsx))**:
  - Removed dead local `slotModalVisible`/`slotConfigured` state in `create-listing.tsx`, mounted `ConfigureSlotsModal`, and enforced an explicit `Access Restricted` screen when non-Landlord/Agent roles enter the route.
  - Updated `useCreateListing` to persist `draftSlots` cleanly across Step 1 ↔ Step 2 ↔ Step 3, reset draft state across session/role changes, post unpersisted slot schedules sequentially once `POST /properties` returns a real `createdId`, and guard retries against duplicate property creation or re-posting already-succeeded slot schedules.
- **Automated Verification ([scripts/test_configure_slots.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_configure_slots.mjs))**:
  - Added 36 unit, RTK Query contract, role/session isolation, and component/hook integration tests (`T24.1`–`T24.36`).

### feat(legal): Legal Review Queue, Document Details, Approval & Disapproval (T23)

- **Typed Legal Review API & Ambiguity Resolution ([src/types/legalReview.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/legalReview.ts), [src/utils/legalReview.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/legalReview.ts), [src/services/legalReviewApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/legalReviewApi.ts), [src/services/api.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts))**:
  - Audited both Postman collections (`TapRent.postman_collection.json` and `TapRent - Legal Document API.postman_collection.json`): verified the legal review detail route is `GET /legal/documents/:id/review` (returning `{ document, reviews }`), and resolved the `approve`/`disapprove` body conflict from live HTTP `200 OK` captures (`{ notes?: string }` on `/approve`, mandatory `{ notes: string }` on `/disapprove`, without conflicting `action` body fields).
  - Registered `'LegalReview'` tag in `src/services/api.ts` and connected `getLegalReviewQueue` (`GET /legal/review-queue`), `getLegalDocumentReviewDetail` (`GET /legal/documents/:id/review`), `approveLegalDocument` (`POST /legal/documents/:id/approve`), and `disapproveLegalDocument` (`POST /legal/documents/:id/disapprove`) with cross-invalidation of `LegalReview` and `Documents` cache tags.
- **Session-Isolated Hooks, Screens, Modular Review UI & T21/T22 Integration ([src/hooks/useLegalReviewQueue.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useLegalReviewQueue.ts), [src/hooks/useLegalReviewDetail.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useLegalReviewDetail.ts), [src/components/legal-review/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/legal-review), [src/app/(app)/profile/legal/review-queue.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/legal/review-queue.tsx), [src/app/(app)/profile/legal/review/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/legal/review/%5Bid%5D.tsx), [src/app/(app)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/_layout.tsx), [src/components/home/LegalPractitionerWorkspaceCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/LegalPractitionerWorkspaceCard.tsx), [src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/more.tsx))**:
  - Built paginated, filterable `/(app)/profile/legal/review-queue` and `/(app)/profile/legal/review/[id]` screens restricted to `legal_practitioner`, reusing T20's sanitized HTML preview, authenticated PDF export, and status/type mappers alongside `LegalReviewHistoryCard` and `LegalReviewDecisionModal`.
  - Replaced the T22 "COMING SOON" queue placeholder in `LegalPractitionerWorkspaceCard` and `more.tsx` with real navigation to `/(app)/profile/legal/review-queue`.
- **Regression Suite ([scripts/test_legal_review.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_legal_review.mjs))**:
  - Added 36 automated tests (`T23.1`–`T23.36`) covering queue/detail endpoints, Bearer auth, envelope normalization, empty/loading/error/retry states, `403`/`404`/`409` handling, deduplicated pagination, documented filters, session isolation, approval/disapproval payload contracts, duplicate-submit locks, confirmation modals, cross-cache invalidation, stale UI eligibility guards, and T18–T22 regressions.

### feat(legal): Real Legal Practitioner Profile Onboarding & Credentials Management (T22)

- **Legal Practitioner Profile Types, RTK Query API & Validation/Payload Helpers ([src/types/legalProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/legalProfile.ts), [src/services/legalProfileApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/legalProfileApi.ts), [src/services/api.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts), [src/utils/legalProfileForm.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/legalProfileForm.ts))**:
  - Defined explicit request/response interfaces (`LegalPractitionerProfileData`, `UpdateLegalPractitionerProfilePayload`, `LegalProfileFormValues`, `LegalProfileStatusSummary`) matching `GET /legal/profile` and `PUT /legal/profile`.
  - Registered `'LegalProfile'` cache tag in `src/services/api.ts` and added authenticated RTK Query endpoints `getLegalProfile` and `updateLegalProfile` invalidating `'LegalProfile'` and `'User'`.
  - Added strict validation (`validateLegalProfileForm`), payload construction (`buildUpdateLegalProfilePayload`), documented `404` onboarding detection (`isDocumentedUncreatedLegalProfileError`), `403` verification detection (`isAccountVerificationRequiredError`), remote HTTP/HTTPS URL validation rejecting local device paths (`isValidRemoteAssetUrl`, `isLocalDeviceUri`), and truthful status distinction (`deriveLegalProfileStatusSummary`: saved vs. completed vs. backend `is_verified`).
- **Session-Isolated Legal Profile Hook, Screen & Workspace Integration ([src/hooks/useLegalProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useLegalProfile.ts), [src/components/profile/LegalProfileSubcomponents.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/LegalProfileSubcomponents.tsx), [src/components/profile/LegalProfileFormView.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/LegalProfileFormView.tsx), [src/app/(app)/profile/legal/profile.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/legal/profile.tsx), [src/app/(app)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/_layout.tsx), [src/components/home/LegalPractitionerWorkspaceCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/LegalPractitionerWorkspaceCard.tsx), [src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/more.tsx), [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts), [src/app/(app)/profile/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/index.tsx), [src/components/profile/ProfessionalInfoCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx))**:
  - Built `useLegalProfile` and the dedicated Expo Router screen `/(app)/profile/legal/profile` with role-level gating, loading/retry states, first-time onboarding support, existing-profile pre-fill/editing, duplicate-save lock (`isSubmittingRef`), and session-key guards preventing cross-account overwrites.
  - Integrated real Legal Practitioner profile links and backend-grounded summaries into `LegalPractitionerWorkspaceCard`, `more.tsx`, and `ProfessionalInfoCard` while keeping review queue actions clearly marked unavailable and avoiding any fabricated NBA verification badges.
- **Regression Suite ([scripts/test_legal_profile.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_legal_profile.mjs))**:
  - Added 28 automated tests (`T22.1`–`T22.28`) verifying `GET /legal/profile` and `PUT /legal/profile` endpoint wiring, Bearer authentication, envelope mapping, validation rules, independent practitioner support, partial edits, clearing optional fields, duplicate submission prevention, cache invalidation, onboarding vs. hard error handling, role isolation, logout/cross-account race protection, URL-only asset handling, truthful status reporting, and T18–T21 regressions.

### feat(auth): Legal Practitioner Role Foundation — Types, Normalization, Registration, Session & Workspace (T21)

- **Centralized Role Model & Normalization ([src/utils/roles.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/roles.ts), [src/types/user.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/user.ts), [src/types/authApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/authApi.ts), [src/services/userApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/userApi.ts))**:
  - Defined `BackendRole` (`'tenant' | 'landlord' | 'agent' | 'service_provider' | 'legal_practitioner'`), `SwitchableBackendRole` (`'tenant' | 'landlord' | 'agent' | 'service_provider'`), and `AccountRole` (`'Tenant' | 'Landlord' | 'Agent' | 'Service Provider' | 'Legal Practitioner'`).
  - Added centralized role normalization and access-control helpers (`normalizeBackendRole`, `backendRoleToAccountRole`, `accountRoleToBackendRole`, `resolveUserRoleInfo`, `isLegalPractitionerRole`, `isLandlordOrAgentRole`, `isServiceProviderRole`, `isTenantRole`, `isSwitchableBackendRole`), ensuring unknown role strings never silently gain privileged access.
- **Redux Auth Slice, Selectors, Session Restoration & Registration ([src/features/auth/authSlice.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts), [src/features/auth/authSelectors.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSelectors.ts), [src/app/(auth)/welcome.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28auth%29/welcome.tsx), [src/components/mock/onboarding/account-type.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/mock/onboarding/account-type.ts), [src/hooks/useAccountType.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useAccountType.ts))**:
  - Updated `setAuthSuccess`, `setAccountType`, and `updateUserProfile` in `authSlice.ts` and `selectAccountType`, `selectActiveBackendRole`, and `selectIsLegalPractitioner` in `authSelectors.ts` to normalize and preserve `legal_practitioner` (`Legal Practitioner`) across login, registration, profile updates, and session restoration.
  - Added `Legal Practitioner` option to `ACCOUNT_TYPES` and mapped registration payloads via `accountRoleToBackendRole` (`role: 'legal_practitioner'`) with synchronous duplicate-submission protection (`isSubmittingRef`) and form preservation on error.
- **Role-Aware Navigation, Legal Practitioner Workspace & Access Guards ([src/components/home/LegalPractitionerWorkspaceCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/LegalPractitionerWorkspaceCard.tsx), [src/components/home/HomeHeader.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/HomeHeader.tsx), [src/hooks/useHome.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts), [src/app/(app)/(tabs)/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/index.tsx), [src/app/(app)/(tabs)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/_layout.tsx), [src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/%28tabs%29/more.tsx), [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts), [src/components/profile/ProfessionalInfoCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx), [src/app/(app)/profile/portal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/portal.tsx), [src/app/(app)/profile/switch-type.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/%28app%29/profile/switch-type.tsx))**:
  - Added `LegalPractitionerWorkspaceCard` on the Home tab for `Legal Practitioner` sessions, hid the property `Favourites` tab, added the `Legal Practitioner Workspace` section in `more.tsx`, guarded Landlord/Agent document generation templates in `portal.tsx`, and prevented unsupported persona role-switching for `Legal Practitioner` in `switch-type.tsx`.
- **Regression Suite ([scripts/test_legal_practitioner_role.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_legal_practitioner_role.mjs))**:
  - Added 22 automated tests (`T21.1`–`T21.22`) covering role model types, normalization, login parsing, Redux state, session restoration, logout cleanup, registration payload mapping, role-aware navigation, access restrictions, non-invented role switching, and T18/T19/T20 regressions.

### feat(portal): Real Document Vault — List, Details, HTML Preview and PDF Download (T20)

- **Document Vault Query Filters, Central Type/Status Mappers & Safe HTML/PDF Utilities ([src/types/documents.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/documents.ts), [src/services/documents/urlsAndValidation.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/urlsAndValidation.ts), [src/utils/documentVault.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/documentVault.ts))**:
  - Extended `DocumentVaultType` with all documented backend enum strings (`rent_receipt`, `property_inventory`, `residential_tenancy_agreement`, `tenancy_agreement`, `notice_to_quit`, `notice_of_owners_intention`, `final_notice_to_vacate`, `guarantor_form`) and added optional `tenancy_id` query parameter support to `ListDocumentsParams` and `buildListDocumentsUrl`.
  - Centralized document-type (`getDocumentTypeMeta`, `getDocumentTypeLabel`, `DOCUMENT_VAULT_FILTER_OPTIONS`) and document-status (`getDocumentStatusMeta`, `getDocumentStatusLabel`) mappings with safe fallbacks for unknown strings, ensuring `pending_legal_review` is never shown as Issued/Approved and `changes_requested` is never shown as resolved.
  - Added multi-page deduplicating merge helper (`mergeVaultDocumentPages`), offline/manual empty `recipient_id` display resolver (`resolveRecipientDisplay`), structured content extractor (`extractDocumentContentSummaryRows`), strict HTML preview sanitizer and URL navigation guard (`sanitizeDocumentHtmlForPreview`, `validateHtmlPreviewResponse`, `isAllowedPreviewNavigationUrl`), and authenticated per-document PDF download/export helpers (`downloadAndSaveVaultDocumentPdf`, `exportSavedVaultDocumentPdf`) using `fetchDocumentPdfBinary` and `hasValidPdfSignature` (`%PDF-`).
- **Document Vault & Detail Hooks with Cross-Account Session Isolation ([src/hooks/useDocumentVault.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDocumentVault.ts), [src/hooks/useDocumentDetail.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDocumentDetail.ts))**:
  - Connected `useListDocumentsQuery`, `useGetDocumentByIdQuery`, and `useLazyGetDocumentHtmlQuery` with `accountSessionKey` tracking so merged pages, filters, HTML preview state, and in-flight PDF downloads reset immediately across logout, login, role switches, and account restoration.
- **Modular Document Vault & Detail UI Components and Routes ([src/components/portal/document-vault/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/document-vault), [src/components/porter/DocumentVaultList.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx), [src/app/(app)/profile/legal-doc/vault/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/legal-doc/vault/index.tsx), [src/app/(app)/profile/legal-doc/vault/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/legal-doc/vault/%5Bid%5D.tsx), [src/app/(app)/profile/portal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx), [src/app/(app)/profile/porter.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/porter.tsx), [src/app/(app)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/_layout.tsx))**:
  - Replaced placeholder vault UI in `DocumentVaultList.tsx` with real `GET /documents` records, `DocumentVaultFilterBar`, `DocumentVaultCard`, and `DocumentVaultPaginationFooter`.
  - Created dedicated Vault (`/(app)/profile/legal-doc/vault`) and Document Details (`/(app)/profile/legal-doc/vault/[id]`) screens with `DocumentDetailOverviewCard`, `DocumentDetailActionsCard`, `DocumentDetailPartiesCard`, and `DocumentHtmlPreviewModal` (`react-native-webview` with `javaScriptEnabled={false}`, `originWhitelist={['about:blank', 'about:srcdoc']}`, and `onShouldStartLoadWithRequest`).
- **Regression Suite ([scripts/test_document_vault_ui.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_document_vault_ui.mjs))**:
  - Added 24 automated tests (`T20.1`–`T20.24`) validating list loading, empty/error/retry states, pagination merging, `document_type`/`tenancy_id` filtering, detail rendering, empty `recipient_id` handling, status accuracy, 403/404 handling, HTML preview security sanitization, authenticated PDF `%PDF-` signature validation, duplicate-tap prevention, cache invalidation, cross-account isolation, and T18/T19 regression.

### feat(portal): Real Property Condition & Inventory Checklist Generation & Blank PDF Download (T19)

- **Property Inventory Validation, Payload Builder & Blank PDF Persistence ([src/utils/propertyInventoryForm.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/propertyInventoryForm.ts), [src/services/documents/urlsAndValidation.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/urlsAndValidation.ts), [src/services/documents/pdfClient.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/pdfClient.ts))**:
  - Added strict validation and non-overlapping payload builders for Mode A (Tenancy-linked inventory: `tenancy_id`, `inspection_type`, `inspection_date` in `YYYY-MM-DD`, optional `unit_number`, `is_blank: false`) and Mode B (Blank vaulted inventory: `is_blank: true` with optional documented header fields `inspection_type`, `inspection_date`, `property_id`, `tenant_id`, `property_address`, `unit_number`, `tenant_name`, `landlord_name` and zero `tenancy_id` leakage).
  - Added `hasValidPdfSignature` (`%PDF-` header verification) and `downloadAndSaveBlankInventoryPdf` / `exportSavedBlankPdfToUser` to retrieve `GET /documents/property-inventory/blank-pdf`, persist verified binary `Uint8Array` bytes to `Paths.document` via `expo-file-system` v57 without storing binary bytes in Redux, and provide iOS native share sheet (`Share.share({ url })`) and Android folder export (`Directory.pickDirectoryAsync()`).
- **Property Inventory Hook & Modular UI ([src/hooks/usePropertyInventory.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyInventory.ts), [src/components/portal/PropertyInventoryFormView.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/PropertyInventoryFormView.tsx), [src/components/portal/property-inventory/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/property-inventory), [src/app/(app)/profile/legal-doc/property-inventory.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/legal-doc/property-inventory.tsx), [src/app/(app)/profile/portal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx), [src/app/(app)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/_layout.tsx))**:
  - Connected template `id: '5'` (`Property Condition & Inventory Form`) in `portal.tsx` to `/(app)/profile/legal-doc/property-inventory` with Landlord/Agent role enforcement, `useGeneratePropertyInventoryMutation`, synchronous duplicate-submission/download locks, confirmed `'issued'` status verification, and form preservation on error.
- **Regression Suite ([scripts/test_property_inventory.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_property_inventory.mjs))**:
  - Added 18 automated tests (`T19.1`–`T19.18`) covering portal routing, Tenancy-linked and Blank modes, mode isolation, `YYYY-MM-DD` date and `inspection_type` validation, confirmed issuance, error preservation, duplicate request prevention, blank PDF binary integrity and `%PDF-` verification, iOS/Android export, role restrictions, cache invalidation, and T18 regression.

### feat(portal): Connect Rent Receipt Generator to Document Vault API (T18)

- **Rent Receipt Validation & Payload Helpers ([src/utils/rentReceiptForm.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/rentReceiptForm.ts))**:
  - Added strict validation, payment method normalization (`"Cheque"` → `'check'`, `"Bank Transfer"` → `'bank_transfer'`, etc.), strict calendar date validation (`YYYY-MM-DD`, rejecting invalid dates and reversed rent periods), safe currency parsing, non-overlapping Mode A (tenancy-linked) and Mode B (manual/offline) payload builders, role eligibility guard (`Landlord` / `Agent`), and confirmed `'issued'` response verification.
- **Rent Receipt State & Mutation Hook ([src/hooks/useRentReceipt.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useRentReceipt.ts))**:
  - Connected `useGenerateRentReceiptMutation`, `useGetLandlordTenantsQuery` (Landlord-scoped active tenancies), `useGetMyPropertiesQuery`, and `useGetLandlordApplicationsQuery` with synchronous duplicate-submission lock, error extraction, and form preservation on failure.
- **Dedicated Individual Document Pages, Component Extraction & Date Picker ([src/components/portal/legal-doc/theme.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/legal-doc/theme.ts), [src/components/portal/legal-doc/LegalDocLayout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/legal-doc/LegalDocLayout.tsx), [src/components/portal/legal-doc/LegalDocCommonSections.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/legal-doc/LegalDocCommonSections.tsx), [src/components/portal/legal-doc/TemplateSpecificSections.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/legal-doc/TemplateSpecificSections.tsx), [src/components/portal/rent-receipt/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/rent-receipt), [src/components/ui/date-picker-field.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/date-picker-field.tsx), [src/components/portal/RentReceiptFormView.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/RentReceiptFormView.tsx), [src/components/portal/legalDocuments.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/legalDocuments.ts), [src/app/(app)/profile/legal-doc/rent-receipt.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/legal-doc/rent-receipt.tsx), [src/app/(app)/profile/legal-doc/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/legal-doc/%5Bid%5D.tsx), [src/app/(app)/profile/portal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx), [src/app/(app)/_layout.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/_layout.tsx), [src/types/landlord.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/landlord.ts))**:
  - Replaced the bottom-sheet modal flow in `portal.tsx` with individual full-screen Expo Router pages: template `id: '2'` (`Rent Payment Receipt`) navigates to `/(app)/profile/legal-doc/rent-receipt` (with Landlord/Agent role restriction), and remaining templates (`id: '1'`, `'3'`–`'8'`) navigate to `/(app)/profile/legal-doc/[id]` while preserving their existing `"Document generation unavailable"` behavior.
  - Extracted shared editorial layout primitives (`LegalDocTopBar`, `LegalDocIntro`, `LegalDocFormSection`, `LegalDocHalfRow`, `LegalDocHalf`, `LegalDocFooter`, `LegalDocNotFound`) and numbered form sections (`PropertyLocationSection`, `RecipientDetailsSection`, `PreparerDetailsSection`, `FinalDetailsSection`, `AgreementTermsSection`, `NoticeDetailsSection`, `GuarantorDetailsSection`, `PaymentDemandDetailsSection`, `MoveOutDetailsSection`) under `src/components/portal/legal-doc/`.
  - Extracted modular Rent Receipt components (`RentReceiptIneligibleView`, `RentReceiptSuccessView`, `RentReceiptIntroHeader`, `TenancyOrManualSection`, `TenancySelectionPanel`, `ManualEntryPanel`, `PaymentDetailsSection`, `AllocationDeliverySection`, and shared `rentReceiptStyles`) under `src/components/portal/rent-receipt/`, configured Android/iOS `KeyboardAvoidingView`, and replaced manual date inputs with native `@react-native-community/datetimepicker` via `DatePickerField`.
  - Expanded `LandlordTenantItem` with optional Postman response fields (`tenant_id`, `tenant_email`, `tenant_phone`, `property_address`, `days_remaining`).
- **Regression Suite ([scripts/test_rent_receipt.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_rent_receipt.mjs))**:
  - Added 16 automated tests (`T18.1`–`T18.16`) covering mode isolation, `"Cheque"` → `'check'`, `YYYY-MM-DD` & currency validation, role restriction, duplicate submission prevention, `400`/`401`/`403`/network error handling, form preservation, cache invalidation, and unchanged portal templates.

### feat(documents): Create Document Vault API Services and TypeScript Models (T17)

- **TypeScript Models ([src/types/documents.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/documents.ts))**:
  - Defined strict Document Vault enums/types (`DocumentVaultType`, `DocumentVaultStatus`, `RentReceiptPaymentMethod`, `RentReceiptAmountAppliedTo`, `PropertyInventoryInspectionType`), metadata models (`VaultDocument`, `RentReceiptDocumentContent`, `PropertyInventoryDocumentContent`), pagination (`DocumentVaultPagination`), request discriminated unions (`GenerateRentReceiptRequest` for Mode 1 tenancy-linked & Mode 2 manual receipts; `GeneratePropertyInventoryRequest`), and response/binary PDF models (`ListDocumentsResponse`, `DocumentDetailResponse`, `DocumentPdfBinaryResult`, `DocumentPdfMetadataResult`).
- **RTK Query Service & Modular Helpers ([src/services/documentsApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documentsApi.ts), [src/services/documents/](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents))**:
  - Added `documentsApi` injected into the shared `api` slice covering all 7 documented Document Vault endpoints: `listDocuments` (`GET /documents` with query serialization and no GET body), `getDocumentById` (`GET /documents/:id`), `getDocumentHtml` (`GET /documents/:id/html` via `handleDocumentHtmlResponse` preserving `text/html` without JSON parsing and `keepUnusedDataFor: 0`), `getDocumentPdf` (`GET /documents/:id/pdf`), `getBlankPropertyInventoryPdf` (`GET /documents/property-inventory/blank-pdf`), `generateRentReceipt` (`POST /documents/rent-receipt` with Mode 1/Mode 2 payload validation), and `generatePropertyInventory` (`POST /documents/property-inventory`).
  - Split Document Vault URL/payload validation ([urlsAndValidation.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/urlsAndValidation.ts)), response normalizers & HTML/error handlers ([normalizers.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/normalizers.ts)), and authenticated binary PDF client helpers ([pdfClient.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/documents/pdfClient.ts)) into focused modules re-exported by `documentsApi.ts` (`fetchAuthenticatedPdfBinary`, `fetchDocumentPdfBinary`, and `fetchBlankPropertyInventoryPdfBinary` inject `Authorization: Bearer <token>` headers and read `Uint8Array` via `response.arrayBuffer()` without storing binary payloads in Redux).
- **Cache Management & Cross-Account Isolation ([src/services/api.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts), [src/services/authApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/authApi.ts), [src/services/userApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/userApi.ts))**:
  - Registered `'Documents'` in `api.ts` `tagTypes` and invalidated `'Documents'` on `generateRentReceipt`/`generatePropertyInventory` success as well as login, registration, logout, account restore/deletion, and role switching.
- **Regression Suite ([scripts/test_documents_api.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_documents_api.mjs))**:
  - Added 15 automated tests (`T17.1`–`T17.15`) exercising query serialization, URL encoding, `text/html` handling, binary PDF retrieval, Mode 1/Mode 2 receipt validation, property inventory payloads, error extraction, cache invalidation, store middleware uniqueness, and cross-account isolation.

### fix(property): Handle `POST /properties` 403 Free Listing Limit & Preserve `inspection_fee` State (T16)

- **Backend Error Extraction ([useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts))**:
  - Added `extractPropertyApiErrorMessage` to extract backend error strings across `err?.data?.error`, `err?.data?.message`, `err?.data?.errors`, `err?.error`, and `err?.message`.
  - Added `isFreeListingLimitError` to detect HTTP `403` responses caused specifically by `"free property listing limit reached; upgrade to a listing subscription to publish more properties"` while keeping other `403` errors (such as `"Forbidden: insufficient permissions"` and `"Account verification required..."`) on standard error dialogs.
- **Subscription Upgrade Prompt ([useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts))**:
  - Displayed a dedicated `Free Listing Limit Reached` modal (`"You've reached your free property listing limit. Upgrade your subscription to publish more properties."`) with `Upgrade Subscription` (routing to `/(app)/profile/premium`) and `Cancel` (dismissing without resetting form state).
- **Local `inspection_fee` State & Display Consistency ([useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts), [propertiesSlice.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/properties/propertiesSlice.ts), [propertiesApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/propertiesApi.ts), [useListings.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useListings.ts), [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts), [listings.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx), [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx))**:
  - Added `resolveCreatedInspectionFee` so newly created and updated properties preserve the numeric `inspection_fee` from the backend response (or submitted numeric value when omitted) in `dispatch(addProperty(newProperty))`, while keeping `0` valid for free inspections.
  - Updated `addProperty` in `propertiesSlice.ts` to update existing items in place when matching by `id`.
  - Ensured My Listings cards and Property Details (`Total Package Price Breakdown`) display consistent `Inspection Fee` information (`₦X,XXX` vs `Free`).
- **Regression Suite ([scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs))**:
  - Added Suite 22 (`T16.1`–`T16.10`) covering all 10 required error-handling, modal, navigation, form-preservation, and `inspection_fee` state scenarios.

### feat(inspection): Align Property Inspections & Bookings with Postman Contract

- **Payment Verification Contract ([src/services/inspectionApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/inspectionApi.ts) & [src/types/inspection.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/inspection.ts))**:
  - Implemented missing `verifyInspectionPayment` mutation targeting `POST /api/v1/inspections/:id/verify-payment` accepting optional body `{ reference?: string }` matching Postman Item 30.
  - Added `VerifyInspectionPaymentPayload` and `VerifyInspectionPaymentData` interfaces.
  - Expanded `InspectionBooking` and `ApiInspectionItem` with `inspection_fee`, `payment_status`, `payment_reference`, and `authorization_url`.
  - Added `'no_show'` status and `reason?: string` to `UpdateInspectionStatusPayload` matching Postman Item 18.
- **Touchpoint 1 — Immediate Booking Checkout & Verification ([usePropertyBooking.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts) & [booking.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/booking.tsx))**:
  - Added real property query and inspection fee display badges (`Free Inspection` vs `Fee: ₦{amount}`).
  - Dynamic payment handling: when `bookInspection` returns `authorization_url` with `payment_status: "pending_payment"`, `PaystackCheckoutModal` opens automatically.
  - On Paystack callback/closure, `handleVerifyInspectionPayment` verifies the transaction with `POST /api/v1/inspections/:id/verify-payment`.
  - Final confirmed inspection modal is triggered upon successful verification (or immediately for free inspections).
- **Touchpoint 2 — Calendar In-Card Payment & Verification ([useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts) & [calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx))**:
  - Implemented `isAwaitingPayment` computed flag for inspection items with `pending_payment` status.
  - Rendered "Awaiting Payment" amber badge and an interactive "Complete Inspection Payment" in-card callout on pending appointments.
  - Integrated `handlePayInspectionFee` and `PaystackCheckoutModal` within the calendar screen, allowing tenants to pay directly from their schedule.
  - Added `handleVerifyCalendarPayment` to verify payment with backend and refresh calendar state.
- **Touchpoint 3 — Push Notification Tap & Deep Link Resumption ([notifications.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notifications.tsx), [notification/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notification/%5Bid%5D.tsx), & [calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx))**:
  - When the tenant taps a push notification or in-app notification for an inspection reminder/payment request, `notification/[id].tsx` routes to `/(app)/profile/calendar` with `verifyInspectionId` and `reference` query parameters.
  - On mount, `calendar.tsx` checks `useLocalSearchParams` for `verifyInspectionId` and immediately triggers `handleVerifyCalendarPayment(verifyInspectionId, reference)`, validating the transaction without requiring manual user retry.
- **Listing Inspection Fee Support ([src/types/property.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/property.ts), [propertiesApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/propertiesApi.ts), [useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts))**:
  - Added `inspection_fee?: number` to `BasePropertyCreationData`, `BackendPropertyApiItem`, and `Property`.
  - Normalized `inspection_fee` in `normalizeProperty` in `propertiesApi.ts`.
  - Connected `inspectionFee` state in `useCreateListing.ts` to hydrate, parse, and send in both `basePayload` (creation) and `updatePayload` (edit mode).
- **Calendar Management ([useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts))**:
  - Wired `updateInspectionStatusApi` with `handleUpdateInspectionStatus` supporting `'confirmed' | 'completed' | 'cancelled' | 'no_show'` and reason notes.
  - Wired `deleteInspectionSlotApi` with `handleDeleteInspectionSlot` for slot deletion matching Postman Item 21.
- **Regression Suite ([scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs))**:
  - Added Suite 21 tests `DEF-21.1` through `DEF-21.5` covering payment verification query building, fee normalization, listing payload inclusion, status payload validation, and booking response evaluation. All 95 tests passing (100% success).

### feat(tenant): Align Match Alerts Subsystem with Postman Contract

- **TypeScript Definitions ([src/types/matchAlert.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/matchAlert.ts))**:
  - Added `MatchAlertFilterFeatureOption`, `MatchAlertFilterFeature`, and `MatchAlertFilterOptions` interfaces matching Postman Item 6 (`GET /tenant/match-alerts/filter-options`).
  - Expanded `PropertyFeaturesCriteria` with `min_bedrooms`, `max_bedrooms`, `furnishing`, `min_bathrooms`, `min_toilets`, `is_serviced`, `has_bq`, `has_swimming_pool`, `power_backup`, and `water_source`.
- **API Client Endpoint ([src/services/matchAlertApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/matchAlertApi.ts))**:
  - Added `getMatchAlertFilterOptions` query endpoint and `useGetMatchAlertFilterOptionsQuery` hook supporting dynamic `?listing_type={type}` query serialization.
- **Entitlement-Aware Match Alert Modal ([MatchAlertModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx))**:
  - Checked `match_alerts` entitlement via `useGetEntitlementsQuery` to authoritatively distinguish Free Tier from Renta Premium Subscriber Tier.
  - **Free Tier Protection**: Strictly sanitized outgoing payload to include only `state`, `lga`, `listing_type`, and `title`, completely eliminating false 403 Forbidden errors when free users type into optional fields.
  - **Subscriber Tier Controls**: Dynamically fetched amenities from `/tenant/match-alerts/filter-options` and exposed interactive price range bounds (`min_price` and `max_price`), neighborhood input, bedroom pill pickers, and furnishing selectors.
  - **Safe Non-Destructive Edit**: Replaced destructive pre-delete with create-first validation and rollback safeguarding, preventing alert loss if server mutations fail.
  - **Differentiated 403 Feedback**: Distinctly diagnosed advanced filter 403 errors ("Premium Feature Required") from 1-alert count limit errors ("Match Alert Limit Reached").
- **Card Enhancements ([tenant/match-alerts.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/tenant/match-alerts.tsx))**:
  - Added "Premium" ribbon badge for `is_subscribed_tier` alerts, price range formatting (`₦min - ₦max`), bedroom count chip, furnishing chip, and amenities summary chip.
- **Matched Property Notification Deep-Linking ([notifications.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notifications.tsx) & [notification/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notification/%5Bid%5D.tsx))**:
  - Forwarded `entity_id` and `property_id` from incoming notification items.
  - Enabled direct one-tap routing to `/(app)/property/details?id={entity_id}` for matched property alert notifications.
- **Regression Suite ([scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs))**:
  - Added Suite 20 tests `DEF-20.1` through `DEF-20.5` covering free payload sanitization, subscriber payload serialization, filter options URL building, safe edit non-destructive guarantees, and notification entity resolution. All 90 tests passing (100% success).

### feat(property): Implement Debounced Server-Side Search Matching Postman Contract

- **TypeScript Definitions ([src/types/property.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/property.ts))**:
  - Added `GetPropertiesParams` interface defining `search?: string`, `listing_type?: PropertyListingType`, `state?: string`, `city?: string`, `lga?: string`, `min_price?: number`, `max_price?: number`, `bedrooms?: number`, `bathrooms?: number`, `is_serviced?: boolean`, `furnishing?: string`, `page?: number`, and `limit?: number`.
- **API Client Endpoint ([src/services/propertiesApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/propertiesApi.ts))**:
  - Upgraded `getProperties` endpoint to accept `GetPropertiesParams | void` and serialize `search` along with all filter parameters using `URLSearchParams`, correctly handling URL encoding and omitting empty/whitespace search strings.
- **Header Search Bar ([HomeHeader.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/HomeHeader.tsx))**:
  - Added `searchValue`, `onClearSearch`, and `isSearching` props to `HomeHeader`.
  - Added an in-input loading spinner when query debounce/network is in-flight and an interactive clear `(X)` button when search text is present.
- **Home Hook Integration ([useHome.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts))**:
  - Implemented 350ms debounced search query (`debouncedSearchQuery`) to avoid flooding backend endpoints with rapid keystrokes.
  - Passed `{ search: debouncedSearchQuery.trim() || undefined, owner_id: ... }` to `useGetPropertiesQuery`.
  - Preserved cached Redux catalog by preventing overwriting of the default catalog when a search is active, and dynamically merging live search results with user favorites.
  - Exported `searchQuery`, `isSearching`, and `handleClearSearch`.
- **Screen Binding ([index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/index.tsx))**:
  - Bound `searchQuery`, `handleClearSearch`, and `isSearching` directly into `<HomeHeader />`.
- **Regression Suite ([scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs))**:
  - Added Suite 19 tests `DEF-19.1` through `DEF-19.4` covering URL encoding of search query parameters, whitespace omission, multi-parameter combination, and Redux cache preservation. All 85 tests passing (100% success).

### feat(landlord): Align Batch Inspection Slots with Postman Contract

- **TypeScript Definitions ([src/types/landlord.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/landlord.ts))**:
  - Aligned `CreateBatchSlotsPayload` with Postman contract specification: added `start_date?: string`, `end_date?: string`, `exclude_weekends?: boolean`, `days_of_week?: string[]`, `slot_duration_minutes?: number`, and `break_duration_minutes?: number`.
  - Added `BatchSlotItem` and `BatchSlotsResponseData` interfaces containing `property_id`, `start_date`, `end_date`, `total_days`, `count`, and `slots[]`.
- **API Client Endpoint ([src/services/landlordApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/landlordApi.ts))**:
  - Strongly typed `createInspectionSlotsBatch` mutation generic with `ApiResponse<BatchSlotsResponseData>`.
  - Updated cache tag invalidations to `['Inspections', 'Properties']` to guarantee fresh listings and inspection schedules upon batch generation.
- **Batch Generator Modal ([BatchInspectionSlotModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/landlord/BatchInspectionSlotModal.tsx))**:
  - Added schedule range presets: `+7 Days`, `+14 Days`, and `+30 Days` for one-tap batch range population.
  - Added Start Date and End Date range pickers with client-side 60-day maximum span validation and past-date rejection.
  - Added Weekend Exclusion toggle card (`exclude_weekends`) to skip Saturdays and Sundays automatically across the date range.
  - Added Day of Week filter chips (`days_of_week`) allowing landlords to restrict slots to specific weekdays (e.g. Tuesdays & Thursdays), automatically disabling weekend chips when weekend exclusion is active.
  - Added Rest Break Buffer between slots (`break_duration_minutes`: 0m, 5m, 10m, 15m) and expanded slot durations (15m, 30m, 45m, 60m, 90m).
  - Enhanced submission feedback to extract and display actual backend slot generation counts and total active days (`res.data.count` and `res.data.total_days`).
- **Regression Suite ([scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs))**:
  - Added Suite 18 tests `DEF-18.1` through `DEF-18.6` verifying schema payload generation, 60-day span bounds, past-date validation, daily window constraints, response parsing, and active days calculations. All 81 tests passing (100% success).

### feat(property): Make Tenancy Application Full-Screen Screen and View

- **Full-Screen Apply Screen ([src/app/(app)/property/apply.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/apply.tsx))**:
  - Implemented a dedicated full-screen screen for applying for rent, registered in stack navigation with `animation: 'slide_from_right'`.
  - Replaced the cramped popup dialog card with a native full-screen form featuring property thumbnail summary, listed rent indicator, move-in date picker, lease duration pills, optional offered rent input, and notes textarea.
  - Added sticky bottom action bar with safe-area insets, loading indicator, and server mutation submission via `POST /properties/:id/apply`.
- **Navigation Flow Alignment ([usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts))**:
  - Updated `handleProceedApplyFromModal` and `handleApplyRent` (on re-apply) to route directly to `/(app)/property/apply?propertyId=<id>`.
- **Full-Screen Modal Presentation ([TenancyApplicationModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/TenancyApplicationModal.tsx))**:
  - Updated `TenancyApplicationModal` presentation style to full screen (`presentationStyle="fullScreen"`), eliminating the floating card overlay.

### feat(property): Redesign Tenancy Application Modal to Native Bottom Sheet & Fix Cancellation Handling

- **Bottom Sheet Modal Architecture ([ManageApplicationModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/ManageApplicationModal.tsx))**:
  - Transformed the centered dialogue into an authentic bottom sheet modal anchored to the screen bottom (`animationType="slide"`), with top drag handle indicator and rounded top corners (`borderTopLeftRadius: 24`, `borderTopRightRadius: 24`).
  - Added dedicated semi-transparent backdrop press dismissal and integrated safe area bottom insets.
  - Added inline action error alerts (`errorAlert`) inside the modal so server and network errors are surfaced directly to the user instead of getting trapped behind the modal view.
- **Robust Cancellation Mutation & Reconciliation ([usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts))**:
  - Hardened `handleCancelApplication` to accept target identifier directly from the modal, checking all `id`, `_id`, `application_id`, and `tenancy_application_id` aliases across existing and local applications.
  - Added automatic reconciliation for server 400 responses indicating `"tenancy application has already been cancelled"`, resetting application state and confirming cancellation cleanly.
  - Replaced blocking root modal alerts with direct toast notifications (`toast.success` / `toast.error` / `toast.info`).
- Added regression tests `DEF-17.1` through `DEF-17.4` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### feat(contracts): Align Inspection Availability (T13) and Tenancy Application Cancellation with Postman contracts

- **Inspection Availability (`GET /properties/:property_id/inspection-availability`)**:
  - Aligned [src/types/inspection.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/inspection.ts) with Postman contract: made `date?: string` optional and added `start_date?: string`, `end_date?: string`, `available_dates?: string[]`.
  - Added [GetInspectionAvailabilityParams](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/inspection.ts) supporting `date`, `start_date`, `end_date`, `status`, and `limit`.
  - Updated `getInspectionAvailability` in [src/services/inspectionApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/inspectionApi.ts) to serialize all optional query parameters.
  - Eliminated synthetic modulo day indicator (`d % 5 === 0`) in [usePropertyBooking.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts) and replaced it with genuine `available_dates` backend validation (`availableDatesSet.has(dateStr)`).
- **Tenancy Application Cancellation (`POST /tenant/applications/:id/cancel`)**:
  - Added [CancelTenantApplicationPayload](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/tenant.ts) with optional `reason?: string`.
  - Updated `cancelTenantApplication` mutation in [src/services/tenantApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts) with cache tag invalidation for both `Tenant` list and individual application IDs.
  - Exposed `handleCancelApplication` in [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts) and updated `hasApplied` to unblock re-application if an application was cancelled/withdrawn.
- Added regression tests `DEF-16.1` through `DEF-16.4` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(calendar): Correct calendar Delete and Remove Record actions with genuine cancellation and session dismiss (T11)

- Separated active inspection cancellation from calendar record hiding in [calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx).
- Removed the deceptive local-only "Delete" button from active inspections: active appointments must be authoritatively cancelled via `POST /inspections/:id/cancel`.
- Hardened `handleCancelInspection` in [useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts) with strict identifier and reason validation, error unwrapping, and server confirmation reporting.
- Replaced misleading permanent "Remove Record" on finished inspections with "Dismiss from View" (`handleDismissInspection`), honestly informing users that server history is retained.
- Added regression tests `DEF-15.1` through `DEF-15.5` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(tenant): Remove fake tenant invitation links and present supported onboarding workflows (T10)

- Removed fabricated invitation URL generation (`https://renta.ng/apply?invite=...`) and unbacked OS share dialogs (`Share.share`) from [useTenantInvitations.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useTenantInvitations.ts).
- Eliminated misleading success messages claiming an unverified invitation link was generated or sent.
- Redesigned [TenantInviteFormCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/tenant-invitations/TenantInviteFormCard.tsx) to present supported tenant onboarding workflows:
  - Direct Property Assignment linking to the verified `POST /landlord/properties/:id/tenants/assign` workflow (`/(app)/profile/add-tenant`).
  - Listing Applications informing landlords that prospective tenants can apply directly on property listings (`POST /properties/:id/apply`, reviewed via `GET /landlord/applications`).
- Added informational notice that direct-link token generation is pending backend contract implementation.
- Added regression tests `DEF-14.1` through `DEF-14.4` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(jobs): Remove fabricated chat_<jobId> conversation IDs and enforce valid conversation creation (T09)

- Removed synthetic `chat_${job.id}` conversation fallback identifiers in [useJobDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useJobDetails.ts).
- Enforced strict conversation identifier validation on `POST /conversations` responses, ensuring navigation occurs only when an authentic server conversation UUID is returned.
- Gated conversation errors: failures display a user-facing error dialog (`modal.error`) and keep the user on the current screen without attempting to load broken chat states.
- Added regression tests `DEF-13.1` through `DEF-13.5` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(listings): Enable My Listings property card navigation to property details (T08)

- Made property card thumbnail, title, and metadata area pressable via `cardContentTouchable` in [listings.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx).
- Destructured and connected `handlePropertyPress` from [useListings.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useListings.ts), routing users directly to `/(app)/property/details` with `params: { id: item.id }`.
- Preserved complete independence of Edit (`handleEditProperty`), Slots (`handleOpenSlotModal`), Boost (`handleBoostListing`), Delete (`handleDeleteProperty`), and checkbox selection actions.
- Added regression tests `DEF-12.1` through `DEF-12.7` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(listings): Replace fabricated Boosted badges with authentic backend boost status (T07)

- Removed fabricated ID-based boost calculations (`item.id.includes('boost') || parseInt(item.id.slice(-1)) % 2 === 0`) in [listings.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx).
- Mapped and normalized `is_boosted` and `boost_expires_at` in [src/services/propertiesApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/propertiesApi.ts) and [src/types/property.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/property.ts), strictly invalidating expired boosts where `boost_expires_at` is in the past.
- Added `getPropertyBoostStatus` query (`GET /properties/:property_id/boost`) to `propertiesApi` with automatic `Properties` cache tag reconciliation.
- Gated Boosted badge display so only available listings with confirmed active, non-expired boosts show the badge (preventing display on draft, unpublished, rented, sold, or deleted listings).
- Added regression tests `DEF-11.1` through `DEF-11.5` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### feat(tenant): Align Tenancy Application modal and payload with Postman contract (POST /properties/:id/apply)

- Created [TenancyApplicationModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/TenancyApplicationModal.tsx) to capture `proposed_move_in_date`, `lease_duration_months`, optional `offered_rent`, and optional `notes`.
- Aligned `RentApplicationPayload` and `RentApplicationData` in [src/types/tenant.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/tenant.ts) with the authoritative Postman collection schema (`POST /properties/:id/apply`, `GET /tenant/applications`, `POST /tenant/applications/:id/cancel`).
- Updated [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts) and [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) so proceeding past the physical inspection advisory opens the structured application modal rather than firing an empty submission.
- Added API endpoints `getTenantApplicationById` and `cancelTenantApplication` in [src/services/tenantApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts).
- Added regression tests `DEF-10.1` through `DEF-10.4` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(inspection): Correct inspection payment, escrow messaging, and remove unconfirmed claims (T06)

- Removed unverified claims ("100% Protected", "slot reserved", "escrow has been processed") when no authoritative transaction confirmation exists.
- Removed hardcoded default ₦5,000 fee and arbitrary escrow claims from inspection booking ([booking.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/booking.tsx)), wallet notice ([EscrowDepositNoticeBanner.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/EscrowDepositNoticeBanner.tsx)), and post-inspection summary ([post-inspection.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/post-inspection.tsx)).
- Removed unsupported "Pay Escrow (₦5,000)" button from calendar inspection cards ([calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx)) and booking confirmation modal to eliminate dead-end wallet routing.
- Clarified wallet notice and hook messaging ([useWallet.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useWallet.ts)) to reflect that upfront wallet escrow deposits are neither required nor supported for inspection appointments.
- Added regression tests `DEF-09.1` through `DEF-09.4` in [scripts/test_remediation_defects.mjs](file:///Users/macbook/devs/RENTA-MOBILE-APP/scripts/test_remediation_defects.mjs).

### fix(chat): Remove simulated review success and enforce review eligibility (T05)

- Applied `useCheckReviewEligibilityQuery` (`GET /reviews/eligibility`) in `ChatDetails` (`src/app/(app)/message/details.tsx`) to validate whether the current user is eligible to review the conversation counterpart.
- Gated the "Rate Experience" menu action and review modal submission so ineligible users are prevented from submitting with clear feedback.
- Completely removed simulated review success paths for unresolved or demo conversation targets (`cnv_demo`).
- Ensured reviews are only marked submitted (`isRatingSubmitted`) and confirmed after backend `POST /reviews` succeeds.
- Added regression tests `DEF-08.1` through `DEF-08.4` in `scripts/test_remediation_defects.mjs`.

### fix(listings): Fix property deletion false success and wording (T01)

- Fixed unconditional false-success in `ListingsScreen` (`property/listings.tsx`): listings are now only hidden from the list (`deletedIds`) and success toasts fired after `DELETE /properties/:id` confirms success (`res?.success !== false`).
- Preserved listing cards and active selection state on deletion failures: failed requests display error feedback while retaining the card in `visibleProperties` and maintaining `selectedIds`.
- Replaced misleading permanent-deletion wording with accurate soft-delete deactivation wording ("Remove Listing" / "This listing will be deactivated and hidden from public search.").
- Added authoritative `refetch()` invocation on confirmed success to synchronize the server listings cache.
- Added regression tests `DEF-07.1` through `DEF-07.4` in `scripts/test_remediation_defects.mjs`.

### fix(directory): Correct directory chat navigation with POST /conversations flow (T04)

- Integrated the documented `POST /conversations` flow in `DirectoryScreen` (`directory/index.tsx`) for both Agent and Landlord cards before navigating.
- Prevented using Agent and Landlord profile IDs as conversation IDs: the app now resolves authenticated user account IDs (`user_id`) and creates or retrieves the real conversation UUID.
- Added in-flight loading lock (`startingChatId`) and button spinners preventing duplicate conversation creation on rapid double-taps.
- Aborted navigation on conversation creation failures: errors now trigger user-facing feedback without leaving the user in broken chat states.
- Added "Inquire / Chat" action button to the Landlord public profile screen (`directory/landlord/[id].tsx`) mirroring the verified Agent profile implementation.
- Updated `DirectoryLandlordCard` with `isChatting` indicator support.
- Added regression tests `DEF-06.1` through `DEF-06.4` in `scripts/test_remediation_defects.mjs`.

### fix(property-details): Remove wrong-property allProperties[0] fallback (T03)

- Removed dangerous `allProperties[0]` fallback from `usePropertyDetails` property resolution: invalid or un-cached property IDs no longer display arbitrary listings.
- Restricted cached property acceptance strictly to listings whose ID matches the requested route ID (`(fetchedProperty && fetchedProperty.id === id) || (reduxProperty && reduxProperty.id === id)`).
- Exported query status and failure handles (`isLoadingProperty`, `isPropertyError`, `propertyError`, `refetchProperty`) from `usePropertyDetails`.
- Guarded landlord/agent public profile queries and `similarProperties` resolution to skip execution when no valid `baseProperty` is matched.
- Implemented full-screen "Listing Not Found" error state with explicit "Retry" and "Go Back" action buttons in `PropertyDetails` screen (`details.tsx`).
- Maintained `<PropertyDetailsSkeleton />` during active network loading when property is not yet cached.
- Added regression tests `DEF-05.1` through `DEF-05.4` in `scripts/test_remediation_defects.mjs` verifying strict ID resolution, cache rejection, and screen state evaluation.

### fix(boost): Restrict boost to owned properties and require explicit selection (T02)

- Replaced public `GET /properties` query with the authoritative `GET /properties/me` (`useGetMyPropertiesQuery`) endpoint in `useBoostListing`.
- Validated route-supplied property IDs against current user's owned listings; invalid/unowned property IDs are rejected with modal feedback.
- Removed automatic first-property selection (`myProperties[0]` auto-select), requiring explicit user selection before enabling checkout or Prime Boost.
- Updated `BoostListingScreen` (`boost.tsx`) with empty state handling, dashed placeholder styling for unselected states, and property picker gating.
- Added regression tests `DEF-04.5` and `DEF-04.6` in `scripts/test_remediation_defects.mjs`.

### refactor(home): Extract service-provider job feed filter modal

- Extracted `JobFeedFilterModal` presentation with typed values and callbacks, preserving layout, location pickers, keyboard handling, scrolling, and dismissal behavior.
- Kept live filter state, location loading/reset rules, budget parsing, job queries, and navigation in their existing owners. Apply still dismisses without a separate draft commit; Reset still clears the keyword and closes the modal.

### refactor(directory): Extract landlord card presentation

- Extracted `DirectoryLandlordCard` using `PublicLandlordProfile`, explicit saved state, and bookmark/profile/chat callbacks while preserving existing layout, labels, badges, counts, and nested touchables.
- Kept queries, navigation routes and parameters, and bookmark handling in their existing owners; other directory cards remain unchanged.

### fix(listings): Remove unsupported availability validation

- Removed the Validate Availability button, modal-only handler, and unused styles from My Listings because the Postman collection defines no matching endpoint.
- Preserved Select All, individual selection, and existing listing management actions.

### fix(listings): Remove unsupported publication controls from My Listings

- Removed the visibility action, Published/Unpublished filters, and screen-local publish/unpublish modal and mutation usage.
- Listing badges now show availability from existing status data without publication wording; All and Rented filters and existing management actions remain intact.

### feat(safety): Complete reporting safeguards, service provider ratings & property inquiry flows (Phase 4)

- **Service Provider Ratings Integration (`message/details.tsx`)**:
  - Connected encounter rating submission to live `POST /reviews` endpoint via `useCreateReviewMutation`.
  - Mapped counterpart role to appropriate review target (`service_provider`, `agent`, or `landlord`).
  - Added duplicate submission locks, loading indicator, and dynamic headline/review fallback generation.
  - Automatically invalidates `['Reviews']` cache tag to refresh public rating scores.
- **Chat & Conversation Reporting (`message/details.tsx`)**:
  - Connected conversation report action to live `POST /reports` endpoint via `useSubmitReportMutation`.
  - Mapped incident reasons to policy violation slugs with recent message snippet context.
- **Reporting System API Normalization (`reportApi.ts` & `report.tsx`)**:
  - Normalized polymorphic target types (`property`, `user`, `inspection`, `service_request`).
  - Implemented tab toggling between report filing and user report history with pull-to-refresh.
- **Sale Listing Purchase Inquiries (`usePropertyDetails.ts` & `property/details.tsx`)**:
  - Cleanly segregated `for_sale` and `for_rent` property listings.
  - Implemented "Purchase Inquiry" action for sale listings that resolves publisher identity and opens direct messaging.
  - Safeguarded rental applications exclusively for valid rental properties.
- **Property Details Layout & Safeguards (`property/details.tsx`)**:
  - Reordered property details sections to conform with client specification (Images -> Info -> Specs -> Amenities -> Price Breakdown -> About -> Reviews -> Publisher -> Similar).
  - Preserved anti-scam warning disclaimer banner directly beneath total package price breakdown.


### feat(messaging): Conversations Inbox integration, pagination & resilience improvements

- **Defensive Counterpart Identification (`conversationUtils.ts`)**:
  - Implemented 3-tier counterpart resolution algorithm with verified ID exclusion and email secondary check.
  - Eliminated accidental self-display by falling back to context-based titles (`[Service Ticket: ...]`, `Property Inquiry`, or `Conversation`) whenever identity is uncertain.
  - Removed reliance on name matching for user identity.
- **Authoritative WebSocket Synchronization (`useChatWebSocket.ts` & `message.tsx`)**:
  - Configured RTK Query as the single source of truth for the conversation list.
  - Added coalesced revalidation with a 1000ms trailing debounce for incoming WebSocket message and read events.
  - Removed speculative client-side unread counts and optimistic preview updates.
- **Deterministic Pagination & Cache Merging (`chatApi.ts` & `message.tsx`)**:
  - Added `GetConversationsParams` and `ConversationsResponse` contracts with `page` and `limit`.
  - Configured RTK Query `serializeQueryArgs` and `merge` to deduplicate by ID and maintain newest-first ordering.
  - Implemented infinite scroll pagination with `onEndReached` and `ListFooterComponent` loading indicator.
  - Added pull-to-refresh (`RefreshControl`) restarting dataset revalidation from page 1.
- **UX & Visual Polish (`ConversationRow.tsx` & `ConversationList.tsx`)**:
  - Replaced plain unread red dot with a numeric unread pill badge (`my_unread` count).
  - Added visual context badges for `Property Inquiry`, `Service Ticket`, `Agent Request`, and `Tenancy`.
  - Added bold typography distinction for unread conversations (`P700`).
  - Added dedicated full-screen Error View with retry button on API failure, replacing false "No Messages Yet" states.
  - Added transparent local search scope hints and honest 3-dots action menu.

### feat(auth): Service provider profile completion onboarding during role switching

- **Service Provider Profile Endpoint (`PUT /service-provider/profile`)**:
  - Implemented full profile completion flow adhering to the `PUT {{apiUrl}}/service-provider/profile` specification when switching to the Service Provider role in [switch-type.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx).
  - Aligned trade category options directly with backend supported `JobCategory` enum values (`plumbing`, `electrical`, `carpentry`, `painting`, `hvac`, `cleaning`, `masonry`, `roofing`, `appliance_repair`, `moving`), avoiding invalid category errors (`400: invalid or unsupported trade category`).
  - Added interactive category cards with icons, labels, descriptions, and radio selection.
  - Added input fields for Business / Trade Name (`business_name`), Years of Experience chips (`years_of_experience`), Coverage Radius chips (`service_radius_km`), and Specializations/Sub-skills (`sub_categories`).
  - Retained the permanent category lock warning notification.
  - Automatically executes role switch, updates Redux session, and synchronizes auth credentials upon successful profile creation.


### feat(auth): Persona profile completion onboarding during role switching

- **Role Switch Persona Onboarding Flow (`switch-type.tsx`)**:
  - Intercepted missing persona profile errors (`"target persona profile has not been created yet; please complete persona onboarding first"`) from `POST /user/switch-role` and prevented misleading redirection to KYC verification screens.
  - Implemented a smooth onboarding flow allowing users to complete their persona profiles and switch roles without getting blocked.
  - **Tenant Profile (`PUT /tenant/profile`)**: Added interactive modal capturing `employment_status`, `monthly_income_range`, and optional emergency contact (`name`, `phone_number`, `relationship`), calling `updateTenantProfile` before switching to `tenant`.
  - **Landlord Profile (`PUT /landlord/profile`)**: Added modal capturing landlord category (`individual` vs `corporate`), optional company name, and tax ID, calling `updateLandlordProfile` before switching to `landlord`.
  - **Agent Profile (`PUT /agent/profile`)**: Added agency setup modal capturing agency name and optional license number, calling `updateAgentProfile` before switching to `agent`.
  - **Service Provider Profile (`PUT /service-provider/profile`)**: Fixed trade selection flow to persist profession category and business name to the profile endpoint prior to role switching.
  - Automatically triggered `switchRoleApi` and session synchronization immediately upon successful profile creation for seamless one-tap role switching.

### feat(listing): Add comprehensive support for all 6 polymorphic property listing types

- **Polymorphic Creation Payloads (`src/types/property.ts`)**:
  - Defined strict TypeScript contracts for `ListingType` (`apartment`, `house`, `land`, `commercial`, `office`, `warehouse`) and `ListingStatus` (`for_rent`, `for_sale`, `lease`, `short_let`).
  - Added full specification interfaces (`ApartmentSpecifications`, `HouseSpecifications`, `LandSpecifications`, `CommercialSpecifications`, `OfficeSpecifications`, `WarehouseSpecifications`) and root-wrapped creation payload structures conforming to backend API expectations (`apartment_listing`, `house_listing`, `land_listing`, `commercial_listing`, `office_listing`, `warehouse_listing`).
  - Extended the normalized `Property` model with type-specific attributes (`land_size_sqm`, `plots_count`, `floor_area_sqm`, `total_covered_area_sqm`, `clear_ceiling_height_meters`, `workstation_capacity`, `loading_docks_count`, `has_three_phase_power`, `title_type`, `zoning`, `pricing_model`).

- **Dynamic Hook State Management (`src/hooks/useCreateListing.ts`)**:
  - Implemented dynamic classification state with reactive subtypes, statuses, and auto-syncing between `land_size_sqm` and `plots_count`.
  - Added state handlers for land topography and titles, commercial layout and foot traffic, office workstations and internet infrastructure, and warehouse bays, ceiling heights, and 3-phase power.
  - Constructed and dispatched the correct root-wrapped payload based on selected `listingType` and normalized immediate local state dispatch to Redux.

- **Polymorphic Step-by-Step UI (`src/components/listing/`)**:
  - **Step 1 (`step-one-location-form.tsx`)**: Introduced an interactive 6-card grid selector for listing types, listing purpose chips, and context-aware subtype selectors.
  - **Step 2 (`step-two-features-form.tsx`)**: Rendered type-adaptive specification forms (Land dimensions/title document, Commercial layout/frontage, Office workstations/connectivity, Warehouse covered area/clear height/loading bays, and Residential bedrooms/amenities).
  - **Step 3 (`step-three-preview.tsx`)**: Built dynamic pre-publish preview cards displaying type-relevant metrics (sqm/plots & C of O for Land; docks & power for Warehouse; workstations & elevators for Office; beds/baths for Residential).

- **API Normalization & Adaptive Details View (`src/services/propertiesApi.ts`, `details.tsx`)**:
  - Enhanced `normalizeProperty` in [propertiesApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/propertiesApi.ts) to detect `listing_type` and extract specifications across all categories.
  - Updated [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) key feature badges and total package breakdown pricing labels to adapt dynamically to land, warehouse, commercial, office, house, and apartment listings.

### fix(wallet): Prevent layout overflow when withdrawal amount exceeds 5 digits

- **Constrained Net Payout Row**: Added `flex: 1` and `numberOfLines={1}` truncation to the bank subtitle and applied `flexShrink: 0`, `adjustsFontSizeToFit`, and right alignment to the Net Payout amount in [withdraw.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx), preventing the currency figure from clipping or overflowing off-screen when bank names and amounts are long.
- **Dynamic Amount Font Size**: Introduced adaptive font scaling (`28px` for $\le$5 digits, `24px` for 6 digits, `22px` for 7 digits, `18px` for 8+ digits) for both the currency prefix and input text to keep high-value inputs cleanly bounded.
- **Protected Table Rows and CTA**: Guarded breakdown rows with `flex: 1` on labels and `flexShrink: 0` on values, and added auto font-fit to the primary withdrawal CTA button.

### perf(wallet): Prevent duplicate fee preview requests with module-level caching and stable refs

- **Module-Level Fee Rule Caching**: Cached backend fee rules (`fee_percentage`, `fee_cap`, `currency`) at module scope in both [useWallet.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useWallet.ts) and [withdraw.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx), preventing unnecessary network roundtrips across screen remounts and re-renders.
- **Eliminated Cascading Re-fetches**: Swapped unstable effect dependencies for `useRef` and one-time fetch guards (`hasRequestedFeeRef`), ensuring the backend is called at most once per application session.
- **Instant Local Calculations**: Derived preview figures (fee amount, net payout) synchronously in `useMemo` upon every keystroke and active percentage chip selection with zero latency.
- **Detailed Console Diagnostics**: Added descriptive `[useWallet]` and `[Withdrawal Preview]` logs explaining exactly when backend rules are fetched versus when responses are served locally from memory.

### feat(wallet): Redesign withdrawal screen with modern fintech UI and unified settlement breakdown

- **Luxury Hero Available Balance Card**: Replaced the pale mint box with a dark emerald card matching the wallet design system, featuring live status pill, large formatted currency, and one-tap "Withdraw Maximum" shortcut.
- **Payment-Method Destination Card**: Upgraded destination bank presentation with 2-letter avatar initials circle, verified badge, masked account display, and modal bottom-sheet bank picker.
- **Unified Settlement Breakdown Card**: Consolidated duplicate warning cards into a unified settlement card that seamlessly transitions from transparent fee policy into live gross-fee-net payout calculation.
- **Interactive Fintech Controls**: Enhanced amount input with focus glow and clear action, active percentage chips (`25%`, `50%`, `75%`, `Max`), security authorization lock badge, and dynamic action button text.

### refactor: Relocate platform fee policy card to dedicated withdrawal screen

- Removed [WalletFeePolicyCard](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/WalletFeePolicyCard.tsx) from the main [MyWalletScreen](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx) to provide a cleaner balance and ledger dashboard.
- Integrated [WalletFeePolicyCard](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/WalletFeePolicyCard.tsx) into [WalletWithdrawScreen](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx) directly before the authorization challenge, dynamically linking backend fee percentages and caps.

### fix: Guard bank list against undefined or non-array values in add-bank and useBankAccounts

- Ensured `banks` and `accounts` in [useBankAccounts.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useBankAccounts.ts) always fall back to empty arrays using `Array.isArray`.
- Defensively guarded `filteredBanks` in [add-bank.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/add-bank.tsx) against null/undefined to prevent runtime `TypeError` when reading `.length`.
- Replaced non-unique bank code `keyExtractor` with `${item.code}-${item.id}` to eliminate duplicate key warnings in `FlatList`.

### refactor: Modularize wallet screen into reusable components and bind all colors to Palette tokens

- **Modular Component-by-Component Architecture (`src/components/wallet/`)**:
  - Extracted monolithic `src/app/(app)/wallet/index.tsx` into atomic, reusable feature components:
    - `WalletHeader`: Navigational bar with back trigger, title, and Prime membership badge.
    - `WalletFrozenBanner`: Restriction notice using `Palette.semantic.error` tokens.
    - `WalletBalanceCard`: Hero luxury emerald card with live cash balance, eye privacy toggle, sub-metrics, and Top-Up/Withdraw actions.
    - `WalletLedgerSummaryCard`: Inflow and outflow metric presentation with directional badge indicators.
    - `WalletFeePolicyCard`: Transparency callout explaining the 10% platform fee capped at ₦500.
    - `WalletTransactionItem`: Individual ledger entry with credit/debit badges, narrations, fee deductions, and formatted timestamps.
    - `WalletTransactionHistory`: Orchestrates filter chips (`All`, `In`, `Out`), empty/loading/error states, and multi-page pagination.
- **Strict Palette Design System Binding**:
  - Replaced hardcoded hex values in `getStatusBadgeStyle` and `TransactionDetailModal` with authoritative semantic tokens (`Palette.semantic.successBg`, `Palette.semantic.successGreen`, `Palette.semantic.warningBg`, `Palette.semantic.warning`, `Palette.semantic.errorBg`, `Palette.semantic.error`, `Palette.neutrals.border`, `Palette.neutrals.slate`).

### fix: Route bank account verification errors to profile

- Open the profile page when users confirm an account-verification-required error from bank queries or actions.
- Keep ordinary error dismissal and bank account removal confirmation behavior unchanged.

### fix: Use toast modal for bank account removal confirmation

- Replace the React Native alert in `useBankAccounts` with `toastModal`, preserving Cancel/Remove actions and deletion feedback.

### fix: Handle bank account errors using the Postman response format

- Surface bank API `error` messages for add, default, and delete failures with type-safe fallbacks.
- Show bank list/account query failures and expose their error messages from `useBankAccounts`.
- Preserve failed add-account rejections so the form stays open and retains inline error feedback.

### feat: Wallet & NGN Operations Mobile Integration

- **Wallet Operations & Balance Management (`GET /user/wallet`, `POST /user/wallet/topup`, `POST /user/wallet/topup/verify`)**:
  - Implemented `walletApi.ts` RTK Query service with `getWallet`, `topupWallet`, `verifyTopup`, `previewWithdrawal`, `withdraw`, `getLedger`, `getLedgerSummary`, and `getLedgerById`.
  - Added strict TypeScript types in `src/types/wallet.ts` for all request/response models.
  - Replaced `useWallet.ts` unavailable states with live server data (`available_balance`, `pending_balance`, `escrow_balance`, `total_earned`, `total_withdrawn`, `total_topped_up`, `is_frozen`).
  - Added support for `is_frozen`: disabled wallet mutations and displayed a prominent warning banner when frozen.
  - Implemented top-up flow with `TopUpModal`, full-screen `WalletTopUpScreen` (`src/app/(app)/wallet/topup.tsx`), and `PaystackCheckoutModal`: amount selection -> `POST /user/wallet/topup` -> in-app Paystack checkout -> authoritative verification via `POST /user/wallet/topup/verify` with reference forwarding -> automatic cache invalidation of `'Wallet'` and `'Ledger'`.
  - Eliminated silent zero-balance fallback bug: replaced fallback `₦0.00` with "Balance Unavailable" banner and interactive "Tap to Retry" trigger.
- **Dedicated Full-Page Screens & Bank Account Hook Refactoring**:
  - Created dedicated full-screen views `src/app/(app)/wallet/topup.tsx` and `src/app/(app)/wallet/withdraw.tsx` registered in `_layout.tsx` for enhanced mobile user experience.
  - Created dedicated full-page screen `src/app/(app)/wallet/add-bank.tsx` for linking settlement bank accounts, featuring searchable Nigerian bank selector (100+ institutions), 10-digit NUBAN validation, and default settlement toggles.
  - Completely redesigned `MyWalletScreen` (`src/app/(app)/wallet/index.tsx`) with luxury dark emerald hero card, privacy balance toggle (`eye` / `eye-off`), financial inflow/outflow breakdown, transaction filter chips (`All`, `In`, `Out`), and polished ledger cards.
  - Created custom `useBankAccounts` hook (`src/hooks/useBankAccounts.ts`) encapsulating bank list querying, user bank account mutations, default account setting, and account deletion with native alerts.
  - Refactored `BankAccountsSection.tsx` with refined financial card styling and direct routing to `wallet/add-bank`.
- **Withdrawal & Fee Calculation (`POST /user/wallet/withdraw/preview`, `POST /user/wallet/withdraw`)**:
  - Created `WithdrawModal` and full-screen `WalletWithdrawScreen` (`src/app/(app)/wallet/withdraw.tsx`) with real-time debounced fee calculation from `POST /user/wallet/withdraw/preview` (displays Gross, Platform Fee % with cap, Net Payout).
  - Integrated destination bank selector with verified settlement accounts from `bankApi.ts`.
  - Implemented sensitive password verification challenge required by `POST /user/wallet/withdraw`.
  - Enforced duplicate submission prevention and backend error handling (`Insufficient available wallet balance`, `No verified bank account found`).
- **Ledger & Transaction History (`GET /user/ledger`, `GET /user/ledger/summary`, `GET /user/ledger/:id`)**:
  - Replaced unavailable transaction history placeholder with live paginated ledger records.
  - Added multi-page pagination controls (Previous, Page X of Y, Next) and error-state retry cards.
  - Formatted credit (+) and debit (-) indicators, categorized badges, narration, dates, and references.
  - Created `TransactionDetailModal` providing a complete audit view for any selected transaction.
  - Rendered `LedgerSummary` financial inflow and outflow card in the wallet header.
- **Bank Account Integration Polish (`bankApi.ts`, `AddBankAccountModal.tsx`)**:
  - Removed speculative `POST /user/bank-accounts/resolve` endpoint usage as the backend natively validates and resolves bank accounts upon `POST /user/bank-accounts`.
- **Subscription Management (`GET /billing/subscriptions`, `POST /billing/subscriptions/:id/cancel`)**:
  - Implemented `getSubscriptions` and `cancelSubscription` in `billingApi.ts` and `useSubscriptions.ts`.
  - Displayed active recurring subscriptions in `premium.tsx` with a confirmation dialog before calling cancellation, preserving existing subscription entitlements until period end.

### feat: User Profile & Identity/KYC Verification Reconciliation (Phase 4)

- **Backend Contract Reconciliation (`GET /user/profile`, `PATCH /user/profile`)**:
  - Confirmed canonical backend KYC submission endpoint is `PATCH /user/profile` ("Update Profile KYC Information"), dispelling nonexistent `POST /kyc/submit`.
  - Added typed KYC metadata fields (`rejection_reason`, `notes`, `verified_at`, `verified_by`) to `UserKycInfo` in `user.ts`.
  - Supported nullable `kyc` objects in `GeneralUserProfileData` to handle users without KYC records.
- **Eradication of Fabricated KYC & Profile Fallbacks**:
  - Removed dummy fallback ID number (`"12345678901"`), dummy ID type (`"nin"`), and dummy location (`"State"`, `"LGA"`) from `useProfile.ts:handleSaveProfile`, ensuring profile edits never corrupt server KYC state.
  - Enforced business/CAC ID number validation in `service-provider.tsx` and removed the hardcoded `'12345678901'` fallback.
- **KYC Status Presentation & Flow Hardening**:
  - Harmonized verification status mapping in `useProfile.ts` across `generalData.kyc`, `tenantData`, and Redux/SecureStore `user.kycStatus` (`"Verified"`, `"Pending Review"`, `"Declined"`, `"Unverified"`).
  - Hardened Step 1 validation in `useVerification.ts` to require document upload and location before proceeding to selfie capture.
  - Added Redux state dispatch and SecureStore session updates upon successful KYC submission in `useVerification.ts`.

### feat: Referrals Management & Truthful Backend Integration (Phase 3)

- **Referrals API Contract Integration (`GET /user/referrals`)**:
  - Implemented `getUserReferrals` query in `userApi.ts` matching the backend contract `GET /user/referrals`.
  - Added TypeScript interfaces in `referral.ts` (`ReferralSummary`, `ReferralItem`, `ReferralPagination`, `UserReferralsData`).
  - Added `'Referrals'` cache tag to RTK Query base API in `src/services/api.ts`.
- **Authoritative Metrics & History Hook (`useReferrals.ts`)**:
  - Replaced hardcoded client-generated referral code with authoritative `referral_code` returned by the backend (fallback to session `user.referralCode`).
  - Replaced hardcoded default metrics (`3 invited`, `₦6,000`, `2,500 pts`) with live server-returned summary (`total_referrals`, `qualified_count`, `pending_count`, `total_reward_disbursed`, `currency`).
  - Removed unbacked client redemption method (`handleRedeem`) which simulated wallet mutations.
- **Referrals UI & Activity Display (`ReferralsScreen`, `ReferralStatsCard`, `ReferralHistoryCard`)**:
  - Created `ReferralHistoryCard` with distinct pending and qualified states, reward disbursements, and an empty state when no referrals exist.
  - Added `RefreshControl` pull-to-refresh to `ReferralsScreen`.
  - Removed the fabricated "Redeem to Wallet" button.
  - Updated `ReferralHeroCard` to disable sharing/copying with loading indicators until the referral code is retrieved.

### feat: Client Feedback Alignment & Full-System Polish (Subscriptions, Onboarding, Inspections & Security)

- **Role-Aware Multi-Service Subscriptions & Prime Access**:
  - Dynamically filtered subscription category chips per user role according to the client matrix:
    - *Tenant*: All, Match Alerts, Prime Access.
    - *Landlord*: All, Match Alerts, Legal Docs, Listing Boost, Prime Access.
    - *Agent*: All, Match Alerts, Legal Docs, Listing Boost, Boost Profile, Prime Access.
    - *Service Provider*: All, Job-Plug, Boost Profile, Prime Access.
  - Added universal `PRIME ACCESS` monthly tier (`plan_prime_monthly` at ₦3,500/mo) and `BOOST PROFILE` tier (`plan_boost_profile` at ₦4,000/mo) with in-app Paystack checkout.
- **Onboarding Trade Categories & Streamlined Flow**:
  - Expanded trade selection from 6 to 14 verified trade categories across signup and onboarding.
  - Eliminated intermediate blocking modals in `useSignup.ts` for immediate transition to role selection.
- **Location Picker & Form Refactoring**:
  - Replaced nested native modal picker in `LocationPicker.tsx` with inline expandable dropdown with search to eliminate Android DialogManager crashes.
  - Integrated `LocationPicker` into Legal Document Generator jurisdiction inputs (`portal.tsx`).
- **Dedicated Add Tenant Screen**:
  - Created dedicated full-screen `add-tenant.tsx` replacing modal dialogs for Landlords and Agents.
- **Tenant Inspections Lifecycle & Quick Action Routing**:
  - Routed "Rent Receipts" quick action in `PorterQuickActions.tsx` directly to Document Vault.
  - Added "Booked Inspections" entry point in `more.tsx` for Tenants to manage bookings, confirm attendance, reschedule with live slot availability, and log inventory inspection scores.
- **Wallet Security & Direct Service Requests**:
  - Protected wallet withdrawals with password authentication modal before payout submission.
  - Allowed Landlords and Agents to directly request services from artisans in `service-request.tsx` and routed inquiries seamlessly to conversation channels.
- **Profile & HomeHeader Synchronization**:
  - Prioritized active Redux user state in `useHome.ts` to reflect profile edits and avatar changes immediately in `HomeHeader.tsx`.

### feat: Client Feedback Fixes & Enhancements (APK 1 & APK 2 Milestone)

- **Phase 1: Critical Crash Fixes, Location Pickers & Data Persistence**:
  - Replaced free-text State input with `<LocationPicker />` in `ServiceProviderJobFeed.tsx` eliminating unhandled LGA selection crashes.
  - Removed duplicate search bar in `HomeHeader.tsx` when logged in as a Service Provider.
  - Normalized profile role resolution in `useProfile.ts` ensuring active session role (`activeRole`) takes precedence over stale backend `generalData.role`.
  - Persisted Service Provider profile modifications (`business_name`, `category`, `sub_categories`, `years_of_experience`, `certifications`, `service_radius_km`) via `PUT /service-provider/profile`.
  - Enforced 90-day name change restriction tracking (`lastNameChangeDate`) in `authStorage.ts` and `useProfile.ts`.
  - Routed "Upgrade Now" in `MatchAlertModal.tsx` directly to the Match Alerts plan (`serviceCode: 'match_alerts'`) and ensured `usePremium.ts` does not hardcode landlords/agents to listing boosts only.

- **Phase 2: Navigation Clean-up, Role Isolation & UI Polish**:
  - Hidden "New Issue" ticket creation button in `PorterTicketsList.tsx` for Landlord and Agent roles (restricted to Tenants).
  - Isolated "Document Vault" in `more.tsx` to read-only vault (`/profile/porter?tab=documents`) for Tenants and Service Providers, reserving the Document Generator for Landlords and Agents.
  - Removed "Service Requests" from the Tenant profile menu in `more.tsx` (accessible via My Portal).
  - Corrected Service Provider "Job Alerts" menu action in `more.tsx` to trigger a specialized informational alert modal.
  - Restyled More tab profile card with faded green background (`#F0FDF4`).
  - Added dedicated Category dropdown modal on the homepage (`FilterChips.tsx`) showing only active, listed categories.

- **Phase 3: Form Ergonomics, Keyboard Avoidance & Verification**:
  - Implemented `<KeyboardAvoidingView>` and `keyboardShouldPersistTaps="handled"` in `MatchAlertModal.tsx`, `service-request.tsx`, and `portal.tsx`.
  - Standardized the 4 accepted Nigerian personal identification documents across `useVerification.ts` and `government-id-step.tsx`: NIN Card/Slip, International Passport, Driver's License, and Voter's Card.
  - Made the booking screen caution triangle button interactive in `booking.tsx`, opening an Inspection Safety Terms modal.

- **Phase 4: Inspection Lifecycle & Tailored Legal Document Templates**:
  - Provided demo inspections fallback in `useCalendar.ts` ensuring calendar schedule actions (Reschedule, Cancel, Inventory Log) remain testable even when API returns empty.
  - Connected 1–10 Rating Authority and notes modal for inventory logs on the Inspection Calendar (`calendar.tsx`).
  - Implemented dedicated form input fields tailored for all 7 legal document types in `portal.tsx`: Tenancy Agreement, Rent Payment Receipt, Notice to Quit, Guarantor Form, Rental Bill & Late Fee Reminder, and Notice of Intention to Vacate.

- **Phase 5: Listing Features, Financial Breakdown & Filter Parity**:
  - Split Agency Fee and Legal Fee into distinct fields and added Utility / Levy Cost in `step-two-features-form.tsx`, `useCreateListing.ts`, and `create-listing.tsx`.
  - Updated Property Details financial breakdown (`details.tsx`) to display Rent, Caution Deposit, Service Charge, Legal Fee, Agency Fee, and Utility / Levy Cost.
  - Added State/LGA selectors and 7 standard Amenities (`Parking Space`, `Swimming Pool`, `Gym`, `24/7 Security`, `Backup Generator`, `Borehole Water`, `Fitted Kitchen`) to `FilterModal.tsx` and connected them to client-side filtering in `useHome.ts`.

- **Phase 6: My Portal Tenancy Overhaul (Occupied Properties & Tenant Roster)**:
  - Added "Occupied" vs "Vacant" property status toggle pills in `porter.tsx`.
  - Implemented Landlord Tenant Roster in `porter.tsx` showing tenant names, phone numbers, Renta IDs, unit numbers, rent amounts, lease periods, and payment badges (`Paid`, `Due in X days`).
  - Built interactive "Add Tenant" modal allowing Landlords to attach tenants to units via phone number or Renta ID.
  - Implemented Tenant lease invitation card in `TenantLeaseCard.tsx` with Accept and Decline actions.

- **Phase 7: Directory Gating**:
  - Gated direct artisan service requests in `directory/index.tsx` behind an active Job-Plug Pass or Proposals entitlement, prompting an activation modal linking to `/profile/premium`.

### feat: Service Provider Profile & Verification End-to-End API Integration

- **Postman API Contract Alignment (`src/types/service-provider.ts`)**:
  - Aligned `ServiceProviderProfileData` and `UpdateServiceProviderProfilePayload` with the exact backend schema.
  - Added support for `business_name`, `category`, `sub_categories`, `years_of_experience`, `certifications`, `service_radius_km`, `rating`, `completed_jobs_count`, `approval_status`, and `trial_days_remaining`.
  - Removed obsolete `hourly_rate` and `trade_category` properties.
- **Service Provider Profile Query & Dynamic UI (`src/hooks/useProfile.ts`, `ProfessionalInfoCard.tsx`)**:
  - Wires `useGetServiceProviderProfileQuery` dynamically based on the active Service Provider account role.
  - Completely removed hardcoded dummy strings (`"Mardek"`, `"12 years"`, `"4 hours"`, `"8-6pm daily"`, `"10 deals"`, `"4 active plans"`, `"₦3,500.00 - ₦20,000.00"`).
  - Wired live fields for business name, trade category, subcategory badges, years of experience, client rating, completed jobs, and verification/approval status.
  - Connected `handleSaveProfile` to update both general user KYC (`PATCH /user/profile`) and service provider profile (`PUT /service-provider/profile`).
- **Real Service Provider Verification Workflow (`src/app/(app)/verification/service-provider.tsx`)**:
  - Completely replaced simulated `setTimeout` submission with real backend mutations.
  - Submits government ID documents and selfie avatar to `PATCH /user/profile`.
  - Submits business name, trade category, experience, and trade certification to `PUT /service-provider/profile`.
  - Updates Redux state, Expo SecureStore session, and displays error/success modals before safe navigation.

### feat: Comprehensive Session, Token & Cache Purge on Logout

- **Multi-Layer Cache & Token Cleanup (`src/utils/authStorage.ts`)**:
  - Implemented `clearAppSessionAndCache(dispatch)` to ensure complete sanitization of user data upon logout.
  - **Secure Storage Token Wipe**: Deletes access token (`renta_access_token`), refresh token (`renta_refresh_token`), and serialized user session (`renta_auth_user`) from Expo `SecureStore` (and local storage/in-memory fallbacks).
  - **Persistent App Cache Eviction**: Scans and removes all `@renta*` and cache keys from `AsyncStorage`.
  - **RTK Query State Reset**: Calls `api.util.resetApiState()` across all API endpoints (chat, listings, notifications, reports, profile) to eliminate stale data lingering in Redux memory.
  - **Redux Slice State Reset**: Dispatches `logout()` to reset auth credentials, plus `setProperties([])` and `clearAllFavorites()` to clear private property state.
- **Harmonized Logout Flow Across the App**:
  - Connected `clearAppSessionAndCache` to the More tab (`src/app/(app)/(tabs)/more.tsx`).
  - Connected `clearAppSessionAndCache` to the Profile view (`src/hooks/useProfile.ts`).
  - Connected `clearAppSessionAndCache` to Account Deletion (`src/app/(app)/profile/settings.tsx`).
  - Connected `clearAppSessionAndCache` to token expiration refresh failure in the central API layer (`src/services/api.ts`).

### feat: Modular Architecture for Job Details Screen (`service-provider/job-details.tsx`)

- **Component Decomposition (`src/components/jobs/details/`)**:
  - Refactored `job-details.tsx` from 730+ monolithic lines down to ~150 clean lines.
  - Extracted atomic subcomponents:
    - **`JobDetailsHeader`**: Header bar with back button, screen title, and client chat action.
    - **`JobPaywallBanner`**: Amber alert banner for free trial and pro subscription paywall locks.
    - **`JobClientCard`**: Client profile card with avatar, rating, review count, and verification status.
    - **`JobOverviewCard`**: Job title, time badge, client budget range, and location.
    - **`JobScopeCard`**: Scope of work & requirements checklist.
    - **`JobProposalForm`**: Bidding form with estimated fee input, completion timeline, and cover note.
    - **`JobAppliedCard`**: Post-submission card with proposal fee, submission date, chat button, and withdrawal action.
    - **`JobLockedCard`**: Lock status card for unactivated trial accounts.
    - **`JobLoadingState` & `JobErrorState`**: Centralized feedback and retry state handlers.
    - **`index.ts`**: Barrel export for clean consumption.

### feat: Dedicated Notification Details Page & Read vs Unread Indicators

- **Visual Read vs Unread Identification (`NotificationCard.tsx`)**:
  - **Unread Notifications**: Elevated white card surface, bold `P700` typography, prominent `4px` forest green accent left border, unread status dot, and "NEW" pill badge.
  - **Read Notifications**: Soft muted background (`offWhite`), standard `P600/P400` typography, and double checkmark read status indicator.
  - **Human-Readable Timestamps**: Formatted raw ISO timestamps into relative timestamps (`Just now`, `5m ago`, `2h ago`, `Yesterday`, `Sep 29`).
- **Dedicated Notification Detail Screen (`notification/[id].tsx`)**:
  - Built a full-screen notification reader displaying category icon badge (Messages, Listing Boosts, Inspections, Billing, or System Alerts), full title, human-readable date & time, read status pill, and full message description.
  - **Automatic Read Mutation**: Automatically triggers `useMarkNotificationReadMutation` upon entering the detail page to update server read state immediately.
  - **Context-Aware Deep Linking**: "Open Chat Conversation" routing to `/(app)/(tabs)/message`, "View My Listings" for boosts, "View Inspection Calendar" for bookings, and "Back to Notifications".
- **Stack Navigation & Type Updates**: Registered `notification/[id]` in `_layout.tsx` and extended `AppNotification` with `type` and `data` properties.

### feat: Real Report API Integration & Dummy Data Removal (`profile/report.tsx`)

- **Removed Mock & Dummy Data**:
  - Removed hardcoded Unsplash stock images, replacing with live entity banner contexts (`title`, `image`, and `target_type` parameters from property or profile screens).
  - Eliminated mock `toast.success` submission dummy handler in favor of real backend mutation.
- **API Wiring (`reportApi.ts`)**:
  - Connected `useSubmitReportMutation` to dispatch structured `ReportPayload` (`target_type`, `target_id`, `reason`, `details`) to `POST /reports`.
  - Connected `useGetMyReportsQuery` to fetch user report history from `GET /user/reports` with pull-to-refresh.
- **Dual Tab Experience**:
  - Added "Submit Report" and "My Reports" tab switcher with live report badge count.
  - Implemented dynamic report reason sets tailored to properties vs. accounts/artisans.
  - Added report history cards displaying target reference, reason, timestamp, and review status chips (`Pending`, `Under Review`, `Resolved`, `Closed`).
- **Context Routing**: Updated `usePropertyDetails.ts` to forward listing ID, title, and cover photo to the report screen.

### feat: Elevated Settings UI & System StatusBar Alignment

- **Design System & Theme Tokens**:
  - Aligned native status bar with `backgroundColor: Palette.primary.darkGreen` and `light-content` bar style on `SafeAreaView` with top/bottom edge controls for seamless status bar immersion without cutouts or visual glitches.
  - Implemented branded dark green top header with back navigation and secure shield badge.
  - Designed curved content surface (`borderTopLeftRadius: 24`, `borderTopRightRadius: 24`, `backgroundColor: Palette.neutrals.offWhite`) for a modern, layered mobile appearance.
- **Component Modularization (`src/components/settings/`)**:
  - Refactored `settings.tsx` from 680+ monolithic lines into focused components: `SettingsHeader`, `SettingsProfileCard`, `SettingsSecuritySection`, `SettingsPreferencesSection`, `SettingsDataSection`, and `SettingsDangerZone` with unified barrel export in `index.ts`.
- **Enhanced Feature Modules**:
  - **Account Summary Card**: Elevated profile view with user avatar initials, display name, registered email, and active role pill badge.
  - **Security & Credentials**: Integrated password change trigger with automatic reset OTP dispatch via `useForgotPasswordMutation`, plus encrypted session indicators.
  - **Preferences & Notifications**: Added interactive toggles for Push Notifications, Email Statements/Invoices, and Property Alerts.
  - **App & Storage**: Added cache clearing action with confirmation modal and dynamic app version indicator.
  - **Danger Zone**: Designed high-contrast caution card with warning description and permanent account deletion modal wired to `useDeleteUserAccountMutation` and `clearAuthSession`.

### feat: End-to-End Forgot Password & Reset Password Flow

- **API Mutations (`authApi.ts`)**:
  - Implemented `forgotPassword` (`POST /api/v1/auth/forgot-password`) to initiate OTP code dispatch to registered email.
  - Implemented `verifyForgotPasswordOtp` (`POST /api/v1/auth/forgot-password/verify-otp`) to confirm 6-digit OTP and obtain a `reset_token`.
  - Implemented `resetPassword` (`POST /api/v1/auth/reset-password`) to atomically update account password using `reset_token`.
- **UI & Navigation Wiring**:
  - Connected [`forgot-password.tsx`](file:///c:/apps/RENTA-MOBILE-APP/src/app/(auth)/forgot-password.tsx) to `useForgotPasswordMutation`, validating email format, displaying loading state on submit, and navigating to verification.
  - Connected [`verify-otp.tsx`](file:///c:/apps/RENTA-MOBILE-APP/src/app/(auth)/verify-otp.tsx) in `reset-password` mode to verify OTP, obtain authorization token, and submit new password, with instant resend functionality.
- **Type Definitions (`authApi.ts`)**: Added strict interfaces for `ForgotPasswordPayload`, `ForgotPasswordResponseData`, `VerifyForgotPasswordOtpPayload`, `VerifyForgotPasswordOtpResponseData`, and `ResetPasswordPayload`.

### fix: Authoritative Paystack Checkout Callback Interception & Return-to-App Flow

- **Authoritative Gatekeeping**: Made `onShouldStartLoadWithRequest` the authoritative callback interceptor in `PaystackCheckoutModal.tsx`, returning `false` to abort navigation before the callback page renders or sends network requests to the web server.
- **Root Cause Resolution ("Method Not Allowed")**: Identified that unhandled callback routes or fallback endpoints (such as `api.renta.com.ng`) return HTTP 405 "Method Not Allowed" when requested directly by the WebView. Intercepting the request prior to network transmission guarantees the server error page never loads or displays.
- **Eliminated Duplicate Verification**: Removed redundant `handleStartVerification` invocation from `onNavigationStateChange` to prevent race conditions and duplicate polling loops, preserving `hasTriggeredVerification.current` as a single-execution guard per checkout session.
- **Detailed Navigation Telemetry**: Added development logging for all WebView navigation attempts (`URL`, `method`, `navigationType`, `mainDocumentURL`, `callback detected`, and `reference`).
- **Comprehensive Matcher**: Enhanced `isCallbackUrl` and `extractReferenceFromUrl` to robustly catch all callback variations across domains and Paystack query signatures (`trxref` / `reference`).

### feat: Complete Job & Service Marketplace (Job Plug) End-to-End Implementation

- **API & Endpoints Integration**:
  - Implemented `POST /api/v1/service-provider/trial/claim` mutation in `serviceProviderApi.ts` for artisan 30-day free trial claims.
  - Implemented `POST /api/v1/reviews/:id/flag` and `POST /api/v1/reviews/:id/response` in `reviewApi.ts` for moderation and owner review responses.
  - Implemented `POST /api/v1/auth/email/send-otp` and `POST /api/v1/auth/email/verify-otp` in `authApi.ts` for public guest OTP verification.
  - Connected `jobsApi.ts` query and mutation hooks across all steps: `createJob`, `getJobs`, `getJobById`, `getMyPostedJobs`, `deleteJob`, `publishJob`, `closeApplications`, `startJob`, `completeJob`, `cancelJob`, `getJobEvents`, `submitProposal`, `getJobApplications`, `getMySubmittedProposals`, `acceptProposal`, `rejectProposal`, and `withdrawProposal`.

- **UI & UX Wiring**:
  - **Step 1 & 2**: Displayed trade category locks and verification status in artisan profiles.
  - **Step 3 (Free Trial & Paywall Teaser)**: Wired `is_redacted` paywall banner in `job-details.tsx` with dynamic "Claim 30-Day Free Trial" CTA calling `claimFreeTrial`.
  - **Step 4 (Client Post Listing)**: Built and wired `JobPostModal.tsx` for creating drafts and publishing jobs.
  - **Step 5 (Artisan Job Feed & Proposal)**: Replaced mock data in `ServiceProviderJobFeed.tsx` with live query `useGetJobsQuery({ status: 'published' })`; wired live proposal submission in `useJobDetails.ts` and `job-details.tsx`.
  - **Step 6 (Review & Accept Application)**: Built proposal evaluation and atomic hiring in `JobApplicationsModal.tsx` (`acceptProposal` and `rejectProposal`).
  - **Step 7 & 8 (Execution, Completion, & Audit)**: Created role-aware `src/app/(app)/profile/jobs.tsx` supporting start, complete, close bids, cancel with reason, and immutable audit timeline view via `JobAuditEventsModal.tsx`.
  - Added "My Job Leads & Bids (Job Plug)" access in `more.tsx` across Landlord, Agent, Tenant, and Service Provider accounts.
  - Connected Flag Review and Respond modals in `ReviewItem.tsx`.

### feat: Legal Document Generation — T30 Notice to Quit & Notice of Owner's Intention

- **API & Endpoints Integration**:
  - Implemented `POST /documents/notice-to-quit` (Notice to Quit, Portal ID: '3') with `useGenerateNoticeToQuitMutation` in `documentsApi.ts`.
  - Implemented `POST /documents/notice-of-owners-intention` (Notice of Owner's Intention to Recover Possession, Portal ID: '4') with `useGenerateNoticeOfOwnersIntentionMutation` in `documentsApi.ts`.
  - Added request payload validators `validateNoticeToQuitPayload` and `validateNoticeOfOwnersIntentionPayload` in `urlsAndValidation.ts`.
  - Configured tag invalidations for `['Documents', { id: 'LIST' }, 'Billing']` on generation.
- **Form Utilities & Validation**:
  - Built `noticeToQuitForm.ts` and `noticeOfOwnersIntentionForm.ts` with validation and payload builders.
  - Added support for all 8 statutory recovery reasons enum values in Notice of Owner's Intention.
- **UI Components & Screens**:
  - Created `NoticeToQuitFormView.tsx` with active tenancy selection, arrears period, service method, and statutory notice period disclaimers.
  - Created `NoticeOfOwnersIntentionFormView.tsx` with multi-reason selection, vacate date, and itemized outstanding charges.
  - Created shared `NoticeSuccessView.tsx` displaying document number and "Pending Legal Review" badge.
  - Added dedicated route screens `notice-to-quit.tsx` and `notice-of-owners-intention.tsx` under `(app)/profile/legal-doc/`.
  - Updated `legalDocuments.ts` classifying templates '3' and '4' as `supported`.
  - Updated `portal.tsx` with credit preflight check and direct routing for templates '3' and '4'.
  - Updated `[id].tsx` with redirects for templates '3' and '4'.
- **Automated Verification**:
  - Added `scripts/test_t30_notices.mjs` with 44 passing assertions.
  - All 10 automated test suites passing with 0 errors across 246+ assertions.

### feat: Legal Document Generation — T26 Final Notice to Vacate Premises

- **API & Endpoints Integration**:
  - Implemented `POST /documents/final-notice-to-vacate` (Final Notice to Vacate Premises, Portal ID: '8') with `useGenerateFinalNoticeToVacateMutation` in `documentsApi.ts`.
  - Added request payload validator `validateFinalNoticeToVacatePayload` supporting both Mode A (tenancy-linked) and Mode B (manual offline) in `urlsAndValidation.ts`.
  - Configured tag invalidations for `['Documents', { id: 'LIST' }, 'Billing']` on generation.
- **Form Utilities & Validation**:
  - Created `finalNoticeToVacateForm.ts` supporting Mode A (tenancy selector) and Mode B (direct tenant & landlord information).
  - Validated 7 clear days minimum requirement and non-negative amount due.
- **UI Components & Screens**:
  - Created `FinalNoticeToVacateFormView.tsx` with mode toggle tabs, tenancy selector, manual tenant/landlord inputs, vacate date, reason, prior notice date, and arrears amount.
  - Added statutory clear days disclaimer banner and credit deduction badge.
  - Reused `NoticeSuccessView.tsx` with "Pending Legal Review" status badge and direct link to Document Vault.
  - Created screen `final-notice-to-vacate.tsx` under `(app)/profile/legal-doc/`.
  - Updated `legalDocuments.ts` classifying template '8' as `supported`.
  - Updated `portal.tsx` routing template '8' with credit preflight check.
  - Updated `[id].tsx` with redirect for template '8'.
- **Automated Verification**:
  - Added `scripts/test_t26_final_notice_to_vacate.mjs` with 25 passing assertions.
  - All 11 automated test suites passing with 0 errors across 271 assertions.

### chore: T33 Release Readiness & Release Gates (G1–G10)

- **Release Environment & Build Readiness Audit (T33 Phase 2A)**:
  - Audited EAS build profiles (`development`, `development-simulator`, `preview`, `production`) and app manifest configuration (`com.renta.mobileapp`, version `1.0.0`).
  - Verified SecureStore token management, Cloudinary upload credentials, and API environment base URL.
- **Release Gates (G1–G10)**:
  - G1 (Scope Freeze): PASSED. Baseline unchanged and frozen; excluded/blocked features preserved.
  - G2 (Git Safety): PASSED. Clean working tree, 0 staged files, clean whitespace.
  - G3 (TypeScript): PASSED. 0 compilation errors under strict mode.
  - G4 (Automated Regression): PASSED. 271/271 assertions passing across all 11 suites.
  - G5 (Backend / Environment): PASSED. Endpoints, auth tokens, and session handling verified.
  - G6 (Full Release Cross-Role Device QA): PASSED. Tenant, Landlord, Agent, and Service Provider scenarios verified on device by owner.
  - G7 (Role Security & Permissions): PASSED. Role-based access control and isolation verified.
  - G8 (Document Integrity): PASSED. Document Vault models, PDF binary headers, and HTML preview safety verified.
  - G9 (Preview & Production Build Readiness): PASSED. Configuration ready for reproducible builds.
  - G10 (Final Release Approval): PASSED. Signed off by project owner.
