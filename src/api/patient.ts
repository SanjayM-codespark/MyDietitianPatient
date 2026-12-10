import { api } from './client';

/*
 * Every endpoint in "MyDietitian — Patient App API" (Postman collection),
 * with the response shapes from its saved examples.
 */

// ---------- shapes ----------

export type ApiGender = 'male' | 'female' | 'prefer_not_to_say';

export type ApiUser = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  profile_completed: boolean;
  profile: {
    date_of_birth: string | null; // YYYY-MM-DD
    gender: ApiGender | null;
    height_cm: number | null;
    weight_kg: number | null;
    conditions: string[];
    other_condition: string | null;
    goals: string[];
    food_preferences: string[];
    city: string | null;
    state: string | null;
    wallet_balance: number;
    plan_started_on: string | null; // YYYY-MM-DD
  };
};

export type SendOtpResponse = {
  message: string;
  contact: string;
  is_new_user: boolean;
  expires_in: number;
  debug_otp?: string;
};

export type VerifyOtpResponse = { token: string; token_type: string; user: ApiUser };

export type UpdateMeBody = Partial<{
  full_name: string;
  email: string;
  date_of_birth: string;
  gender: ApiGender;
  height: number;
  height_unit: 'cm' | 'ft';
  weight: number;
  weight_unit: 'kg' | 'lb';
  conditions: string[];
  other_condition: string | null;
  city: string | null;
  state: string | null;
  goals: string[];
  food_preferences: string[];
  complete: boolean;
}>;

export type ApiSpecialty = { id: string; name: string; icon: string; description: string };

export type ApiBanner = {
  id: number;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_link: string;
  image_url: string | null;
};

export type ApiDietitian = {
  id: string;
  name: string;
  role: string;
  years: number;
  rating: number;
  reviews: number;
  tags: string[];
  specialties: string[];
  price: number;
  fees: { video: string; chat: string; in_person: string };
  gender: 'male' | 'female';
  location: string;
  clinic: string | null;
  languages: string[];
  education: string | null;
  moh_license_no: string | null;
  consultations: string;
  consultations_count: number;
  cancellation_rate: number;
  about: string;
  avatar_url: string | null;
  photo_url: string | null;
  is_favourite: boolean;
};

export type ApiReview = {
  id: string;
  patient_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type ApiBookingStatus = 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'declined';

export type ApiBookingFile = {
  id: string;
  name: string;
  size_mb: number;
  mime: string;
  download_path: string;
  shared_at: string;
};

export type ApiBooking = {
  id: string;
  code: string;
  dietitian_id: string;
  dietitian_name: string;
  dietitian_role: string;
  dietitian_avatar_url: string | null;
  consultation_type: 'video' | 'chat' | 'in_person';
  status: ApiBookingStatus;
  tab: 'upcoming' | 'completed' | 'cancelled';
  start: string;
  previous_start: string | null;
  duration_mins: number;
  amount: number;
  payment: 'paid' | 'unpaid' | 'refunded';
  method: 'fpx' | 'card' | 'wallet' | null;
  area: string | null;
  notes: string | null;
  booked_at: string;
  can_cancel: boolean;
  can_review: boolean;
  has_review: boolean;
  // details only
  files?: ApiBookingFile[];
  review?: {
    overall: number;
    communication: number;
    professionalism: number;
    usefulness: number;
    comment: string | null;
    submitted_at: string;
  } | null;
  refund?: { amount: number; status: string; reason: string | null; requested_at: string } | null;
  cancel_reason?: string | null;
};

export type ApiPayment = {
  reference: string;
  amount: number;
  method: 'fpx' | 'card';
  sandbox: boolean;
  checkout_url: string | null;
};

export type ApiTransaction = {
  id: string;
  reference: string;
  type: 'wallet_topup' | 'refund' | 'booking_payment' | string;
  title: string;
  subtitle: string;
  date: string;
  amount: number;
  status: string;
};

export type ApiWallet = { balance: number; currency: string; transactions: ApiTransaction[] };

export type ApiProgressLog = {
  week: number;
  week_start: string;
  week_end: string;
  logged_at: string;
  body_fat: string;
  waist: string;
  weight: string;
  notes: string | null;
};

export type ApiProgress = {
  plan_started_on: string | null;
  current_week: number;
  logged_this_week: boolean;
  summary: {
    start_weight: string | null;
    current_weight: string | null;
    weight_change: number | null;
    waist_change: number | null;
    body_fat_change: number | null;
    weeks_logged: number;
  };
  logs: ApiProgressLog[];
};

export type ApiNotification = {
  id: string;
  kind: 'appointment' | 'document' | string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  booking_id: string | null;
};

export type ApiOptions = {
  health_conditions: string[];
  health_goals: string[];
  food_preferences: string[];
  genders: string[];
  expertise: string[];
  experience: string[];
  price: { min: number; max: number; step: number };
  payment_methods: string[];
  consultation_types: string[];
  daily_slots: string[];
  session_minutes: number;
  timezone: string;
  currency: string;
};

export type ApiSlotDay = {
  date: string; // YYYY-MM-DD (Asia/Kuala_Lumpur)
  available_count: number;
  slots: { time: string; start: string; available: boolean }[];
};

export type ApiPage = { slug: string; title: string; body: string; version: number; updated_at: string };

export type ApiArticle = {
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  cover_url: string | null;
  published_at: string;
};

export type ApiTicket = {
  id: string;
  code: string;
  subject: string;
  category: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ApiTicketMessage = { body: string; from_support: boolean; author: string; at: string };

export type Paged<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page?: number; total: number };
};

