import { useEffect, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_EXPENSES,
  INITIAL_LOOK_GOALS,
  INITIAL_STUDIO_PROFILE,
  SAMPLE_PROVIDERS,
} from '../data/sampleData';
import {
  AppMode,
  BeauticianStudioProfile,
  BeautyProvider,
  BookingRecord,
  BudgetExpense,
  CampusName,
  LookGoal,
  PhoneTab,
  ProviderService,
  ServiceCategory,
  StudioTab,
} from '../types/beauty';

const STORAGE_KEY = 'nywele_ngozi_state_v1';

interface PersistedState {
  providers: BeautyProvider[];
  bookings: BookingRecord[];
  expenses: BudgetExpense[];
  goals: LookGoal[];
  savedProviderIds: string[];
  studentHostel: string;
  studentCampus: CampusName;
  mpesaPhone: string;
  studioProfile: BeauticianStudioProfile;
}

const DEFAULT_PERSISTED: PersistedState = {
  providers: SAMPLE_PROVIDERS,
  bookings: INITIAL_BOOKINGS,
  expenses: INITIAL_EXPENSES,
  goals: INITIAL_LOOK_GOALS,
  savedProviderIds: ['prov-wanjiku', 'prov-achieng'],
  studentHostel: 'Mamlaka Hall, Room B14',
  studentCampus: 'UoN Main & Mamlaka',
  mpesaPhone: '0712 345 678',
  studioProfile: INITIAL_STUDIO_PROFILE,
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_PERSISTED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      providers: parsed.providers?.length ? parsed.providers : SAMPLE_PROVIDERS,
      bookings: parsed.bookings ?? INITIAL_BOOKINGS,
      expenses: parsed.expenses ?? INITIAL_EXPENSES,
      goals: parsed.goals?.length ? parsed.goals : INITIAL_LOOK_GOALS,
      savedProviderIds: parsed.savedProviderIds ?? DEFAULT_PERSISTED.savedProviderIds,
      studentHostel: parsed.studentHostel ?? DEFAULT_PERSISTED.studentHostel,
      studentCampus: parsed.studentCampus ?? DEFAULT_PERSISTED.studentCampus,
      mpesaPhone: parsed.mpesaPhone ?? DEFAULT_PERSISTED.mpesaPhone,
      studioProfile: parsed.studioProfile ?? INITIAL_STUDIO_PROFILE,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function generateMpesaRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 7; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SLK${suffix}`;
}

export function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString('en-KE')}`;
}

