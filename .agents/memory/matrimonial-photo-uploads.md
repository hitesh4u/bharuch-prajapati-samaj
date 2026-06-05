---
name: Matrimonial photo uploads
description: Why uploads fail and the client-side compression requirement
---

# Matrimonial photo uploads

Photos are uploaded via multipart to `POST /api/matrimonial/profiles/:id/photo` and stored as base64 data URLs in the DB (not on disk).

**Rule:** Any new photo-upload entry point MUST compress images client-side via `compressImage` (`client/src/lib/image-compression.ts`) before sending.

**Why:** Real users hit `MulterError: File too large` because modern phone photos exceed the old 5MB multer limit. Raising the server limit alone bloats the DB (base64 ≈ +33%) and slows profile loads. Client-side resize (max 1600px, JPEG q0.8) keeps files small while uploads succeed. Server limit is a 12MB safety net only.

**How to apply:** There are 4 upload entry points that must stay consistent — gujarati-registration-form, registration-form, photo-uploader, admin/edit-profile-form. Each compresses, then enforces a 12MB post-compression cap with a toast. Server route also rejects non-image MIME types.
