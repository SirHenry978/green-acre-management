import { supabase } from '@/lib/backend';

export const eventKinds = ['planting', 'harvesting', 'maintenance'] as const;
export type EventKind = typeof eventKinds[number];
export interface FarmEvent {
  id: string; branch_id: string; title: string; kind: EventKind; scheduled_date: string;
  status: 'scheduled' | 'completed' | 'cancelled'; notes: string;
  asset: string | null; inventory_item: string | null;
  asset_name?: string; inventory_name?: string; branch_name?: string;
}
export type EventDraft = Omit<FarmEvent, 'id' | 'asset_name' | 'inventory_name' | 'branch_name'>;
export interface CalendarResource { id: string; name: string; branch_id: string }
export const canSchedule = (role?: string, branchId?: string) => role === 'super_admin' || (role === 'branch_manager' && Boolean(branchId));
export function validEvent(event: EventDraft) {
  return Boolean(event.branch_id && event.title.trim() && event.title.length <= 160 && eventKinds.includes(event.kind) && /^\d{4}-\d{2}-\d{2}$/.test(event.scheduled_date));
}
export const resourceMatchesBranch = (resource: CalendarResource, branchId: string) => resource.branch_id === branchId;
export async function listEvents(branchId?: string): Promise<FarmEvent[]> {
  let query = supabase.from('farm_calendar_events').select('*').order('scheduled_date').order('id');
  if (branchId) query = query.eq('branch_id', branchId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}
export async function saveEvent(event: EventDraft, id?: string): Promise<FarmEvent> {
  if (!validEvent(event)) throw new Error('Enter a title, branch and valid date.');
  const values = { ...event, title: event.title.trim() };
  const query = id ? supabase.from('farm_calendar_events').update(values).eq('id', id) : supabase.from('farm_calendar_events').insert(values);
  const { data, error } = await query.select().single();
  if (error) throw error;
  return data;
}
export async function deleteEvent(event: FarmEvent) {
  const { data, error } = await supabase.from('farm_calendar_events').delete().eq('id', event.id).eq('branch_id', event.branch_id).select('id');
  if (error || !data?.length) throw new Error('Could not delete this event.');
}
export async function calendarBranches(): Promise<{id: string; name: string}[]> {
  const { data, error } = await supabase.from('branches').select('id,name').order('name').order('id');
  if (error) throw error;
  return data || [];
}
export async function calendarResources(table: 'assets' | 'inventory_items', branchId: string): Promise<CalendarResource[]> {
  const { data, error } = await supabase.from(table).select('id,name,branch_id').eq('branch_id', branchId).order('name').order('id');
  if (error) throw error;
  return data || [];
}
