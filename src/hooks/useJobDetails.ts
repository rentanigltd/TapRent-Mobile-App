import { useCreateConversationMutation } from '@/services/chatApi';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

export interface JobDetailsData {
  id: string;
  title: string;
  category: string;
  clientName: string;
  clientAvatar: string;
  clientRating: string;
  clientReviewsCount: number;
  memberSince: string;
  timeAgo: string;
  location: string;
  priceRange: string;
  scopeOfWork: string[];
  description: string;
}

const DEFAULT_JOB: JobDetailsData = {
  id: '1',
  title: 'Electrician Service Needed',
  category: 'Electrical Work',
  clientName: 'Kristin Cooper',
  clientAvatar: '',
  clientRating: '4.8 ★',
  clientReviewsCount: 14,
  memberSince: 'March 2024',
  timeAgo: '10m ago',
  location: 'Olorunsogo, Ibadan, Oyo State',
  priceRange: '₦7,000 - ₦10,000',
  scopeOfWork: [
    'Troubleshoot electrical fault in master bedroom & hallway',
    'Inspect and fix tripping main circuit breaker',
    'Replace 3 worn wall sockets and testing voltage stability',
    'Ensure all safety grounding connections are secure',
  ],
  description:
    'Looking for a certified and experienced electrician to resolve recurring power trips in a 3-bedroom apartment. Must bring standard diagnostic multimeter and replacement sockets.',
};

export function useJobDetails() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    clientName?: string;
    location?: string;
    priceRange?: string;
  }>();
  const { toast, modal } = useToast();

  const [job] = useState<JobDetailsData>({
    ...DEFAULT_JOB,
    id: params.id || DEFAULT_JOB.id,
    title: params.title || DEFAULT_JOB.title,
    clientName: params.clientName || DEFAULT_JOB.clientName,
    location: params.location || DEFAULT_JOB.location,
    priceRange: params.priceRange || DEFAULT_JOB.priceRange,
  });

  const [isApplied, setIsApplied] = useState<boolean>(false);
  const [appliedDate, setAppliedDate] = useState<string>('');
  const [proposedQuote, setProposedQuote] = useState<string>('');
  const [proposedNote, setProposedNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleApplySubmit = (quote: string, note: string) => {
    if (!quote.trim()) {
      toast.error('Please enter your estimated fee proposal.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const nowFormatted = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      setIsApplied(true);
      setAppliedDate(nowFormatted);
      setProposedQuote(quote);
      setProposedNote(note);
      setIsSubmitting(false);
      modal.success({
        title: "Success",
        message: `Application submitted to ${job.clientName}!`,
      });
    }, 600);
  };

  const handleRevokeApplication = () => {
    modal.error({
      title: 'Revoke Application',
      message: 'Are you sure you want to withdraw your proposal for this job?',
      confirmLabel: 'Withdraw',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        setIsApplied(false);
        setAppliedDate('');
        setProposedQuote('');
        setProposedNote('');
        toast.info('Application withdrawn successfully.');
      },
    });
  };

  const [createConversation] = useCreateConversationMutation();

  const handleChatWithClient = async () => {
    try {
      const response = await createConversation({
        recipient_id: job.id,
        context_type: 'service_request',
        context_id: job.id,
        initial_message: `Hello ${job.clientName}, I am interested in your ${job.title} job.`,
      }).unwrap();

      const convId = response?.data?.id || `chat_${job.id}`;
      router.push({
        pathname: '/(app)/message/details',
        params: {
          id: convId,
          userName: job.clientName,
          userAvatar: job.clientAvatar,
        },
      });
    } catch {
      router.push({
        pathname: '/(app)/message/details',
        params: {
          id: `chat_${job.id}`,
          userName: job.clientName,
          userAvatar: job.clientAvatar,
        },
      });
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    job,
    isApplied,
    appliedDate,
    proposedQuote,
    proposedNote,
    isSubmitting,
    handleApplySubmit,
    handleRevokeApplication,
    handleChatWithClient,
    handleGoBack,
  };
}
