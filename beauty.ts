export type ServiceCategory = 'Braids' | 'Nails' | 'Makeup' | 'Skincare';

export type CampusName =
  | 'UoN Main & Mamlaka'
  | 'KU Kahawa & KM'
  | 'JKUAT Juja Gate C'
  | 'Strathmore & Madaraka';

export interface ProviderService {
  id: string;
  name: string;
  category: ServiceCategory;
  duration: string;
  priceKsh: number;
  depositKsh: number;
  description: string;
}

export interface StudentReview {
  id: string;
  authorName: string;
  campusTag: string;
  rating: number;
  dateLabel: string;
  serviceName: string;
  comment: string;
  providerReply?: string;
}

export interface TimeSlot {
  id: string;
  dayLabel: string;
  timeLabel: string;
  available: boolean;
}

export interface BeautyProvider {
  id: string;
  name: string;
  handle: string;
  primaryCategory: ServiceCategory;
  campus: CampusName;
  hostelProximity: string;
  rating: number;
  reviewCount: number;
  coverImage: string;
  galleryImages: string[];
  bio: string;
  mpesaTill: string;
  services: ProviderService[];
  slots: TimeSlot[];
  reviews: StudentReview[];
  verifiedStudent: boolean;
}

export interface BookingRecord {
  id: string;
  providerId: string;
  providerName: string;
  providerImage: string;
  hostelProximity: string;
  serviceId: string;
  serviceName: string;
  category: ServiceCategory;
  dayLabel: string;
  timeLabel: string;
  totalKsh: number;
  depositPaidKsh: number;
  balanceDueKsh: number;
  mpesaRef: string;
  mpesaPhone: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
  reviewed?: boolean;
}

export interface BudgetExpense {
  id: string;
  category: ServiceCategory;
  title: string;
  amountKsh: number;
  dateLabel: string;
  mpesaRef?: string;
}

export interface LookGoal {
  id: string;
  title: string;
  savedKsh: number;
  targetKsh: number;
  targetDateLabel: string;
  category: ServiceCategory;
}

export type AppMode = 'student' | 'beautician';
export type PhoneTab = 'explore' | 'bookings' | 'budget' | 'profile';
export type StudioTab = 'calendar' | 'services' | 'reviews' | 'earnings';

export interface BeauticianStudioProfile {
  providerId: string;
  ownerName: string;
  studioName: string;
  campus: CampusName;
  hostelProximity: string;
  primaryCategory: ServiceCategory;
  mpesaPhone: string;
  bio: string;
  weeklyDepositsKsh: number;
  monthlyEarningsKsh: number;
}
