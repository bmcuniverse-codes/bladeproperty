# PropertyHub · Node.js 24

Open a terminal in this folder.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Stop with Ctrl+C.

## Launch

1. Create a fresh Supabase project. Run the SQL file in `supabase/migrations/` once in SQL Editor.
2. Put the project URL and **publishable** key in `supabase-public.json`. Run `npm run deploy` and sign in to Vercel. Keep the project root at `./`.
3. In Supabase Auth, set the Site URL to your production domain. Enable email signup, SMTP and authenticator MFA. Include `{{ .Token }}` in both signup and magic link emails.
4. In Supabase Edge Function secrets, set `SITE_ORIGIN` (same URL, no trailing slash), `SSN_KEY` (generate once with `npm run key` and back up privately), `RESEND_API_KEY`, `MAIL_FROM` and optionally `STRIPE_SECRET_KEY`. Run `npm run backend`.
5. Create a confirmed Auth user. Replace the UUID below and run in SQL Editor.

```sql
insert into public.rental_staff(id) values ('YOUR_AUTH_USER_UUID');
```

On Vercel, use **Staff sign in** in the footer. Save contact details, check access and uploads with fictional data, then enable **Accept applications** in Site settings.
