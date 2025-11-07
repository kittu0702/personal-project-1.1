# Lumina Hotel - Complete Integration Documentation

## 📚 Documentation Index

This directory contains comprehensive documentation of all integrations between the frontend, backend, database, and APIs.

### Quick Navigation

#### 🚀 Getting Started
- **[INTEGRATION_SUMMARY.txt](./INTEGRATION_SUMMARY.txt)** - Quick reference guide with key information
- **[ARCHITECTURE_DIAGRAM.txt](./ARCHITECTURE_DIAGRAM.txt)** - Visual diagrams of system architecture

#### 📖 Detailed Documentation
- **[INTEGRATION_REPORT.md](./INTEGRATION_REPORT.md)** - Complete technical documentation
  - Architecture overview
  - Frontend stack details
  - Backend stack details
  - Database schema
  - API endpoints reference
  - Data flow examples
  - Testing guide

#### ✅ Status & Checklists
- **[INTEGRATION_CHECKLIST.md](./INTEGRATION_CHECKLIST.md)** - Component status and readiness
  - API endpoints status
  - Database models status
  - Frontend pages status
  - Security checklist
  - Deployment readiness

#### 🔧 Troubleshooting
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions
  - Frontend issues
  - Backend issues
  - Database issues
  - Network issues
  - Performance optimization

---

## 🎯 Quick Start

### Prerequisites
- Node.js (v16+)
- PostgreSQL (running on localhost:5432)
- npm or yarn

### Start All Services

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:4000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3004
```

**Terminal 3 - Database Management:**
```bash
cd backend
npm run prisma:studio
# Opens on http://localhost:5555
```

### Test the Integration

1. Open http://localhost:3004 in your browser
2. Fill out the booking form
3. Submit the booking
4. You should be redirected to the payment page
5. Check Prisma Studio to see the booking in the database

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Port 3004)                 │
│              Static HTML + Vanilla JavaScript           │
│  • index.html (Booking Form)                            │
│  • payment.html (Payment Page)                          │
│  • api-client.js (API Communication)                    │
│  • hotel-script.js (Booking Logic)                      │
│  • payment.js (Payment Logic)                           │
└──────────────────────┬──────────────────────────────────┘
                       │ (HTTP Requests)
                       ▼
┌─────────────────────────────────────────────────────────┐
│                    BACKEND (Port 4000)                  │
│           Fastify + TypeScript + Zod Validation        │
│  • /api/v1/rooms (GET)                                  │
│  • /api/v1/bookings (POST)                              │
│  • /api/v1/amenities (GET)                              │
│  • /api/v1/dining (GET)                                 │
│  • /api/v1/gallery (GET)                                │
│  • /api/v1/testimonials (GET)                           │
└──────────────────────┬──────────────────────────────────┘
                       │ (Prisma ORM)
                       ▼
┌─────────────────────────────────────────────────────────┐
│              DATABASE (Port 5432)                       │
│                  PostgreSQL                             │
│  • users, rooms, bookings, amenities, dining_venues     │
│  • gallery_items, events, testimonials                  │
│  • Prisma Studio (Port 5555)                            │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Key Integration Points

### 1. Frontend → Backend Communication
- **Method**: HTTP Fetch API
- **Base URL**: `http://localhost:4000/api/v1`
- **Authentication**: JWT (infrastructure ready)
- **CORS**: Enabled for all methods

### 2. Backend → Database Communication
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Connection**: Via environment variable `DATABASE_URL`
- **Migrations**: Managed by Prisma

### 3. Data Persistence
- **Booking Data**: Stored in `bookings` table
- **Room Data**: Stored in `rooms` table
- **User Data**: Stored in `users` table
- **Other Data**: Amenities, dining, gallery, events, testimonials

### 4. Session Management
- **Frontend**: SessionStorage for page transitions
- **Backend**: JWT tokens (ready for implementation)
- **Database**: User sessions can be tracked

---

## 🔌 API Endpoints

### Public Endpoints

#### Rooms
```
GET /api/v1/rooms
Returns: Array of all rooms

GET /api/v1/rooms/:slug
Returns: Single room by slug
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

Returns: 201 Created with booking object
```

#### Other Endpoints
```
GET /api/v1/amenities
GET /api/v1/dining
GET /api/v1/gallery
GET /api/v1/testimonials
GET /health
```

---

## 💾 Database Schema

### Core Tables

**rooms**
- id, name, slug, description, price, sizeSqm, occupancy, images, highlights

