import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://hwpalcmhpgazqwtvendl.supabase.co";
const supabaseAnonKey = "sb_publishable_PYKox0fwGxUMmbvI-gzW2A_s935n0Kd";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
