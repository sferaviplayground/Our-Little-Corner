/**
 * Security Rule Verification Harness for Our Little Corner.
 * Designed to run against the Firestore Emulator with @firebase/rules-unit-testing
 * to verify all "Dirty Dozen" payloads fail with PERMISSION_DENIED.
 */

export interface DirtyDozenScenario {
  name: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenScenario[] = [
  {
    name: '1. Unauthenticated read on items',
    auth: null,
    operation: 'get',
    path: 'items/item_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Verified third-party email rejected',
    auth: { uid: 'outsider', email: 'stranger@gmail.com', email_verified: true },
    operation: 'list',
    path: 'items',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified spoofed partner email rejected',
    auth: { uid: 'spoof', email: 'djcobrica@gmail.com', email_verified: false },
    operation: 'get',
    path: 'items/item_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow field injection on item create',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_shadow',
    payload: { isAdmin: true, title: 'Hack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Identity spoofing (createdBy mismatch)',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_spoof',
    payload: { createdBy: 'u2', title: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Client-forged createdAt timestamp',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_time',
    payload: { createdBy: 'u1', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Mutating immutable createdBy on update',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'update',
    path: 'items/item_1',
    payload: { createdBy: 'u2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. XSS javascript: URL scheme rejected',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_xss',
    payload: { url: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Oversized base64 thumbnail (>500KB) rejected',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_big',
    payload: { thumbnailBase64: 'x'.repeat(500001) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Invalid category enum rejected',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/item_cat',
    payload: { category: 'unauthorized_board' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Orphaned comment on missing item rejected',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'items/missing_item/comments/c1',
    payload: { authorUid: 'u1', authorName: 'Partner', text: 'Orphan' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Arbitrary settings document ID rejected',
    auth: { uid: 'u1', email: 'djcobrica@gmail.com', email_verified: true },
    operation: 'create',
    path: 'settings/not_couple',
    payload: { partner1Name: 'A', partner2Name: 'B' },
    expected: 'PERMISSION_DENIED',
  },
];
