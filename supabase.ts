import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  !supabaseUrl!.includes('YOUR_PROJECT_REF') &&
  !supabaseAnonKey!.includes('YOUR_SUPABASE_ANON_KEY');

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export async function fetchCampusProviders() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('providers')
    .select('*, services(*), time_slots(*), reviews(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createMpesaBooking(input: {
  studentId: string;
  providerId: string;
  serviceId: string;
  slotId: string;
  totalKsh: number;
  depositPaidKsh: number;
  mpesaRef: string;
  mpesaPhone: string;
}) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      student_id: input.studentId,
      provider_id: input.providerId,
      service_id: input.serviceId,
      slot_id: input.slotId,
      total_ksh: input.totalKsh,
      deposit_paid_ksh: input.depositPaidKsh,
      balance_due_ksh: Math.max(0, input.totalKsh - input.depositPaidKsh),
      mpesa_ref: input.mpesaRef,
      mpesa_phone: input.mpesaPhone,
      status: 'Confirmed',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
