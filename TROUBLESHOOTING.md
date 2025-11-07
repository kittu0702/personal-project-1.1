# Integration Troubleshooting Guide

## 🔧 Common Issues & Solutions

---

## Frontend Issues

### Issue: "Error loading rooms. Please refresh the page."

**Cause**: API client not loaded or API endpoint unreachable

**Solutions**:
1. Check if backend is running on port 4000
   ```bash
   curl http://localhost:4000/health
   ```

2. Check browser console for errors
   - Open DevTools (F12)
   - Look for 404 or CORS errors

3. Verify API endpoint in `api-client.js`
   ```javascript
   const API_BASE_URL = 'http://localhost:4000/api/v1';
   ```

4. If backend is down, mock data should display
   - If not, check that `api-client.js` is loaded
   - Verify script paths in `index.html`

---

### Issue: Dropdown shows rooms but they're not clickable

**Cause**: CSS styling issue or JavaScript error

**Solutions**:
1. Check browser console for JavaScript errors
2. Verify `booking-form.css` is loaded
3. Check that `hotel-script.js` is properly initialized
4. Try clearing browser cache (Ctrl+Shift+Delete)

---

### Issue: Booking form doesn't submit

**Cause**: Form validation failing or API error

**Solutions**:
1. Check browser console for validation errors
2. Verify all required fields are filled:
   - Customer name (min 2 characters)
   - Email (valid format)
   - Check-in date
   - Check-out date (must be after check-in)
   - Guests (1-6)
   - Room selected

3. Check network tab in DevTools
   - Look for POST request to `/api/v1/bookings`
   - Check response status and body

4. If API fails, should show mock booking
   - If not, check `hotel-script.js` error handling

---

### Issue: Not redirecting to payment page after booking

**Cause**: JavaScript redirect not executing or page error

**Solutions**:
1. Check browser console for errors
2. Verify `payment.html` exists in `frontend/public/`
3. Check that sessionStorage is working
   - Open DevTools → Application → Session Storage
   - Should see `bookingDetails` key

4. Try manual redirect:
   ```javascript
   window.location.href = 'payment.html';
   ```

---

### Issue: Payment page shows "No booking details"

**Cause**: SessionStorage not populated or cleared

**Solutions**:
1. Check if you came from booking form
   - SessionStorage only works within same origin
   - Direct navigation to payment.html won't have data

2. Verify sessionStorage has data
   - DevTools → Application → Session Storage
   - Should show `bookingDetails` key

3. Check browser privacy settings
   - Some browsers block sessionStorage in private mode

4. Try refreshing the page
   - SessionStorage persists during session

---

## Backend Issues

### Issue: "Cannot connect to database"

**Cause**: PostgreSQL not running or connection string wrong

**Solutions**:
1. Check if PostgreSQL is running
   ```bash
   # Windows
   pg_isready -h localhost -p 5432
   
   # Should return: accepting connections
   ```

2. Verify connection string in `.env`
   ```
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lumina?schema=public
   ```

3. Check if database exists
   ```bash
   psql -U postgres -l | grep lumina
   ```

4. Create database if missing
   ```bash
   createdb -U postgres lumina
   ```

5. Run migrations
   ```bash
   cd backend
   npm run prisma:migrate
   ```

---

### Issue: "Port 4000 already in use"

**Cause**: Another process using port 4000

**Solutions**:
1. Find process using port 4000
   ```bash
   # Windows
   netstat -ano | findstr :4000
   
   # Kill process (replace PID)
   taskkill /PID <PID> /F
   ```

2. Or use different port
   ```bash
   PORT=4001 npm run dev
   ```

3. Update frontend API URL
   ```javascript
   const API_BASE_URL = 'http://localhost:4001/api/v1';
   ```

---

### Issue: "Missing required environment variable"

**Cause**: `.env` file missing or incomplete

**Solutions**:
1. Check if `.env` file exists in `backend/`
2. Verify all required variables are set:
   ```
   PORT=4000
   NODE_ENV=development
   DATABASE_URL=postgresql://...
   JWT_SECRET=your-secret-key
   ```

3. Copy from `.env.example` if needed
   ```bash
   cp .env.example .env
   ```

4. Update values as needed

---

### Issue: "Booking creation fails with validation error"

**Cause**: Invalid data sent from frontend

**Solutions**:
1. Check backend logs for error details
2. Verify request body matches schema:
   ```javascript
   {
     roomId: number,           // Must exist in database
     customerName: string,     // Min 2 characters
     customerEmail: string,    // Valid email format
     customerPhone: string,    // Optional
     checkIn: DateTime,        // ISO 8601 format
     checkOut: DateTime,       // Must be after checkIn
     guests: number,           // 1-6
     notes: string             // Optional, max 500 chars
   }
   ```

3. Check that room exists
   ```bash
   curl http://localhost:4000/api/v1/rooms
   ```

4. Test with curl
   ```bash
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
   ```

---

### Issue: CORS error when calling API

**Cause**: CORS not properly configured

**Solutions**:
1. Verify CORS is enabled in `app.ts`
   ```typescript
   app.register(cors, {
     origin: true,
     methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
   });
   ```

