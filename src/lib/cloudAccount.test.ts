import { expect, it } from 'vitest';
import { resolveAccount } from './cloudAccount';
it('never grants admin access when a role is missing or invalid', () => {
  expect(resolveAccount({ id: 'user' })).toBeNull();
  expect(resolveAccount({ id: 'user', role: 'admin' })).toBeNull();
});
it('requires a branch for every non-admin account', () => {
  for (const role of ['branch_manager', 'field_staff', 'accountant', 'inventory_staff']) expect(resolveAccount({ id: 'u', role })).toBeNull();
});
it('resolves assigned manager and admin accounts without changing their scope', () => {
  expect(resolveAccount({ id: 'u', role: 'branch_manager', branch_id: 'north' })?.branchId).toBe('north');
  expect(resolveAccount({ id: 'a', role: 'super_admin' })?.role).toBe('super_admin');
});
