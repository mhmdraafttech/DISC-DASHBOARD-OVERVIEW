import { createClient } from "@supabase/supabase-js";
import { supabaseKeys, supabaseUrl } from "@/const/const-keys";

export const mainSupabase = createClient(supabaseUrl, supabaseKeys);
