import { supabase } from '@/lib/backend';

export async function loginWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
  return data;
}

export async function fetchMe() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error('Please sign in again.');
  const [profile, assignment] = await Promise.all([
    supabase.from('profiles').select('full_name,phone').eq('user_id', user.id).maybeSingle(),
    supabase.from('user_roles').select('role,branch_id').eq('user_id', user.id).maybeSingle(),
  ]);
  if (assignment.error) throw new Error('Account access is not ready. Please try again later.');
  return { id: user.id, email: user.email, first_name: profile.data?.full_name, phone: profile.data?.phone, role: assignment.data?.role || null, branch_id: assignment.data?.branch_id || null };
}

export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/#/reset-password` });
  if (error) throw error;
}

export async function confirmPasswordReset(_uid: string, _token: string, password: string) {
  // Cloud validates the recovery session; Django uid/token links are not accepted.
  if (sessionStorage.getItem('farmiq.recovery') !== 'true') throw new Error('Open a valid password reset email first.');
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  sessionStorage.removeItem('farmiq.recovery');
  await supabase.auth.signOut();
}
