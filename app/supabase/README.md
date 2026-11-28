# Supabase setup

The Expo app uses Supabase Auth, the Postgres Data API, and Storage directly. The Elysia API is not required for app accounts or community data.

## Project setup

1. Create a Supabase project and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `app/.env`.
2. Open the Supabase Dashboard **SQL Editor** and run `migrations/20261119000000_initial_schema.sql`. If the earlier schema was already applied, run `migrations/20261119010000_profile_and_chat_updates.sql`, then `migrations/20261119020000_google_profile_metadata.sql`.
3. In **Authentication → Providers**, enable Email and choose whether new accounts must confirm their email.
4. Install/authenticate the Supabase CLI, link the `app` directory to your project, then deploy the account deletion function: `bunx supabase login`, `bunx supabase link --project-ref YOUR_PROJECT_REF`, and `bunx supabase functions deploy delete-account`.
5. Restart Expo after changing `.env`.

Google sign-in is temporarily disabled in the app. Email/password authentication remains enabled.

The migration creates profiles, posts, reactions, saved posts, match requests, conversations, messages, and notifications. RLS policies scope private operations to the signed-in user or conversation participants. Post image uploads use the public `post-images` bucket and each user's own folder.

The `delete-account` Edge Function validates the caller's session, removes their post images, and deletes their Auth user. Supabase provides the server-side secret-key environment variables to Edge Functions. Do not add any secret or `service_role` key to `app/.env` or the Expo bundle.

## Account and data behavior

- Sign-up and sign-in use Supabase Auth email/password.
- The profile row is created by the database Auth trigger.
- Posts, reactions, saves, matches, notifications, and chats are read/written through the Supabase Data API.
- Only accepted match requests can create conversations.
- App-curated learning resources remain bundled in the app; they are editorial content, not user data.

Do not rerun a create-table migration against an existing schema.
