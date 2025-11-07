# Lumina Hotel - Complete Integration Report
**Generated: November 7, 2025**

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Static HTML)                   │
│                   http://localhost:3004                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ index.html (Booking Form) → payment.html (Payment Page) │  │
│  │ CSS: hotel-styles.css, theme-neon.css, booking-form.css │  │
│  │ JS: api-client.js, hotel-script.js, payment.js          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (API Calls)
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Fastify + TypeScript)               │
│                   http://localhost:4000                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Routes:                                                  │  │
│  │ • /health - Health check                                │  │
│  │ • /api/v1/rooms - Get all rooms                         │  │
│  │ • /api/v1/rooms/:slug - Get room by slug               │  │
│  │ • /api/v1/bookings - Create booking (POST)             │  │
│  │ • /api/v1/amenities - Get amenities                    │  │
│  │ • /api/v1/dining - Get dining venues                   │  │
│  │ • /api/v1/gallery - Get gallery items                  │  │
│  │ • /api/v1/testimonials - Get testimonials              │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (Prisma ORM)
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (PostgreSQL)                        │
│              postgresql://localhost:5432/lumina                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Tables:                                                  │  │
│  │ • users - Hotel staff/admin users                       │  │
│  │ • rooms - Hotel room inventory                          │  │
│  │ • bookings - Guest bookings                             │  │
│  │ • amenities - Hotel amenities                           │  │
│  │ • dining_venues - Restaurant/bar information            │  │
│  │ • gallery_items - Photo gallery                         │  │
│  │ • events - Hotel events                                 │  │
│  │ • testimonials - Guest reviews                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔌 Frontend Integration Details

### Frontend Stack
- **Framework**: Static HTML + Vanilla JavaScript
- **Styling**: CSS (Neon theme with cyan/blue gradients)
- **Server**: Vite (Port 3004)
- **Build**: No build step required (static files)

### Frontend Files Structure
```
frontend/public/
├── index.html                 # Main page with booking form
├── payment.html              # Payment page
├── rooms.html                # Rooms listing page
├── amenities.html            # Amenities page
├── dining.html               # Dining page
├── gallery.html              # Gallery page
├── hotel-styles.css          # Main styles
├── theme-neon.css            # Neon theme
├── js/
│   ├── api-client.js         # API communication layer
│   ├── hotel-script.js       # Booking form logic
│   └── payment.js            # Payment page logic
└── css/
    ├── booking-form.css      # Booking form styling
    └── payment.css           # Payment page styling
```

### API Client Configuration
**File**: `frontend/public/js/api-client.js`

```javascript
const API_BASE_URL = 'http://localhost:4000/api/v1';
```

**Exposed Functions** (via `window.hotelAPI`):
- `fetchRooms()` - GET /api/v1/rooms
- `createBooking(bookingData)` - POST /api/v1/bookings
- `formatCurrency(amount)` - Format price display
- `mockRooms` - Fallback data if API unavailable

### Frontend Flow
1. **User lands on index.html** → Booking form loads
2. **Dropdown populates** → Calls `hotelAPI.fetchRooms()`
3. **User fills form** → Enters guest details
4. **User submits** → Calls `hotelAPI.createBooking()`
5. **Booking confirmed** → Redirects to `payment.html`
6. **Payment page loads** → Retrieves booking details from sessionStorage
7. **User completes payment** → Shows success message
8. **Redirects home** → Returns to index.html

---

## 🔧 Backend Integration Details

### Backend Stack
- **Framework**: Fastify (TypeScript)
- **Database ORM**: Prisma
- **Authentication**: JWT (via @fastify/jwt)
- **Validation**: Zod
- **Port**: 4000
- **Environment**: Node.js

### Backend File Structure
```
backend/
├── index.ts              # Server entry point
├── app.ts                # Fastify app configuration
├── env.ts                # Environment configuration
├── plugins/
│   ├── prisma.ts         # Prisma client plugin
│   └── auth.ts           # JWT authentication plugin
├── routes/
│   ├── health.ts         # Health check endpoint
│   └── public/
│       ├── index.ts      # Public routes aggregator
│       ├── rooms.ts      # Room endpoints
│       ├── bookings.ts   # Booking endpoints
│       ├── amenities.ts  # Amenities endpoints
│       ├── dining.ts     # Dining endpoints
│       ├── gallery.ts    # Gallery endpoints
│       └── testimonials.ts # Testimonials endpoints
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Database seeding
└── package.json          # Dependencies
```

### API Endpoints

#### Health Check
```
GET /health
Response: { status: "ok", timestamp: "2025-11-07T..." }
```

