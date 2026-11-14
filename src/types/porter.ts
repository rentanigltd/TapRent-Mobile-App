export interface MaintenanceTicket {
  id: string;
  trade: string;
  tradeLabel: string;
  urgency: 'normal' | 'urgent' | 'emergency';
  description: string;
  address?: string;
  contactPhone?: string;
  photos: string[];
  status: 'submitted' | 'in_progress' | 'resolved';
  createdAt: string;
  updatedAt?: string;
  assignedArtisan?: {
    name: string;
    phone: string;
    avatar?: string;
    trade: string;
  };
  conversationId?: string;
}

export type VerifiedPaymentStatusCode =
  | 'unavailable'
  | 'paid'
  | 'unpaid'
  | 'overdue'
  | 'partially_paid'
  | 'pending_payment';

export interface PorterLeaseSummary {
  hasActiveLease: boolean;
  tenancyId?: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyAddress?: string;
  propertyImage?: string;
  startDate?: string;
  endDate?: string;
  startDateDisplay?: string;
  endDateDisplay?: string;
  daysRemaining?: number | null;
  leaseCountdownLabel?: string;
  rentAmount?: string;
  rentAmountNumber?: number | null;
  cautionFee?: number | null;
  serviceCharge?: number | null;
  paymentFrequency?: string;
  tenancyStatus?: string;
  tenancyStatusLabel?: string;
  isPaymentVerified?: boolean;
  paymentStatusCode?: VerifiedPaymentStatusCode;
  paymentStatus?: string;
  paymentStatusShort?: string;
  landlordId?: string;
  landlordName?: string;
  landlordPhone?: string | null;
  landlordEmail?: string | null;
}

export interface LandlordMetricsSummary {
  totalProperties: number;
  activeTenancies: number;
  occupancyRate: number; // e.g. 75 (%)
  totalRevenue: number;
  pendingApplications: number;
  recentActivities: Array<{
    id: string;
    description: string;
    createdAt: string;
  }>;
}

export interface AgentMetricsSummary {
  listingsCount: number;
  activeTenancies?: number;
  applicationsCount: number;
  pendingInspections: number;
  estimatedCommission: string;
}
