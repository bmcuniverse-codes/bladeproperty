# Property Spot · Update your existing site

1. In your existing Supabase SQL Editor, run only `supabase/migrations/20261225000000_property_spot.sql`. It includes the 20 MB document update. Keep your existing `SSN_KEY` and project.
2. Under **Edge Functions → Secrets**, set `SMTP_HOST` to your working cPanel outgoing server, `SMTP_USER` to the full mailbox address, `SMTP_PASS` to its password and `MAIL_FROM` to `Property Spot <your actual mailbox address>`. Use TLS port 465. Auth’s SMTP settings stay separate. Keep `SITE_ORIGIN` at `https://rentsforusa.vercel.app` for now.
3. Under **Authentication → Emails**, set the sender name to Property Spot. Replace Confirm signup and Magic Link with the matching HTML in `emails/`. Update their subjects too.
4. Open this folder in a terminal with Node.js 24. Select your existing Vercel project when prompted.

```sh
npm ci
npm run backend
npm run deploy
```

Check `/admin` with your staff account and authenticator. Test signup, camera and receipt with a new email and fictional documents. Failed emails retry on the next applicant sign-in after two minutes.

Once Vercel serves `https://propertyspot.us`, change both `SITE_ORIGIN` and the Supabase Auth Site URL to that exact address.
