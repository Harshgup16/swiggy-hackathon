# Swiggy Squad (Squad Drop) — Food for Thought 2.0

Your hostel, one smarter delivery. **No group or host needed.**

Students ordering alone late at night pay full delivery fees while multiple riders visit the same hostel gate. **Swiggy Squad** pools solo orders into timed hostel drops (e.g., **10:30 PM**) from a single drop kitchen:

- **0–3 joiners:** Misses threshold → every student chooses **Keep at ₹40** or **Full refund**.
- **4–5 joiners:** Fee drops to **₹20** (`+₹20` refunded automatically at cutoff).
- **6+ joiners:** **FREE delivery** (`+₹40` refunded automatically at cutoff).

## What's Inside

- **Student Discover & Join (`/`, `/drops/[id]`):** Block selector, live countdown with auto-cutoff at `00:00`, animated fee-tier bar, per-profile student sessions (`localStorage`), escrow-to-final breakdown, Bag Code generation, missed-threshold choice UI, and 6-step batched tracking timeline.
- **Kitchen Console (`/kitchen`):** One consolidated batch ticket, capacity cap bar, printable dashed bag-code stickers, and tamper-seal checklist.
- **Rider Console (`/rider`):** Single pickup / single hostel gate handover, batch payout vs solo savings, and bag-code verification checklist.
- **Ops & Unit Economics (`/ops`):** Exact Slide 3 contribution table (`5 solo = ₹130`, `Drop of 4 = ₹154`, `Drop of 6 free = ₹136`, `6 solo = ₹156`), 6 vs 8 free-tier toggle, Slide 4 ₹20,000 pilot subsidy ceiling tracker, and Swiggy Food MCP OAuth 2.1 + PKCE connector.
- **Floating Demo Controls:** Fast-forward/jump cutoff, add/set joiners (`3`, `4`, `6`), toggle kitchen late warning, switch between `Simulated` and `Live MCP Read` modes, and reset state.

## Swiggy Food MCP Integration

Built against Swiggy Builders Club authoritative docs (`https://mcp.swiggy.com/builders/llms.txt`):

- Endpoint: `POST https://mcp.swiggy.com/food` (**20 verified tools**)
- Auth: OAuth 2.1 + PKCE + Dynamic Client Registration (in-memory only, DPDP 2023 compliant)
- Result parsing: Strict `structuredContent` reader (`src/lib/mcp/read-result.ts`)
- Safety: Explicit confirmation & ₹1000 Builders Club cart cap; `place_food_order` is never auto-retried
- **Honest scope (Slide 5):** Menu, payments, pooling, partial refunds, and batching are simulated in this prototype. Discovery/menu read tools connect via Swiggy Food MCP; pooling, refunds, and batching require Swiggy backend work.

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Copy `.env.example` to `.env.local` if configuring live Swiggy MCP OAuth.

## Tests & Build

```bash
npm test
npm run build
```