#### Rooms
```
GET /api/v1/rooms
Response: Array of room objects
  {
    id: number,
    name: string,
    slug: string,
    description: string,
    price: Decimal,
    sizeSqm: number,
    occupancy: number,
    images: string[],
    highlights: string[]
  }

GET /api/v1/rooms/:slug
Response: Single room object
```

#### Bookings
```
POST /api/v1/bookings
Request Body:
  {
    roomId: number,
    customerName: string,
    customerEmail: string,
    customerPhone?: string,
    checkIn: DateTime (ISO 8601),
    checkOut: DateTime (ISO 8601),
    guests: number (1-6),
    notes?: string
  }

Response: 201 Created
  {
    id: number,
    roomId: number,
    customerName: string,
    customerEmail: string,
    checkIn: DateTime,
    checkOut: DateTime,
    guests: number,
    totalPrice: Decimal,
    status: "PENDING",
    paymentStatus: "PENDING",
    room: { ...room details... }
  }

Validation:
  • roomId must exist in database
  • checkOut must be after checkIn
  • guests must be 1-6
  • email must be valid format
```

#### Other Endpoints
```
GET /api/v1/amenities
GET /api/v1/dining
GET /api/v1/gallery
GET /api/v1/testimonials
```

---

## 💾 Database Integration Details

### Database Configuration
**Type**: PostgreSQL
**Connection String**: `postgresql://postgres:postgres@localhost:5432/lumina?schema=public`
**ORM**: Prisma

### Database Schema

#### Users Table
```
id (Int, Primary Key)
email (String, Unique)
password (String)
role (Enum: USER, ADMIN)
createdAt (DateTime)
updatedAt (DateTime)
Relationships: bookings (one-to-many)
```

#### Rooms Table
```
id (Int, Primary Key)
name (String)
slug (String, Unique)
description (String)
price (Decimal 10,2)
sizeSqm (Int)
occupancy (Int)
images (String[])
highlights (String[])
createdAt (DateTime)
updatedAt (DateTime)
Relationships: bookings (one-to-many)
```

#### Bookings Table
```
id (Int, Primary Key)
roomId (Int, Foreign Key → rooms.id)
userId (Int, Foreign Key → users.id, Optional)
customerName (String)
customerEmail (String)
customerPhone (String, Optional)
checkIn (DateTime)
checkOut (DateTime)
guests (Int)
totalPrice (Decimal 10,2)
status (Enum: PENDING, CONFIRMED, COMPLETED, CANCELLED)
paymentStatus (Enum: PENDING, DEPOSITED, PAID, REFUNDED)
notes (String, Optional)
createdAt (DateTime)
updatedAt (DateTime)
Relationships: room (many-to-one), user (many-to-one)
```

#### Amenities Table
```
id (Int, Primary Key)
name (String)
description (String)
category (Enum: WELLNESS, FITNESS, BUSINESS, LEISURE, SERVICE)
hours (String, Optional)
images (String[])
createdAt (DateTime)
updatedAt (DateTime)
```

#### DiningVenues Table
```
id (Int, Primary Key)
name (String)
type (Enum: FINE_DINING, CAFE, BAR, CASUAL, ROOM_SERVICE)
floor (Int, Optional)
hours (String)
description (String)
menuUrl (String, Optional)
images (String[])
createdAt (DateTime)
updatedAt (DateTime)
```

#### GalleryItems Table
```
id (Int, Primary Key)
title (String)
category (Enum: EXTERIOR, ROOM, AMENITY, DINING, EVENT, OTHER)
imageUrl (String)
caption (String, Optional)
createdAt (DateTime)
```

#### Events Table
```
id (Int, Primary Key)
title (String)
description (String)
date (DateTime)
venue (String)
imageUrl (String, Optional)
createdAt (DateTime)
```

#### Testimonials Table
```
id (Int, Primary Key)
guestName (String)
content (String)
rating (Int)
createdAt (DateTime)
```

---

## 🔐 Environment Configuration

### Backend Environment Variables
```
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lumina?schema=public
JWT_SECRET=your-secret-key-here
```

### Frontend Configuration
- **API Base URL**: `http://localhost:4000/api/v1`
- **Frontend URL**: `http://localhost:3004`
- **Payment Page**: Redirects from booking form
- **Session Storage**: Stores booking details between pages

---

## 🔄 Data Flow Examples

