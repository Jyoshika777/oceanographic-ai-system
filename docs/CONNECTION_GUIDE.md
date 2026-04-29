# Frontend-Backend Connection Guide

## Dynamic Connection Setup

The frontend and backend are **dynamically connected** and can work in different environments.

## How It Works

### Development Mode
- Frontend runs on: `http://localhost:5173`
- Backend runs on: `http://localhost:8000`
- **Vite Proxy**: Automatically forwards `/api/*` requests to backend
- **CORS**: Backend allows requests from frontend origin

### Production Mode
- Set `VITE_API_URL` environment variable to your backend URL
- Example: `VITE_API_URL=https://api.yourdomain.com`

## Connection Status

The frontend shows a connection indicator in the header:
- **Green "● Connected"**: Backend is reachable
- **Red "● Disconnected"**: Backend is not reachable

## Configuration

### Frontend Configuration

**Option 1: Using Vite Proxy (Development - Recommended)**
- No configuration needed
- Vite automatically proxies `/api` requests to `http://localhost:8000`

**Option 2: Using Environment Variable**
- Create `frontend/.env` file:
  ```
  VITE_API_URL=http://localhost:8000
  ```
- Or set in production:
  ```
  VITE_API_URL=https://your-backend-url.com
  ```

### Backend Configuration

CORS is already configured to allow:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternative React server)
- All origins in development (restrict in production)

## Testing Connection

1. **Check Backend Health:**
   ```bash
   curl http://localhost:8000/health
   ```
   Should return: `{"status":"healthy"}`

2. **Check Frontend Connection:**
   - Look for connection indicator in header
   - Try logging in
   - Check browser console for errors

3. **Check API Endpoints:**
   - Visit: `http://localhost:8000/docs`
   - Test endpoints directly

## Troubleshooting

### Frontend Can't Connect to Backend

1. **Check Backend is Running:**
   ```bash
   cd backend
   python -m uvicorn app.main:app --reload --port 8000
   ```

2. **Check CORS Settings:**
   - Backend should allow your frontend origin
   - Check `backend/app/main.py` CORS configuration

3. **Check Environment Variables:**
   - Frontend: `frontend/.env` with `VITE_API_URL`
   - Backend: `backend/.env` with database settings

4. **Check Ports:**
   - Backend: Port 8000
   - Frontend: Port 5173
   - Make sure ports are not blocked

5. **Check Browser Console:**
   - Look for CORS errors
   - Look for network errors
   - Check if requests are being made

### Common Issues

**Issue: CORS Error**
- Solution: Backend CORS is configured, but check if backend is running

**Issue: 404 Not Found**
- Solution: Check API endpoint paths match (`/api/v1/...`)

**Issue: Connection Timeout**
- Solution: Check backend is running and accessible

**Issue: 401 Unauthorized**
- Solution: Login first, token will be stored automatically

## Dynamic Features

✅ **Automatic Token Management**: JWT tokens stored and sent automatically
✅ **Connection Health Check**: Frontend checks backend status
✅ **Error Handling**: Network errors are caught and displayed
✅ **Environment Aware**: Works in dev and production
✅ **Proxy Support**: Vite proxy for seamless development

## Production Deployment

For production:

1. **Frontend:**
   ```env
   VITE_API_URL=https://api.yourdomain.com
   ```

2. **Backend CORS:**
   ```python
   allow_origins=[
       "https://yourdomain.com",
       "https://www.yourdomain.com"
   ]
   ```

3. **Build Frontend:**
   ```bash
   cd frontend
   npm run build
   ```

The connection is **fully dynamic** and adapts to your environment!

