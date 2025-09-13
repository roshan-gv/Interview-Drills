# Interview Drills - MERN Application

A mini interview preparation application built with MERN stack featuring Google SSO authentication, drill management, and performance tracking.

## Features

- 🔐 Google OAuth authentication
- 📊 Dashboard with drill listings
- 🎯 Interactive 5-question drills
- 📈 Scoring and attempt history
- 🐳 Dockerized development environment
- ⚡ Performance optimized with caching
- 🛡️ Security best practices

## Quick Start

1. **Clone and setup environment:**
   ```bash
   git clone <repo-url>
   cd Interview_Drills
   cp .env.example .env
   # Edit .env with your Google OAuth credentials
   ```

2. **Start the application:**
   ```bash
   docker-compose up
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - MongoDB Express: http://localhost:8081

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:4000/auth/google/callback`
6. Copy Client ID and Secret to your `.env` file

## Environment Variables

See `.env.example` for all required environment variables.

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/me` - Current user info (requires auth)
- `GET /api/drills` - List all drills
- `GET /api/drills/:id` - Get drill details
- `POST /api/attempts` - Submit drill attempt
- `GET /api/attempts` - Get user's attempt history

## Testing

### Performance Testing
```bash
# Run k6 performance tests
k6 run k6/script.js
```

### API Testing
Import `postman_collection.json` into Postman or Insomnia.

## Development

### Backend Development
```bash
cd api
npm install
npm run dev
```

### Frontend Development
```bash
cd web
npm install
npm run dev
```

## Project Structure

```
Interview_Drills/
├── api/                 # Node.js/Express backend
├── web/                 # React frontend
├── k6/                  # Performance testing scripts
├── docs/                # Documentation and diagrams
├── docker-compose.yml   # Docker orchestration
├── .env.example         # Environment variables template
└── README.md           # This file
```

## Known Limitations

- Session storage is in-memory (not production-ready)
- No email verification
- Basic keyword matching for scoring
- No real-time features

## Next Steps

- [ ] Implement Redis for session storage
- [ ] Add LinkedIn OAuth
- [ ] Deploy to AWS (S3 + CloudFront for frontend, ECS for backend)
- [ ] Add email notifications
- [ ] Implement advanced scoring algorithms
- [ ] Add real-time collaboration features

## License

MIT
