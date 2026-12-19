# PropertyHub — Vercel-ready frontend MVP

A responsive Next.js property discovery experience for one property management company serving student and general residential customers in the United States.

## Included in this starter

- Responsive marketing homepage
- Rent / buy entry points
- Search field with instant suggestions from a local demo location list
- Property listing page with interactive filters:
  - Rent or buy
  - Student or general accommodation
  - Location text
  - Bedrooms and bathrooms
  - Maximum price
  - Property type
  - Available now
  - Sorting
- Property detail pages generated from demo data
- Availability summary and email enquiry links
- Save / unsave property interaction during the current page session
- Responsive layouts for mobile, tablet and desktop

## Important: demo vs production

This is a working **frontend MVP**, not yet a production property-management backend.

The current property inventory is stored in `lib/properties.ts`. Search suggestions use a local demo location list. Availability numbers are sample data. Enquiry buttons open the visitor's email application. No real applications, payments, leases, accounts, or reservations are persisted.

Before accepting customers or money, connect:
1. A database and secure API (for example, Supabase/PostgreSQL or a Laravel API).
2. A real address autocomplete provider (Google Places or Mapbox) and maps.
3. Staff authentication and role-based admin access.
4. A transactional availability/booking engine that prevents double booking.
5. Real property records, legal disclosures, privacy policy and Fair Housing-compliant listing practices.
6. Email delivery and application processing.

## Run locally in VS Code

Requirements: Node.js 20 LTS (or a compatible supported Node.js release) and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build check

```bash
npm run build
```

## Deploy to Vercel

1. Extract the ZIP.
2. Open the extracted `propertyhub` folder in VS Code.
3. Run `npm install` and `npm run dev` to preview.
4. Create a GitHub repository and push the project.
5. In Vercel, choose **Add New → Project** and import the repository.
6. Keep the detected framework as Next.js. No environment variables are required for this demo.
7. Deploy.

You can also deploy using the Vercel CLI:

```bash
npm install -g vercel
vercel
```

## Main files

```text
app/
  layout.tsx
  page.tsx
  globals.css
  properties/
    page.tsx
    [slug]/
      page.tsx
components/
  Header.tsx
  PropertyCard.tsx
lib/
  properties.ts
```

## Customise the demo

- Replace the brand name and contact email in `components/Header.tsx`, `app/page.tsx`, `app/properties/[slug]/page.tsx` and metadata.
- Update sample properties and images in `lib/properties.ts`.
- Update styling in `app/globals.css`.

## Image note

Demo property photography is loaded from Unsplash URLs. For production, use licensed property images and preferably move them into managed image storage.
