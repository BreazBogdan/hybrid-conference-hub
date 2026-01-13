# Backend API

Express.js server with JWT authentication and mock data storage.

## Endpoints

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

## Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

## Mock Data

All data is stored in JSON files in `/models/`:
- `users.json` - User accounts
- `sessions.json` - Conference sessions
- `speakers.json` - Speaker information
- `feedback.json` - Session feedback
- `checkin.json` - Check-in records
- `materials.json` - Session materials
- `map.json` - Map SVG and room definitions

## Environment Variables

Create a `.env` file with:
```
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