### Example 1: Booking Creation Flow
```
1. Frontend: User submits booking form
   POST /api/v1/bookings
   {
     roomId: 1,
     customerName: "John Doe",
     customerEmail: "john@example.com",
     checkIn: "2025-11-15T14:00:00Z",
     checkOut: "2025-11-17T11:00:00Z",
     guests: 2,
     notes: "Early check-in requested"
   }

2. Backend: Validates data with Zod schema
   ✓ roomId exists
   ✓ checkOut > checkIn
   ✓ guests between 1-6
   ✓ email format valid

3. Backend: Calculates total price
   nights = (checkOut - checkIn) / 86400000 = 2
   totalPrice = room.price * nights = 299 * 2 = $598

4. Backend: Creates booking in database via Prisma
   INSERT INTO bookings (...)
   VALUES (...)

5. Backend: Returns 201 Created with booking details
   {
     id: 42,
     roomId: 1,
     customerName: "John Doe",
     totalPrice: 598,
     status: "PENDING",
     paymentStatus: "PENDING",
     room: { ...room details... }
   }

6. Frontend: Stores booking in sessionStorage
   sessionStorage.setItem('bookingDetails', JSON.stringify(booking))

7. Frontend: Redirects to payment.html
   window.location.href = 'payment.html'

8. Payment Page: Loads booking details from sessionStorage
   Displays booking summary
   User completes payment
```

### Example 2: Room Fetching Flow
```
1. Frontend: Page loads, calls hotelAPI.fetchRooms()
   GET /api/v1/rooms

2. Backend: Queries database
   SELECT * FROM rooms ORDER BY price ASC

3. Backend: Returns array of rooms
   [
     { id: 1, name: "Deluxe Room", price: 299, ... },
     { id: 2, name: "Executive Suite", price: 499, ... },
     { id: 3, name: "Presidential Suite", price: 899, ... }
   ]

4. Frontend: Populates dropdown with rooms
   <option value="1">Deluxe Room - $299/night</option>
   <option value="2">Executive Suite - $499/night</option>
   <option value="3">Presidential Suite - $899/night</option>

5. If API fails: Uses mockRooms as fallback
   (Ensures UI works even without backend)
```

---

## ✅ Integration Status

### Working Features
- ✅ Frontend booking form with dropdown population
- ✅ Booking submission to backend API
- ✅ Database storage of bookings
- ✅ Payment page with booking summary
- ✅ Graceful fallback to mock data if API unavailable
- ✅ CORS enabled for frontend-backend communication
- ✅ Form validation on both frontend and backend
- ✅ Neon theme UI/UX consistency

### Partially Implemented
- ⚠️ Payment processing (currently simulated)
- ⚠️ Admin routes (structure exists, not fully implemented)
- ⚠️ Authentication (JWT infrastructure ready)

### Not Yet Implemented
- ❌ Email notifications
- ❌ Payment gateway integration (Stripe, PayPal, etc.)
- ❌ Admin dashboard
- ❌ User accounts/login
- ❌ Booking management (view, modify, cancel)

---

## 🚀 Running the Stack

### Start Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:4000
```

### Start Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3004
```

### Start Database (PostgreSQL)
```bash
# Ensure PostgreSQL is running
# Create database: createdb lumina
# Run migrations: npm run prisma:migrate
```

### View Database (Prisma Studio)
```bash
cd backend
npm run prisma:studio
# Opens on http://localhost:5555
```

---

## 🔍 Testing Integration

### Test Booking Flow
1. Open http://localhost:3004
2. Fill booking form:
   - Name: Test User
   - Email: test@example.com
   - Check-in: 2025-11-15
   - Check-out: 2025-11-17
   - Guests: 2
   - Room: Select any room
3. Click "Reserve Now"
4. Should redirect to payment page
5. Payment page shows booking summary
6. Complete payment
7. Check database in Prisma Studio for new booking

### Test API Directly
```bash
# Get all rooms
curl http://localhost:4000/api/v1/rooms

# Create booking
curl -X POST http://localhost:4000/api/v1/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "roomId": 1,
    "customerName": "John Doe",
    "customerEmail": "john@example.com",
    "checkIn": "2025-11-15T14:00:00Z",
    "checkOut": "2025-11-17T11:00:00Z",
    "guests": 2
  }'

# Health check
curl http://localhost:4000/health
```

---

## 📝 Notes

- **Fallback Mechanism**: Frontend uses mock data if backend is unavailable
- **Session Storage**: Booking details passed between pages via sessionStorage
- **CORS**: Enabled for all methods (GET, POST, PATCH, PUT, DELETE, OPTIONS)
- **Validation**: Two-layer validation (frontend form validation + backend Zod schema)
- **Error Handling**: Graceful error messages for users
- **Theme**: Consistent neon cyan/blue theme across all pages

---

## 🔗 Quick Links

- Frontend: http://localhost:3004
- Backend API: http://localhost:4000
- API Docs: http://localhost:4000/
- Prisma Studio: http://localhost:5555
- Health Check: http://localhost:4000/health

---

**Last Updated**: November 7, 2025 at 2:19 AM UTC+05:30
