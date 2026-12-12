# RAAM CARE 360 — Live Booking Prototype

A browser-based competition prototype for the proposed Raam Group after-sales service ecosystem.

## What's included
- Customer booking form with customer, vehicle, centre, date and time-slot details.
- Shared live slot availability (3 illustrative appointments per centre/time slot).
- Atomic booking creation to prevent two customers taking the last slot simultaneously.
- Calendar-first service-centre workspace with day/week views, live slot capacity, booking counts and selectable time-slot details.
- Partner/service-centre booking queue that updates in real time when a booking is created or its status changes.
- Partner workflow: Confirmed → Checked in → In progress → Completed.
- Existing customer journey, service recommendation, 6+1 loyalty gamification and leadership dashboard.

## Important distinction
This is a live **demonstration** booking system when connected to your own Supabase project. It is not connected to Raam Group's actual dealer-management system, service-centre capacity, OEM systems, customer database, SMS/WhatsApp provider or payment system. All centre names, opening slots and slot capacity are illustrative. Do not use it to accept real customer appointments.

## Setup the shared live booking database (Supabase)
1. Create a Supabase project at https://supabase.com/dashboard (or use a project you control).
2. Open **SQL Editor → New query**.
3. Paste all contents of `supabase-schema.sql` and click **Run**.
4. Open **Project Settings → API** (or **Connect**) and copy the Project URL and anon/public key. Never use the `service_role` secret in browser code.
5. Open `supabase-config.js` and replace the two placeholder strings:
   - `PASTE_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_SUPABASE_ANON_PUBLIC_KEY_HERE`
6. Save the file and upload the updated site files to GitHub. Vercel will redeploy automatically.
7. Open the deployed site in two browser tabs/devices. Create a booking in Customer Portal; it should appear in the Partner Portal and the slot availability should decrement.

## Demo workflow
- Customer Portal: choose date, centre and slot; enter customer/vehicle details; confirm booking.
- Partner Portal: open the primary Booking Calendar; switch Day/Week, change centre/date, inspect slot capacity and select a slot to view appointments. The booking queue follows the selected date and centre. Check in, start and complete jobs; updates stream to connected views.
- Each slot has an illustrative capacity of three bookings. Change `v_capacity` and the slot list in `supabase-schema.sql` to adjust the demonstration.

## Security before production
The included SQL policies intentionally allow anonymous read/insert/update so judges can test the prototype without accounts. This is not production-safe. Before a real launch, implement customer and staff authentication, role-based row-level security, phone verification, partner/centre scoping, audit logs, abuse protection, data retention controls, consent/privacy notices, verified OEM service rules, and integration with Raam Group's actual booking/capacity systems. Use a server-side trusted function for privileged operations. Never expose a service-role key in frontend code.

## Local preview
Open `index.html` in a modern browser. Without Supabase credentials, the booking panel explicitly displays demo mode; shared bookings and real-time availability require the setup above.