**bookings**
- id, roomId, userId, customerName, customerEmail, customerPhone, checkIn, checkOut, guests, totalPrice, status, paymentStatus, notes

**users**
- id, email, password, role, createdAt, updatedAt

**amenities**
- id, name, description, category, hours, images

**dining_venues**
- id, name, type, floor, hours, description, menuUrl, images

**gallery_items**
- id, title, category, imageUrl, caption

**events**
- id, title, description, date, venue, imageUrl

**testimonials**
- id, guestName, content, rating

---

## ✨ Features

### ✅ Working Features
- Room fetching and dropdown population
- Booking creation with validation
- Payment page with booking summary
- Database persistence
- Graceful fallback to mock data
- CORS enabled
- Two-layer validation (frontend + backend)
- Neon theme UI/UX

### ⚠️ Partially Implemented
- Payment processing (simulated)
- Admin routes (structure exists)
- Authentication (JWT infrastructure ready)

### ❌ Not Yet Implemented
- Email notifications
- Real payment gateway integration
- Admin dashboard
- User accounts/login
- Booking management

---

## 🔐 Security Features

- ✅ CORS enabled for all methods
- ✅ Input validation with Zod
- ✅ Password hashing with bcryptjs
- ✅ JWT infrastructure ready
- ✅ Environment variables for secrets
- ✅ Error handling without exposing sensitive data

---

## 📝 Environment Configuration

### Backend (.env)
```
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lumina?schema=public
JWT_SECRET=your-secret-key-here
```

### Frontend (api-client.js)
```javascript
const API_BASE_URL = 'http://localhost:4000/api/v1';
```

---

## 🧪 Testing Integration

### Manual Testing
1. Open http://localhost:3004
2. Fill booking form with valid data
3. Submit booking
4. Verify redirect to payment page
5. Check Prisma Studio for booking record

### API Testing with curl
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

## 🚀 Deployment

### Frontend Deployment
- Static files can be deployed to: Netlify, Vercel, AWS S3, GitHub Pages
- No build step required
- Update API_BASE_URL to production backend

### Backend Deployment
- Docker support included
- Can be deployed to: Heroku, Render, AWS ECS, DigitalOcean
- Use environment variables for configuration

### Database Deployment
- PostgreSQL managed services: AWS RDS, Heroku Postgres, DigitalOcean
- Backup and restore with Prisma

---

## 📞 Support & Troubleshooting

### Common Issues

**Frontend can't reach backend:**
- Check if backend is running on port 4000
- Verify API_BASE_URL in api-client.js
- Check browser console for CORS errors

**Booking not saving:**
- Verify database is running
- Check backend logs for validation errors
- Ensure all required fields are filled

**Payment page shows no data:**
- Check if you came from booking form
- Verify sessionStorage in DevTools
- Try refreshing the page

### Debug Commands
```bash
# Check backend health
curl http://localhost:4000/health

# View database
npm run prisma:studio

# Check backend logs
npm run dev (in backend directory)

# Check browser console
F12 → Console tab
```

### Detailed Troubleshooting
See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for comprehensive issue resolution guide.

---

## 📚 Additional Resources

- **[INTEGRATION_REPORT.md](./INTEGRATION_REPORT.md)** - Full technical documentation
- **[INTEGRATION_CHECKLIST.md](./INTEGRATION_CHECKLIST.md)** - Status and readiness checklist
- **[ARCHITECTURE_DIAGRAM.txt](./ARCHITECTURE_DIAGRAM.txt)** - Visual system diagrams
- **[INTEGRATION_SUMMARY.txt](./INTEGRATION_SUMMARY.txt)** - Quick reference guide

---

## 🎯 Next Steps

### High Priority
- [ ] Implement real payment gateway (Stripe/PayPal)
- [ ] Add email notifications
- [ ] Implement user authentication
- [ ] Add booking management (view/modify/cancel)

### Medium Priority
- [ ] Implement admin dashboard
- [ ] Add room availability calendar
- [ ] Implement promo codes
- [ ] Add guest reviews/ratings

### Low Priority
- [ ] Multi-language support
- [ ] Analytics integration
- [ ] Chatbot support
- [ ] Loyalty program

---

## 📞 Contact

For integration issues or questions:
1. Check the relevant documentation file
2. Review TROUBLESHOOTING.md
3. Check browser console and backend logs
4. Test with curl to isolate issues

---

## 📄 License

This project is part of the Lumina Hotel system.

---

**Last Updated**: November 7, 2025 at 2:19 AM UTC+05:30

All integrations verified and documented. System ready for development and deployment.
