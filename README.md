# Printsd Hostel Printing Prototype

Printsd replaces WhatsApp-based hostel print orders with a full-stack prototype for students and print operators. Students log in with phone OTP, upload files, receive backend price estimates, track queue position, and chat with the operator. Admins manage the queue, pricing, order statuses, and user chat from a separate protected console.

## Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Socket.io client
- Backend: Node.js, Express, Socket.io, MongoDB, Redis
- Database: MongoDB Atlas
- Temporary chat: Redis Cloud or Upstash

## Project Structure

```text
frontend/   React app: /app and /admin routes
backend/    Express API, Mongo models, Socket.io, Redis chat
```

## Environment Variables

Copy the example files before running locally:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Backend variables in `backend/.env`:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/hostel-printing
JWT_SECRET=replace-with-a-long-random-secret
REDIS_URL=redis://default:password@host:6379
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-password
FRONTEND_URL=http://localhost:5173
PRODUCTION_FRONTEND_URL=https://your-vercel-app.vercel.app
```

- Add the MongoDB Atlas connection string to `MONGO_URI`.
- Add a long random signing value to `JWT_SECRET`.
- Add Redis Cloud or Upstash connection URL to `REDIS_URL`.
- Add operator login details to `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Frontend variables in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Local Installation

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Backend:

```bash
cd backend
npm install
npm start
```

The frontend runs at `http://localhost:5173`. The backend runs at `http://localhost:5000`.

## Local Testing Checklist

User flow:

1. Open `http://localhost:5173/app`.
2. Enter a valid phone number and request OTP.
3. Enter prototype OTP `1234`.
4. Open the upload modal with the bottom-right plus button.
5. Upload PDF/JPG/JPEG/PNG/PPT/PPTX/DOC/DOCX files under 10MB each.
6. Enter title, description, pages, copies, paper, side, binding, and passport photo options.
7. Confirm backend price calculation updates.
8. Create the order and confirm order ID, queue number, status, and estimated time appear.
9. Open order details and send chat messages.
10. Delete the order while it is still `Queued`.

Admin flow:

1. Open `http://localhost:5173/admin`.
2. Login with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
3. View the active queue sorted by queue number.
4. Open an order detail page.
5. Change status to `Approved`, `Printing`, `Printed`, `Delivered`, or `Declined`.
6. Update price and estimated wait time.
7. Send chat messages to the user.
8. Open the Pricing tab, edit default prices, and save.
9. Confirm delivered and declined orders move to Previous Orders.

## Deployment

### Frontend: Vercel

Deploy the `frontend` folder.

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_URL=https://your-backend.onrender.com`
  - `VITE_SOCKET_URL=https://your-backend.onrender.com`

`frontend/vercel.json` includes SPA rewrites so `/app`, `/admin`, and detail routes work after refresh.

### Backend: Render

Deploy the `backend` folder.

- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`
- Add environment variables from `backend/.env.example`.

`backend/render.yaml` is included for Render blueprint setup.

### Backend: Railway

Deploy the `backend` folder.

- Build command: `npm install`
- Start command: `npm start`
- Add environment variables from `backend/.env.example`.

`backend/railway.json` and `backend/Procfile` are included.

### Production CORS

Set these backend variables:

```env
FRONTEND_URL=https://your-vercel-app.vercel.app
PRODUCTION_FRONTEND_URL=https://your-custom-domain.com
```

The API and Socket.io server only allow configured frontend origins plus local development.

## API Overview

Auth:

- `POST /api/auth/request-otp` sends prototype OTP.
- `POST /api/auth/verify-otp` verifies OTP and returns user JWT.
- `POST /api/admin/login` verifies admin credentials and returns admin JWT.

User orders:

- `POST /api/orders/estimate` calculates price on the backend.
- `GET /api/orders?statusGroup=active|previous` lists the current user's orders.
- `POST /api/orders` creates one order with multiple uploaded files.
- `GET /api/orders/:orderId` returns one user-owned order with temporary chat.
- `DELETE /api/orders/:orderId` deletes only queued user-owned orders.

Admin:

- `GET /api/admin/orders?statusGroup=active|previous` lists all orders.
- `GET /api/admin/orders/:orderId` opens order details with chat.
- `PATCH /api/admin/orders/:orderId` changes status, price, and estimated time.

Pricing:

- `GET /api/pricing` returns current pricing.
- `PUT /api/pricing` updates pricing. Admin JWT required.

Socket.io:

- `order:join` joins room `order_<orderId>`.
- `chat:send` sends a temporary Redis-backed chat message.
- `chat:message` receives messages.
- `order:updated` receives order status updates.
- `queue:updated` refreshes queue views.