export type DietitianQuery = {
  search?: string;
  expertise?: string[];
  gender?: 'any' | 'male' | 'female';
  price_min?: number;
  price_max?: number;
  experience?: string;
  sort?: 'recommended' | 'rating' | 'price_low' | 'price_high' | 'experience';
  page?: number;
  per_page?: number;
};

export type CreateBookingBody = {
  dietitian_id: string;
  start: string;
  area: string;
  notes?: string;
  payment_method: 'fpx' | 'card' | 'wallet';
  consultation_type?: 'video' | 'chat' | 'in_person';
};

export type ReviewBody = {
  overall: number;
  communication: number;
  professionalism: number;
  usefulness: number;
  comment?: string;
};

// ---------- 1. Auth ----------

export const sendOtp = (contact: string) => api.post<SendOtpResponse>('/auth/send-otp', { contact });
export const resendOtp = (contact: string) => api.post<SendOtpResponse>('/auth/resend-otp', { contact });
export const verifyOtp = (contact: string, otp: string, deviceName: string) =>
  api.post<VerifyOtpResponse>('/auth/verify-otp', { contact, otp, device_name: deviceName });
export const logout = () => api.post<{ ok: boolean }>('/auth/logout');

// ---------- 2. Profile & onboarding ----------

export const getMe = () => api.get<{ user: ApiUser }>('/me');
export const updateMe = (body: UpdateMeBody) => api.put<{ user: ApiUser }>('/me', body);
export function uploadAvatar(file: { uri: string; name: string; type: string }) {
  const form = new FormData();
  form.append('avatar', file as unknown as Blob);
  return api.upload<{ user: ApiUser }>('/me/avatar', form);
}

// ---------- 3. Home & content ----------

export type ApiHome = {
  user: { name: string; avatar_url: string | null };
  unread_notifications: number;
  banners: ApiBanner[];
  specialties: ApiSpecialty[];
  top_dietitians: ApiDietitian[];
  upcoming_booking: ApiBooking | null;
};

export const getHome = () => api.get<ApiHome>('/home');
export const getSpecialties = () => api.get<{ data: ApiSpecialty[] }>('/specialties');
export const getBanners = () => api.get<{ data: ApiBanner[] }>('/banners');
export const getOptions = () => api.get<ApiOptions>('/options');
/** slugs: privacy-policy, terms-and-conditions, refund-policy */
export const getPage = (slug: string) => api.get<{ page: ApiPage }>(`/pages/${slug}`);
export const getArticles = (specialty?: string) => api.get<Paged<ApiArticle>>('/articles', { specialty });
export const getArticle = (slug: string) => api.get<{ article: ApiArticle }>(`/articles/${slug}`);

// ---------- 4. Dietitians ----------

export const listDietitians = ({ expertise, ...q }: DietitianQuery = {}) =>
  api.get<Paged<ApiDietitian>>('/dietitians', { ...q, 'expertise[]': expertise });
