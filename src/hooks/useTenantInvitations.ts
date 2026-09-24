import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export interface ApplicationItem {
  id: string;
  name: string;
  phone: string;
  property: string;
  status: 'Pending' | 'Verified' | 'Approved' | 'Declined';
  date: string;
}

const MOCK_APPLICATIONS: ApplicationItem[] = [
  {
    id: '1',
    name: 'Chinedu Okafor',
    phone: '0803 456 7890',
    property: 'Luxury 3 Bed Duplex, Lekki Phase 1',
    status: 'Verified',
    date: 'Yesterday, 4:30 PM',
  },
  {
    id: '2',
    name: 'Amina Bello',
    phone: '0812 345 6789',
    property: '2 Bedroom Apartment, Victoria Island',
    status: 'Pending',
    date: '16 Sep 2026',
  },
  {
    id: '3',
    name: 'Olumide Adebayo',
    phone: '0708 901 2345',
    property: 'Studio Apartment, Yaba',
    status: 'Approved',
    date: '10 Sep 2026',
  },
];

export function useTenantInvitations() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [inviteInput, setInviteInput] = useState('');
  const [applications, setApplications] = useState<ApplicationItem[]>(MOCK_APPLICATIONS);

  const handleSendInvite = () => {
    if (!inviteInput.trim()) {
      toast.error('Please enter an email address or phone number.');
      return;
    }

    modal.success({
      title: "Success",
      message: `Tenant invitation link sent to ${inviteInput}`,
    });
    setInviteInput('');
  };

  const handleUpdateStatus = (id: string, newStatus: 'Approved' | 'Declined') => {
    setApplications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    toast.info(`Application ${newStatus.toLowerCase()} successfully.`);
  };

  return {
    router,
    toast,
    inviteInput,
    setInviteInput,
    applications,
    handleSendInvite,
    handleUpdateStatus,
  };
}
