# GameSehat-X Security Specification

## Data Invariants
1. A user can only spend coins they actually have.
2. Only admins (ayrarasya475@gmail.com, poporasa5@gmail.com) can modify other users' roles or ban statuses.
3. Chat messages in the global group are cleared daily (logic in Firebase-healt.ts).
4. Room passwords must be validated on join.
5. Item purchases are immutable once successful.

## The Dirty Dozen Payloads (Targeted for Permission Denied)
1.   **Identity Spoofing**: Attempt to create a user profile with `role: "admin"` as a non-admin.
2.   **Shadow Update**: Attempt to update `coins` field directly by a non-admin.
3.   **Orphaned Message**: Attempt to post a message into the global group without being signed in.
4.   **ID Poisoning**: Attempt to create a room with a 500 character ID.
5.   **Relational Bypass**: Attempt to join a private room without providing the correct password in the request metadata.
6.   **State Shortcutting**: Attempt to change room status from `waiting` to `finished` without actually playing.
7.   **Resource Exhaustion**: Sending a chat message with 1MB of text.
8.   **PII Leak**: A user attempting to read the private `email` field of another user.
9.   **Timeline Fraud**: Providing a `createdAt` timestamp from 1999.
10.  **Duplicate Item**: Attempting to use a one-time "Revive" card twice.
11.  **Ghost Field**: Adding `isVerified: true` to a user profile update.
12.  **Unverified Write**: Attempting any write without an `email_verified: true` status.

## Test Runner logic
The `firestore.rules` will be built to specifically block these using the Eight Pillars pattern.
