# Luxe Studio Deployment Checklist

## Required Environment Variables

Set these in the deployment provider, not in Git:

```txt
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.4-mini
```

`SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` must stay server-side only.

## Supabase

1. Run `supabase/schema.sql` in the Supabase SQL editor.
2. Keep Auth providers off for now if you do not have Twilio or Google OAuth credentials.
3. Confirm these tables exist: `services`, `staff`, `customers`, `bookings`, `assistant_conversations`, `assistant_messages`, `handoff_requests`, `salon_info`.
4. Confirm seeded service and salon info rows are present.

## Deploy

Recommended first deploy target: Vercel.

1. Push only source files to GitHub.
2. Import the GitHub repo into Vercel.
3. Add the environment variables above.
4. Build command: `npm run build`.
5. Output/runtime: Next.js default.
6. After deploy, test `/`, `/services`, `/contact`, `/sign-in`, `/dashboard`, and `/api/chat`.

## Smoke Tests

1. Signed-out assistant should ask the visitor to sign in.
2. Sign in with a name and phone number.
3. Ask the assistant: `What are your prices?`
4. Ask: `I want a haircut tomorrow evening`
5. Pick a slot number and confirm.
6. Open `/dashboard` and confirm the booking appears in upcoming bookings and the calendar.
7. Ask an unrelated question and confirm the assistant stays salon-specific.
