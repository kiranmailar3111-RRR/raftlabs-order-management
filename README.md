# Order Management — Food Delivery App

A full-stack Order Management feature built for the RaftLabs Sr Full Stack Developer assessment. Users can browse a menu, build a cart, check out with delivery details, and track their order status through a simulated real-time lifecycle.

**Live demo:** _add your Vercel URL here_
**Backend API:** _add your Render/Railway URL here_
**Loom walkthrough:** _add your Loom link here_

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Storage | In-memory (per assignment spec — no DB required) |
| Testing | Jest + Supertest (backend), Vitest + React Testing Library (frontend) |
| Real-time updates | Client-side polling (every 3s) against a server-driven status timer |

---

## Project Structure

```
raftlabs-order-management/
├── backend/
│   ├── src/
│   │   ├── data/menuData.js          # seed menu items
│   │   ├── models/orderStore.js      # in-memory store + status simulation
│   │   ├── middleware/validate.js    # request validation
│   │   ├── controllers/              # request handlers
│   │   ├── routes/                   # route definitions
│   │   └── app.js                    # Express app (no listen — testable)
│   ├── tests/                        # Jest + Supertest
│   └── server.js                     # entry point
└── frontend/
    ├── src/
    │   ├── api/client.js             # fetch wrapper for the backend
    │   ├── hooks/useCart.js          # cart state logic
    │   ├── components/               # MenuList, Cart, Checkout, OrderStatus
    │   └── App.jsx                   # view flow: menu → checkout → confirmation
    └── tests/                        # Vitest + RTL
```

---

## Running Locally

### Backend
```bash
cd backend
npm install
npm run dev        # starts on http://localhost:4000
npm test           # runs the Jest/Supertest suite
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # defaults to localhost:4000 backend
npm run dev             # starts on http://localhost:5173
npm test                # runs the Vitest/RTL suite
```

With both running, open `http://localhost:5173` and the app will talk to the local API.

---

## Architecture & Design Decisions

**Backend**
- Layered as routes → controllers → model (`orderStore`), with validation as its own middleware layer. Keeps request handling, business logic, and data access separable, which matters more for maintainability than for this assignment's scale, but demonstrates the pattern.
- **Prices are never trusted from the client.** The order creation endpoint resolves `itemId` against the server-side menu and recalculates `totalAmount` itself — this is a common real-world requirement (client-supplied prices are a classic tampering vector) and felt worth doing correctly rather than trusting `req.body.price`.
- **Status simulation** uses a `setTimeout` chain per order (Order Received → Preparing → Out for Delivery → Delivered, one step every 8s) rather than a single global timer, so each order's lifecycle is independent.
- In-memory storage is intentional per the spec — a `Map` keyed by order ID. Swapping this for MongoDB/Postgres later would only mean changing `orderStore.js`; the controllers and routes wouldn't need to change.

**Frontend**
- Simple three-view flow (menu → checkout → confirmation) rather than a router, since the scope doesn't need deep-linking or browser history — kept it lean rather than adding React Router for three screens.
- Cart state lives in a custom hook (`useCart`) rather than global state (Redux/Context) — again, scope-appropriate. If this grew into multiple pages sharing cart state, I'd lift it into Context at that point.
- **Real-time updates via polling, not WebSockets/SSE.** I considered SSE (I've used it before for streaming AI responses) but polling every 3s is simpler, works with any hosting setup (no persistent connection needed, which matters on serverless-style hosts), and is more than adequate for a status that only changes every 8s. WebSockets would be overkill for this use case.
- Menu item prices/names shown in cart and order summary are always the values returned by the API, never recomputed client-side from stale state — avoids drift if the "menu" changed between add-to-cart and checkout.

---

## Testing

- **Backend (14 tests):** menu retrieval, order creation (valid + invalid item IDs, missing customer fields, invalid phone, non-positive quantity), order retrieval (found/404), status updates (valid/invalid status/404), listing all orders.
- **Frontend (10 tests):** MenuList rendering + add-to-cart callback + empty state; Cart quantity controls, totals, checkout trigger, empty state; Checkout form validation (blocks submit on invalid phone, submits clean data, back navigation).

Both suites run against real component/API behavior rather than mocking internals, so they catch integration issues, not just "does it render."

---

## Use of AI Tools

Built with Claude (Anthropic) as a pair-programming collaborator:
- Scaffolded the initial project structure and boilerplate (Express setup, Vite config, test setup files) to save time on setup mechanics.
- Used it to generate the first draft of test suites, then reviewed and adjusted assertions to match actual intended behavior rather than accepting them blindly.
- Iterated on the validation middleware logic together, particularly around edge cases (empty cart, invalid menu item IDs, phone format).
- I made the architectural calls myself (polling vs. SSE, in-memory store shape, folder structure) and reviewed/ran everything locally before considering it done — AI accelerated the typing, not the decisions.

---

## Assumptions

- No authentication — out of scope per the spec, which only asks for delivery details at checkout.
- One "restaurant" / single menu, not a multi-restaurant marketplace.
- Orders are not persisted across server restarts (in-memory, as explicitly permitted).
- Status auto-advances on a timer rather than needing an admin/kitchen interface to manually update it — the spec allows simulating this on the back-end.

## Possible Next Steps (if scope expanded)
- Swap in-memory store for a real DB (MongoDB or Postgres) — the model layer is already isolated for this.
- Add order history / "my orders" view keyed by phone number or a lightweight session.
- Replace polling with SSE or WebSockets if status updates needed to be sub-second.
