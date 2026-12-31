// Compatibility export: every module uses the single generated Cloud client.
import { supabase as cloud } from '@/integrations/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
// Dynamic module table names remain compatible while Cloud regenerates its schema types.
export const supabase: SupabaseClient = cloud;
export const backend = supabase;
export interface Result<T = any> { data: T | null; error: { message: string } | null }
