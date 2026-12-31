import { describe, it, expect, vi, beforeEach } from 'vitest';
import { canSchedule, validEvent, resourceMatchesBranch, saveEvent, type EventDraft } from './farmCalendar';
const mock = vi.hoisted(() => { const q: any = {}; for (const method of ['insert','update','select','eq']) q[method] = vi.fn(() => q); q.single = vi.fn(); return { q, from: vi.fn(() => q) }; });
vi.mock('@/lib/backend', () => ({ supabase: { from: mock.from } }));
const draft: EventDraft = { branch_id: 'north', title: 'Plant maize', kind: 'planting', scheduled_date: '2026-11-20', status: 'scheduled', notes: '', asset: null, inventory_item: null };
describe('farm scheduling rules', () => {
  beforeEach(() => vi.clearAllMocks());
  it('allows assigned branch managers', () => expect(canSchedule('branch_manager', 'north')).toBe(true));
  it('denies managers without a branch', () => expect(canSchedule('branch_manager')).toBe(false));
  it('denies staff', () => expect(canSchedule('field_staff', 'north')).toBe(false));
  it('allows administrator oversight', () => expect(canSchedule('super_admin')).toBe(true));
  it('accepts planting, harvesting and maintenance dates', () => {
    for (const kind of ['planting', 'harvesting', 'maintenance'] as const) expect(validEvent({ ...draft, kind })).toBe(true);
    expect(validEvent({ ...draft, kind: 'other' as EventDraft['kind'] })).toBe(false);
  });
  it('rejects resources from another branch', () => expect(resourceMatchesBranch({ id: 'tractor', name: 'Tractor', branch_id: 'south' }, 'north')).toBe(false));
  it('sends linked assets and inventory when saving', async () => {
    mock.q.single.mockResolvedValue({ data: { id: 'event-1' }, error: null });
    await saveEvent({ ...draft, asset: 'tractor', inventory_item: 'seed' });
    expect(mock.from).toHaveBeenCalledWith('farm_calendar_events');
    expect(mock.q.insert).toHaveBeenCalledWith({ ...draft, asset: 'tractor', inventory_item: 'seed' });
  });
});