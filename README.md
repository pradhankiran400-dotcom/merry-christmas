# MadeForYou — Interactive 3D Virtual Gifting Atelier

**MadeForYou** is a cozy, minimalist virtual gifting platform where users personally craft tactile 3D gifts from scratch, wrap them in bespoke 3D gift boxes, and send them to friends via private shareable links.

> Not a greeting card site — the interactive 3D product itself is the gift.

---

## Features

### 1. Signature 7-Step 3D Cookie Atelier (`/craft/cookies`)
1. **Select Cookie Base** — Chocolate Chip, Double Chocolate, Butter Cookie, or Red Velvet.
2. **Prepare & Mix Ingredients** — Drag (or tap) flour, butter, sugar, egg, and flavorings into a 3D clay mixing bowl and blend with an animated 3D whisk.
3. **Shape & Arrange** — Pick Round, Heart, Star, Teddy Bear, or Blossom cutters and arrange 2–6 cookies on a parchment baking tray.
4. **Interactive 3D Oven** — Open the enamel oven door, slide the tray inside, close the door, and watch the cookies gradually bake from raw dough to golden brown with warm oven glow and chime.
5. **Decorate** — Add chocolate chips, pastel sprinkles, toasted nuts, and flavored drizzle in real time.
6. **Interactive 3D Packaging** — Customize box silhouette (Square, Round, Heart, Bakery Long), box color, wrapping pattern (Solid, Polka Dots, Stripes, Botanical), satin ribbon color, clay stickers, cookie count, and arrangement — with a live **Peek Inside** toggle.
7. **Sign & Share** — Saves the full configuration to the backend and generates a unique shareable URL (`/gift/[slug]`) plus a one-time **Owner Access Code** (`MFY-XXXX-XXXX-XXXX`).

### 2. Complete 7-Product Catalog (`/craft/[product]`)
Every product uses original procedural clay-style Three.js geometry and has its own custom receiver interaction:
- **Artisan Cookies** — Pick up a cookie and click/tap to take visible bites with animated falling crumbs and synthesized crunch audio.
- **Velvet Cupcakes** — Pipe frosting swirls, crown with toppers, and eat bite by bite.
- **Craft Chocolate Bars** — Snap & savor 6 individual molded squares with almonds, berries, or gold leaf.
- **Flower Bouquets** — Gentle breeze sway; rotate and tap individual blooms to inspect them with soft chimes.
- **Plush Teddy Bears** — Rotate and tap to hug with a squishy bounce animation and cute squeak sound.
- **Warm Cafe Coffee** — Animated rising steam; tap to sip as the liquid level smoothly decreases.
- **Celebration Birthday Cakes** — Blow out flickering candles and cut & eat slices one by one.

### 3. Receiver Unwrapping Experience (`/gift/[slug]`)
- Rotatable 3D wrapped gift box displaying the sender's name.
- Multi-stage tactile unwrapping: **Untie Ribbon → Peel Wrapping Paper → Open Gift Box** with Web Audio sound effects and subtle celebration cues.
- **Replay Experience** button and a gentle, zero-pressure optional **"Make a gift back"** button.

### 4. Privacy & Security by Design
- **No mandatory signup** — craft and send gifts immediately.
- **Hashed Owner Access Codes** — stored only as salted PBKDF2-HMAC-SHA256 hashes (260,000 iterations); manage or delete gifts anytime at `/manage`.
- **Optional Creator Accounts** — creators may optionally register/sign in to keep a drawer of sent gifts.
- **Zero Surveillance** — no recipient location, contacts, device fingerprints, analytics trackers, or read receipts.
- **Accessibility & Performance** — global Sound On/Off and Reduced Motion toggles, lazy-loaded 3D canvases, procedural geometry, and automatic WebGL fallback.

---

## Tech Stack
- **Frontend**: Next.js App Router, TypeScript, Tailwind CSS, React Three Fiber, Three.js, Drei, Framer Motion, Web Audio API
- **Backend**: FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, PostgreSQL (with SQLite local fallback)

---

## Local Development

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```
The API runs at `http://localhost:8000` (health check: `GET /health`, docs: `GET /docs`).
By default it uses `sqlite:///./madeforyou.db` locally. To use PostgreSQL locally, start Postgres with `docker compose up -d postgres` and set `DATABASE_URL` in `backend/.env` (see `backend/.env.example`).

### 2. Frontend (Next.js)
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
Open `http://localhost:3000`. Set `NEXT_PUBLIC_API_URL=http://localhost:8000` in `frontend/.env.local` if pointing to a custom backend URL.

---

## Deployment Instructions (Vercel + Render + PostgreSQL)

### Backend + PostgreSQL on Render
1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select this repository. Render will automatically detect `render.yaml`, provision a PostgreSQL database (`madeforyou-db`), run `alembic upgrade head`, and start `uvicorn app.main:app`.
3. Note your deployed Render backend URL (e.g., `https://madeforyou-api.onrender.com`).

### Frontend on Vercel
1. In Vercel, import the same repository and set **Root Directory** to `frontend`.
2. Add the environment variable:
   - `NEXT_PUBLIC_API_URL` = `https://madeforyou-api.onrender.com`
3. Deploy!
4. Back in Render, update `ALLOWED_ORIGINS` on `madeforyou-api` to your live Vercel URL (e.g., `https://madeforyou.vercel.app`).
