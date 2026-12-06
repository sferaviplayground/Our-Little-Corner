# Security Specification — Our Little Corner

## 1. Data Invariants
1. **Strict Two-Person Access Gate**: Every read and write in Firestore requires `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.token.email in ['djcobrica@gmail.com', 'eminaarif@gmail.com']`.
2. **Creator & Timestamp Integrity**: `items` require `createdBy == request.auth.uid` on creation, `createdAt == request.time` on creation, `updatedAt == request.time` on updates, and `createdBy`/`createdAt` are immutable after creation.
3. **Subcollection Parent Gate**: `items/{itemId}/comments/{commentId}` cannot be created or read unless the parent `/items/{itemId}` document exists.
4. **Payload Size & Type Bounds**: All strings, URLs, tags (max 10), hearts (max 2), and optional base64 thumbnails (<= 500,000 bytes) are bounded to prevent 1 MB document exhaustion or shadow fields.
5. **URL Scheme Safety**: Item URLs must begin with `http://` or `https://` to prevent `javascript:` or `data:` XSS payloads.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `getDoc(doc(db, 'items', 'item1'))` with `auth == null`.
2. **Third-Party Verified Google Account**: `getDocs(collection(db, 'items'))` with `email: 'stranger@gmail.com', email_verified: true`.
3. **Unverified Spoofed Email**: `getDoc(doc(db, 'items', 'item1'))` with `email: 'REPLACE_ME_1@gmail.com', email_verified: false`.
4. **Shadow Field Injection on Item Create**: `setDoc` on `items/i1` including `{ isAdmin: true }` alongside valid fields.
5. **Identity Spoofing on Item Create**: `setDoc` on `items/i1` with `createdBy: 'other_uid'` different from `request.auth.uid`.
6. **Client-Forged Timestamp**: `setDoc` on `items/i1` with `createdAt: new Date(0)` instead of `serverTimestamp()`.
7. **Immutable Field Tampering on Update**: `updateDoc` on `items/i1` attempting to mutate `createdBy` or `createdAt`.
8. **XSS `javascript:` URL Injection**: `setDoc` on `items/i1` with `url: 'javascript:alert(1)'`.
9. **Oversized Document / Base64 Exhaustion**: `setDoc` on `items/i1` with `thumbnailBase64` > 500,000 chars or `tags` array length > 10.
10. **Invalid Category Enum**: `setDoc` on `items/i1` with `category: 'unknown_board'`.
11. **Orphaned Comment Write**: `setDoc` on `items/nonexistent_id/comments/c1` where parent item does not exist.
12. **Arbitrary Settings Doc ID**: `setDoc` on `settings/arbitrary_id` instead of `settings/couple`.