2. Check browser console for CORS error details
3. Verify frontend URL matches allowed origin
4. Try with different origin if needed

---

## Database Issues

### Issue: "Prisma Studio won't open"

**Cause**: Port 5555 already in use or Prisma not initialized

**Solutions**:
1. Check if port 5555 is in use
   ```bash
   netstat -ano | findstr :5555
   ```

2. Try different port
   ```bash
   npx prisma studio --port 5556
   ```

3. Verify Prisma is installed
   ```bash
   npm install @prisma/client prisma
   ```

4. Generate Prisma client
   ```bash
   npx prisma generate
   ```

---

### Issue: "No data in database tables"

**Cause**: Migrations not run or database not seeded

**Solutions**:
1. Run migrations
   ```bash
   cd backend
   npm run prisma:migrate
   ```

2. Seed database
   ```bash
   npm run prisma:seed
   ```

3. Check if tables exist in Prisma Studio
   - Open http://localhost:5555
   - Should see all models listed

4. Manually insert test data
   ```bash
   npx prisma db seed
   ```

---

### Issue: "Migration conflicts"

**Cause**: Multiple pending migrations

**Solutions**:
1. Check migration status
   ```bash
   npx prisma migrate status
   ```

2. Deploy pending migrations
   ```bash
   npx prisma migrate deploy
   ```

3. Reset database (WARNING: Deletes all data)
   ```bash
   npx prisma migrate reset
   ```

4. Create new migration
   ```bash
   npx prisma migrate dev --name describe_change
   ```

---

## Network Issues

### Issue: Frontend can't reach backend

**Cause**: Firewall, wrong URL, or backend not running

**Solutions**:
1. Verify backend is running
   ```bash
   curl http://localhost:4000/health
   ```

2. Check firewall settings
   - Windows Firewall might block port 4000
   - Add exception for Node.js

3. Verify frontend API URL
   ```javascript
   // Should be exactly:
   const API_BASE_URL = 'http://localhost:4000/api/v1';
   ```

4. Try from different machine
   - Use machine IP instead of localhost
   ```javascript
   const API_BASE_URL = 'http://192.168.x.x:4000/api/v1';
   ```

---

### Issue: "Mixed content" error

**Cause**: HTTPS frontend trying to access HTTP backend

**Solutions**:
1. Use HTTPS for both or HTTP for both
2. If frontend is HTTPS, backend must be HTTPS
3. For development, use HTTP for both

---

## Performance Issues

### Issue: Slow API responses

**Cause**: Database query optimization needed

**Solutions**:
1. Check database query performance
   - Use Prisma Studio to view data
   - Check if indexes are needed

2. Add pagination to list endpoints
   ```typescript
   app.get('/', async (request) => {
     const { skip = 0, take = 10 } = request.query;
     return app.prisma.room.findMany({
       skip: parseInt(skip),
       take: parseInt(take)
     });
   });
   ```

3. Use database connection pooling
4. Check for N+1 query problems

---

### Issue: Frontend loading slowly

**Cause**: Large assets or unoptimized images

**Solutions**:
1. Optimize images
   - Use WebP format
   - Compress images
   - Use appropriate sizes

2. Enable caching
   - Set cache headers
   - Use browser cache

3. Minimize CSS/JS
   - Remove unused styles
   - Minify JavaScript

---

## Testing Integration

### Test Checklist
- [ ] Backend running on port 4000
- [ ] Frontend running on port 3004
- [ ] Database connected
- [ ] Can fetch rooms from API
- [ ] Can create booking
- [ ] Booking appears in database
- [ ] Payment page loads with booking details
- [ ] All styling looks correct
- [ ] No console errors
- [ ] Responsive on mobile

### Quick Test Commands
```bash
# Test backend health
curl http://localhost:4000/health

# Test rooms endpoint
curl http://localhost:4000/api/v1/rooms

# Test booking creation
curl -X POST http://localhost:4000/api/v1/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "roomId": 1,
    "customerName": "Test",
    "customerEmail": "test@test.com",
    "checkIn": "2025-11-15T14:00:00Z",
    "checkOut": "2025-11-17T11:00:00Z",
    "guests": 2
  }'

# Check database
npx prisma studio
```

---

## Debug Mode

### Enable Verbose Logging

**Backend**:
```bash
DEBUG=* npm run dev
```

**Frontend**:
- Open DevTools (F12)
- Check Console tab for logs
- Check Network tab for API calls

### Check Logs

**Backend logs**:
- Should show request/response details
- Check for errors in console

**Browser logs**:
- DevTools → Console
- Look for red error messages
- Check Network tab for failed requests

---

## Getting Help

If you're stuck:

1. **Check logs first**
   - Backend console output
   - Browser console (F12)
   - Network tab in DevTools

2. **Verify all services running**
   ```bash
   curl http://localhost:4000/health
   curl http://localhost:3004
   ```

3. **Check environment variables**
   - Backend `.env` file
   - Frontend API URL

4. **Test with curl**
   - Isolate frontend vs backend issues
   - Verify API responses

5. **Check Prisma Studio**
   - Verify database data
   - Check table structure

---

**Last Updated**: November 7, 2025
