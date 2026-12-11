# RAAM CARE 360 — Interactive Prototype

A responsive, browser-based demonstration of the proposed after-sales service ecosystem for Raam Group.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. No build step, package installation, API key or server is required.

For local development, you can also run:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Included demo workflows
- Three entry points: Customer, Raam Group Leadership, Partner Garage / Service Hub.
- Odometer Intelligence calculator with input validation and annualised usage.
- Indicative Servicing Lite / Full Service guidance.
- Simulated service booking.
- Leadership retention and revenue-recovery dashboard.
- Partner booking check-in and service-completion workflow.
- Responsive layout for desktop, tablet and mobile.

## Important demonstration notes
- This is a concept prototype, not a live Raam Group product.
- All customer, vehicle, partner and operating metrics are illustrative.
- The dashboard uses case-study assumptions: 6,500 eligible mass vehicles, 40% current Year-2 retention, 60% target, approximately ₹9,500 annual service spend and a potential ₹1.235 crore revenue opportunity.
- Lite/Full recommendations are indicative only. The vehicle-specific OEM maintenance schedule, warranty terms, safety requirements and actual vehicle condition must always take precedence.
- No real booking, payment, customer record or partner update is transmitted or stored centrally.
- The prototype has no authentication. A production system needs verified identity, role-based authorisation, secure APIs, audit logs, privacy controls and validated integrations with Raam Group systems.

## Suggested deployment
Upload this folder to a GitHub repository and import it into Vercel as a static site. No framework preset or build command is needed; set the output directory to `.` if prompted.
