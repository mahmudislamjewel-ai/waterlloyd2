# Security Specification: Waterlloyd

## 1. Data Invariants
- A `waterReadings` document must contain exact telemetry fields (`username`, `lat`, `lon`, `ph`, `tds`, `turbidity`, `temperature`, `qualityScore`).
- A `waterReadings` document must contain a `visibility` field set strictly to `'public'` to ensure safe global heatmap rendering.
- `createdAt` must exactly equal the server timestamp `request.time`.
- `update` operations are forbidden on `waterReadings` (append-only telemetry ledger).
- `delete` operations are forbidden.
- Anonymous / Unauthenticated ingestion is supported under strict schema validation to allow ESP32 endpoints to push data securely.

## 2. The "Dirty Dozen" Payloads
1.  **Missing Keys:** Payload missing `visibility`. (Fails: `hasAll()`)
2.  **Ghost Field (Shadow Update):** Payload contains `isAdmin: true`. (Fails: `size() == 10`)
3.  **Invalid Type (Type Poisoning):** `ph` sent as a string instead of a number. (Fails: `data.ph is number`)
4.  **Size Attack (Resource Poisoning):** `username` sent as a 1MB string. (Fails: `username.size() <= 64`)
5.  **Visibility Spoofing:** `visibility` set to `private`. (Fails: `data.visibility == 'public'`)
6.  **Timestamp Forgery:** `createdAt` manually set to past string. (Fails: `data.createdAt == request.time`)
7.  **Blanket Read Attack:** Querying ALL without the `where('visibility', '==', 'public')` clause. (Fails: `resource.data.visibility == 'public'`)
8.  **Write to System Path:** Attempting to write to `/_system_` or unspecified collections. (Fails: default deny)
9.  **Malicious ID (Path Poisoning):** Document ID contains `/` or junk. (Fails: `isValidId()`)
10. **Unauthorized Update:** Updating a telemetry reading post-creation. (Fails: `allow update: if false;`)
11. **Unauthorized Delete:** Deleting a reading. (Fails: `allow delete: if false;`)
12. **PII Masking Breach:** Attempt to read non-public visibility items. (Fails: `resource.data.visibility == 'public'`)

## 3. The Test Runner
A complete `firestore.rules.test.ts` will verify these payloads.
