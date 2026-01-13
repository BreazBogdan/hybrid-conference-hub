# Hybrid Conference Hub

A full-stack demo platform for hybrid conference management with React frontend and Node.js backend.

## Features

-  Authentication (JWT)
-  Session management with filters
-  Check-in with QR code and PDF badge generation
-  Interactive SVG map with zoom and pan
-  Networking based on shared interests
-  Live sessions page (visual placeholder for Zoom integration)
-  Feedback system
-  Materials page

## Project Structure

```
hybrid-conference-hub/
├── backend/          # Node.js + Express API
└── frontend/         # React + Vite frontend
```

## Setup Instructions

### Backend

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```env
   PORT=5000
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   ```

4. Start the server:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:5000`

### Frontend

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

   Frontend will run on `http://localhost:3000`
```

Then update the `password_hash` field in `backend/models/users.json` for the demo users.

## Technologies

- **Frontend**: React 18, React Router v6, Tailwind CSS, Vite
- **Backend**: Node.js, Express, JWT, bcryptjs
- **PDF Generation**: pdf-lib
- **QR Code**: qrcode
- **Data**: JSON mock files (ready for PostgreSQL migration)

## Development Notes

- All data is stored in JSON files in `/backend/models/`
- Badge generation creates PDF files with participant information
- Map is SVG-based with interactive zoom and pan
- Networking recommendations based on shared interests (placeholder logic)
- Live sessions page shows visual interface (Zoom API integration pending)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Sessions
- `GET /api/sessions` - Get all sessions
- `GET /api/sessions/filter?day=&track=&speaker_id=` - Filter sessions
- `GET /api/sessions/live` - Get live sessions

### Check-in
- `POST /api/checkin/qr` - Generate QR code
- `POST /api/checkin/validate` - Validate QR code
- `GET /api/checkin/badge/:userId` - Generate PDF badge

### Map
- `GET /api/map` - Get map data

### Networking
- `GET /api/networking/recommendations` - Get user recommendations

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/session/:sessionId` - Get session feedback

### Materials
- `GET /api/materials` - Get all materials
- `GET /api/materials/session/:sessionId` - Get session materials

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

## License

MIT

