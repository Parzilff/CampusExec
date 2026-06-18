import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'student' | 'client' | 'tertiary_admin';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  university?: string;
  matric_number?: string;
  business_name?: string;
  alias?: string;
  vnin_verified: boolean;
  wallet_balance: number;
  is_elite_scholar: boolean;
  elite_request_status: 'none' | 'pending' | 'approved' | 'rejected';
  elite_rejected_at?: string | null;
  gigs_completed: number;
  average_rating: number;
  created_at: string;
}

export interface Gig {
  id: string;
  client_id: string;
  title: string;
  description: string;
  category: string;
  location_area: string;
  budget: number;
  duration: string;
  skills_required: string[];
  status: 'open' | 'assigned' | 'completed' | 'cancelled';
  funded_in_escrow: boolean;
  anonymous_label: string;
  created_at: string;
}

export interface WalletTransaction {
  id: string;
  student_id: string;
  amount: number;
  type: 'credit' | 'debit' | 'withdrawal';
  description: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}
