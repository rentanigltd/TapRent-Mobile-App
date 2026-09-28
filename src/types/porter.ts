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

export interface PorterLeaseSummary {
  hasActiveLease: boolean;
  propertyTitle?: string;
  propertyAddress?: string;
  propertyImage?: string;
  startDate?: string;
  endDate?: string;
  daysRemaining?: number;
  rentAmount?: string;
  paymentFrequency?: string;
  paymentStatus?: 'Paid' | 'Due Soon' | 'Overdue';
  landlordId?: string;
  landlordName?: string;
  landlordPhone?: string;
  landlordEmail?: string;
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
  applicationsCount: number;
  pendingInspections: number;
  estimatedCommission: string;
}
