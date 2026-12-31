import type { User, UserRole } from '@/data/dummyData';
const roles: UserRole[] = ['super_admin', 'branch_manager', 'field_staff', 'accountant', 'inventory_staff'];
export function resolveAccount(me: { id: string; email?: string; role?: string; branch_id?: string; first_name?: string; phone?: string }): User | null {
  if (!roles.includes(me.role as UserRole) || (me.role !== 'super_admin' && !me.branch_id)) return null;
  return { id: me.id, email: me.email || '', name: me.first_name || me.email || 'User', role: me.role as UserRole, branchId: me.branch_id || undefined, phone: me.phone || undefined };
}