export function useBeautyStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  // Transient UI navigation state shared between Web landing & Phone preview
  const [appMode, setAppMode] = useState<AppMode>('student');
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('explore');
  const [studioTab, setStudioTab] = useState<StudioTab>('calendar');
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [campusFilter, setCampusFilter] = useState<'All' | CampusName>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ServiceCategory>('All');
  const [fullAppOpen, setFullAppOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  const totalSpentThisMonth = state.expenses.reduce((sum, item) => sum + item.amountKsh, 0);

  const spendByCategory = state.expenses.reduce<Record<ServiceCategory, number>>(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amountKsh;
      return acc;
    },
    { Braids: 0, Nails: 0, Makeup: 0, Skincare: 0 }
  );

  const toggleSaveProvider = (providerId: string) => {
    setState((prev) => {
      const exists = prev.savedProviderIds.includes(providerId);
      return {
        ...prev,
        savedProviderIds: exists
          ? prev.savedProviderIds.filter((id) => id !== providerId)
          : [...prev.savedProviderIds, providerId],
      };
    });
  };

  const confirmBookingWithMpesa = (params: {
    providerId: string;
    serviceId: string;
    slotId: string;
    mpesaPhone: string;
  }): BookingRecord | null => {
    const provider = state.providers.find((p) => p.id === params.providerId);
    if (!provider) return null;
    const service = provider.services.find((s) => s.id === params.serviceId);
    const slot = provider.slots.find((sl) => sl.id === params.slotId);
    if (!service || !slot) return null;

    const mpesaRef = generateMpesaRef();
    const newBooking: BookingRecord = {
      id: `bk-${Date.now()}`,
      providerId: provider.id,
      providerName: provider.name,
      providerImage: provider.coverImage,
      hostelProximity: provider.hostelProximity,
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      dayLabel: slot.dayLabel,
      timeLabel: slot.timeLabel,
      totalKsh: service.priceKsh,
      depositPaidKsh: service.depositKsh,
      balanceDueKsh: Math.max(0, service.priceKsh - service.depositKsh),
      mpesaRef,
      mpesaPhone: params.mpesaPhone,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      reviewed: false,
    };

    const newExpense: BudgetExpense = {
      id: `exp-${Date.now()}`,
      category: service.category,
      title: `${service.name} deposit · ${provider.name}`,
      amountKsh: service.depositKsh,
      dateLabel: 'Today',
      mpesaRef,
    };

    setState((prev) => ({
      ...prev,
      mpesaPhone: params.mpesaPhone,
      bookings: [newBooking, ...prev.bookings],
      expenses: [newExpense, ...prev.expenses],
      providers: prev.providers.map((p) =>
        p.id !== provider.id
          ? p
          : {
              ...p,
              slots: p.slots.map((sl) =>
                sl.id === slot.id ? { ...sl, available: false } : sl
              ),
            }
      ),
      studioProfile:
        prev.studioProfile.providerId === provider.id
          ? {
              ...prev.studioProfile,
              weeklyDepositsKsh: prev.studioProfile.weeklyDepositsKsh + service.depositKsh,
              monthlyEarningsKsh: prev.studioProfile.monthlyEarningsKsh + service.depositKsh,
            }
          : prev.studioProfile,
    }));

    return newBooking;
  };

  const updateBookingStatus = (bookingId: string, status: BookingRecord['status']) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((bk) => (bk.id === bookingId ? { ...bk, status } : bk)),
    }));
  };

  const submitStudentReview = (params: {
    bookingId: string;
    providerId: string;
    rating: number;
    comment: string;
    serviceName: string;
  }) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((bk) =>
        bk.id === params.bookingId ? { ...bk, reviewed: true } : bk
      ),
      providers: prev.providers.map((p) => {
        if (p.id !== params.providerId) return p;
        const newCount = p.reviewCount + 1;
        const newRating = Number(
          (((p.rating * p.reviewCount) + params.rating) / newCount).toFixed(1)
        );
        return {
          ...p,
          rating: newRating,
          reviewCount: newCount,
          reviews: [
            {
              id: `rev-${Date.now()}`,
              authorName: 'You (Verified Student)',
              campusTag: prev.studentCampus,
              rating: params.rating,
              dateLabel: 'Just now',
              serviceName: params.serviceName,
              comment: params.comment,
            },
            ...p.reviews,
          ],
        };
      }),
    }));
  };

  const topUpLookGoal = (goalId: string, amountKsh: number) => {
    if (amountKsh <= 0) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, savedKsh: Math.min(g.targetKsh * 2, g.savedKsh + amountKsh) }
          : g
      ),
    }));
  };

  const addLookGoal = (params: {
    title: string;
    targetKsh: number;
    category: ServiceCategory;
    targetDateLabel: string;
  }) => {
    const newGoal: LookGoal = {
      id: `goal-${Date.now()}`,
      title: params.title,
      savedKsh: 0,
      targetKsh: params.targetKsh,
      targetDateLabel: params.targetDateLabel,
      category: params.category,
    };
    setState((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
  };

  const toggleStudioSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((p) =>
        p.id !== prev.studioProfile.providerId
          ? p
          : {
              ...p,
              slots: p.slots.map((sl) =>
                sl.id === slotId ? { ...sl, available: !sl.available } : sl
              ),
            }
      ),
    }));
  };

  const addStudioService = (service: Omit<ProviderService, 'id'>) => {
    const newService: ProviderService = {
      ...service,
      id: `srv-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((p) =>
        p.id !== prev.studioProfile.providerId
          ? p
          : { ...p, services: [newService, ...p.services] }
      ),
    }));
  };

  const replyToReview = (reviewId: string, replyText: string) => {
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((p) =>
        p.id !== prev.studioProfile.providerId
          ? p
          : {
              ...p,
              reviews: p.reviews.map((r) =>
                r.id === reviewId ? { ...r, providerReply: replyText } : r
              ),
            }
      ),
    }));
  };

  const createBeauticianProfile = (params: {
    ownerName: string;
    studioName: string;
    campus: CampusName;
    hostelProximity: string;
    primaryCategory: ServiceCategory;
    mpesaPhone: string;
    firstServiceName: string;
    firstServicePrice: number;
    firstServiceDeposit: number;
  }) => {
    const coverByCategory: Record<ServiceCategory, string> = {
      Braids: '/src/assets/images/provider_braids_studio_1797271611525.jpg',
      Nails: '/src/assets/images/provider_nails_art_1797271614121.jpg',
      Makeup: '/src/assets/images/provider_makeup_glam_1797271611846.jpg',
      Skincare: '/src/assets/images/provider_skincare_facial_1797271613524.jpg',
    };

    const newProviderId = `prov-custom-${Date.now()}`;
    const handleBase = params.studioName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const newProvider: BeautyProvider = {
      id: newProviderId,
      name: params.studioName,
      handle: `@${handleBase || 'studio'}.ke`,
      primaryCategory: params.primaryCategory,
      campus: params.campus,
      hostelProximity: params.hostelProximity,
      rating: 5.0,
      reviewCount: 1,
      verifiedStudent: true,
      coverImage: coverByCategory[params.primaryCategory],
      galleryImages: [coverByCategory[params.primaryCategory]],
      bio: `Run by ${params.ownerName}. Clean campus studio ${params.hostelProximity.toLowerCase()} with instant M-Pesa slot deposits.`,
      mpesaTill: params.mpesaPhone,
      services: [
        {
          id: `srv-custom-${Date.now()}`,
          name: params.firstServiceName,
          category: params.primaryCategory,
          duration: '1h 30m',
          priceKsh: params.firstServicePrice,
          depositKsh: params.firstServiceDeposit,
          description: 'Opening campus special. Deposit goes directly to your M-Pesa.',
        },
      ],
      slots: [
        { id: `sl-c1-${Date.now()}`, dayLabel: 'Today', timeLabel: '2:00 PM', available: true },
        { id: `sl-c2-${Date.now()}`, dayLabel: 'Tomorrow', timeLabel: '10:00 AM', available: true },
        { id: `sl-c3-${Date.now()}`, dayLabel: 'Tomorrow', timeLabel: '3:30 PM', available: true },
        { id: `sl-c4-${Date.now()}`, dayLabel: 'Sat', timeLabel: '11:00 AM', available: true },
      ],
      reviews: [
        {
          id: `rev-c1-${Date.now()}`,
          authorName: 'Campus Verification',
          campusTag: params.campus,
          rating: 5,
          dateLabel: 'Today',
          serviceName: params.firstServiceName,
          comment: 'Profile verified and ready to accept M-Pesa booking deposits.',
        },
      ],
    };

    const newStudioProfile: BeauticianStudioProfile = {
      providerId: newProviderId,
      ownerName: params.ownerName,
      studioName: params.studioName,
      campus: params.campus,
      hostelProximity: params.hostelProximity,
      primaryCategory: params.primaryCategory,
      mpesaPhone: params.mpesaPhone,
      bio: newProvider.bio,
      weeklyDepositsKsh: 0,
      monthlyEarningsKsh: 0,
    };

    setState((prev) => ({
      ...prev,
      providers: [newProvider, ...prev.providers],
      studioProfile: newStudioProfile,
    }));

    setAppMode('beautician');
    setStudioTab('calendar');
    setSelectedProviderId(null);
  };

  const openProviderInPhone = (providerId: string) => {
    setAppMode('student');
    setPhoneTab('explore');
    setSelectedProviderId(providerId);
  };

  const resetDemoData = () => {
    setState(DEFAULT_PERSISTED);
    setSelectedProviderId(null);
    setAppMode('student');
    setPhoneTab('explore');
    setCampusFilter('All');
    setCategoryFilter('All');
  };

  return {
    state,
    totalSpentThisMonth,
    spendByCategory,
    appMode,
    setAppMode,
    phoneTab,
    setPhoneTab,
    studioTab,
    setStudioTab,
    selectedProviderId,
    setSelectedProviderId,
    campusFilter,
    setCampusFilter,
    categoryFilter,
    setCategoryFilter,
    fullAppOpen,
    setFullAppOpen,
    toggleSaveProvider,
    confirmBookingWithMpesa,
    updateBookingStatus,
    submitStudentReview,
    topUpLookGoal,
    addLookGoal,
    toggleStudioSlot,
    addStudioService,
    replyToReview,
    createBeauticianProfile,
    openProviderInPhone,
    resetDemoData,
  };
}

export type BeautyStore = ReturnType<typeof useBeautyStore>;