export const getDietitianDetails = (id: string) =>
  api.get<{ dietitian: ApiDietitian; recent_reviews: ApiReview[] }>(`/dietitians/${id}`);
export const getDietitianReviews = (id: string, page = 1) =>
  api.get<Paged<ApiReview>>(`/dietitians/${id}/reviews`, { page });
/** from: YYYY-MM-DD, days: max 30 */
export const getDietitianSlots = (id: string, from: string, days: number) =>
  api.get<{ timezone: string; session_minutes: number; days: ApiSlotDay[] }>(`/dietitians/${id}/slots`, {
    from,
    days,
  });
export const compareDietitians = (ids: string[]) =>
  api.get<{ data: ApiDietitian[] }>('/dietitians/compare', { 'ids[]': ids });

// ---------- 5. Favourites ----------

export const listFavourites = () => api.get<{ data: ApiDietitian[] }>('/favourites');
export const addFavourite = (id: string) => api.post<{ is_favourite: boolean }>(`/favourites/${id}`);
export const removeFavourite = (id: string) => api.delete<{ is_favourite: boolean }>(`/favourites/${id}`);

// ---------- 6. Bookings ----------

export const listBookings = (tab?: 'upcoming' | 'completed' | 'cancelled') =>
  api.get<{ data: ApiBooking[] }>('/bookings', { tab });
export const createBooking = (body: CreateBookingBody) =>
  api.post<{ booking: ApiBooking; payment: ApiPayment | null }>('/bookings', body);
export const getBookingDetails = (id: string) => api.get<{ booking: ApiBooking }>(`/bookings/${id}`);
export const payBooking = (id: string, reference: string, gatewayRef: string) =>
  api.post<{ booking: ApiBooking }>(`/bookings/${id}/pay`, { reference, gateway_ref: gatewayRef });
export const cancelBooking = (id: string, reason: string) =>
  api.post<{ booking: ApiBooking }>(`/bookings/${id}/cancel`, { reason });
export const completeBooking = (id: string) => api.post<{ booking: ApiBooking }>(`/bookings/${id}/complete`);
export const reviewBooking = (id: string, body: ReviewBody) =>
  api.post<{ booking: ApiBooking }>(`/bookings/${id}/review`, body);
/** Binary download — use the file's `download_path` with the bearer token. */
export const bookingFilePath = (bookingId: string, fileId: string) => `/bookings/${bookingId}/files/${fileId}`;

// ---------- 7. Wallet & payments ----------

export const getWallet = () => api.get<ApiWallet>('/wallet');
export const getPayments = (page = 1) => api.get<Paged<ApiTransaction>>('/payments', { page });
export const topUpWallet = (amount: number, method: 'fpx' | 'card') =>
  api.post<{ payment: ApiPayment }>('/wallet/top-up', { amount, method });
export const confirmTopUp = (reference: string, gatewayRef: string) =>
  api.post<ApiWallet>('/wallet/top-up/confirm', { reference, gateway_ref: gatewayRef });

// ---------- 8. Progress log ----------

export const getProgress = () => api.get<ApiProgress>('/progress');
export const getProgressWeek = (week: number) =>
  api.get<{ log: ApiProgressLog; previous: ApiProgressLog | null }>(`/progress/${week}`);
export const saveProgress = (body: { body_fat: number; waist: number; weight: number; notes?: string }) =>
  api.post<{ log: ApiProgressLog }>('/progress', body);

// ---------- 9. Notifications ----------

export const listNotifications = () => api.get<{ unread_count: number; data: ApiNotification[] }>('/notifications');
export const markNotificationRead = (id: string) =>
  api.post<{ notification: ApiNotification }>(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.post<{ ok: boolean; unread_count: number }>('/notifications/read-all');

// ---------- 10. Help & support ----------

export const listTickets = () => api.get<{ support_email: string; data: ApiTicket[] }>('/support/tickets');
export const createTicket = (body: { subject: string; category: string; message: string; booking_id?: string }) =>
  api.post<{ ticket: ApiTicket }>('/support/tickets', body);
export const getTicket = (id: string) =>
  api.get<{ ticket: ApiTicket; messages: ApiTicketMessage[] }>(`/support/tickets/${id}`);
export const replyTicket = (id: string, message: string) =>
  api.post<{ ticket: ApiTicket; messages: ApiTicketMessage[] }>(`/support/tickets/${id}/reply`, { message });
