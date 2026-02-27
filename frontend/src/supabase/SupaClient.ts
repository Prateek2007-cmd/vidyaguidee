import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string || "https://placeholder.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string || "placeholder";

// Note: Supabase is no longer used. The app now uses SQLite backend with JWT auth.
// This client is kept for backward compatibility but is not actively used.

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

