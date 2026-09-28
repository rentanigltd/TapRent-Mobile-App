# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
