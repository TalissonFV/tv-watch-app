# TV Watch App

A Vue 3 + Node.js application for tracking TV shows and getting smart suggestions for what to watch during meals.

## Features

- **Show Management**: Add and track TV shows and movies
- **Progress Tracking**: Mark episodes as watched and track your progress
- **Smart Suggestions**: Get recommendations for what to watch during meals
- **Random Pick**: Can't decide? Let the app pick something for you
- **TMDB Integration**: Search and add shows from The Movie Database
- **Status Management**: Organize shows by status (Watching, Completed, Dropped, Plan to Watch)

## Tech Stack

### Frontend
- **Vue 3** with Composition API
- **TypeScript** for type safety
- **Vuetify 3** for UI components
- **Pinia** for state management
- **Vue Router** for navigation
- **Vite** for build tooling

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma** as ORM
- **PostgreSQL** as database
- **Zod** for validation

### Shared
- **TypeScript** types shared between frontend and backend

## Project Structure

```
tv-watch-app/
├── frontend/          # Vue 3 application
│   ├── src/
│   │   ├── components/    # Reusable Vue components
│   │   ├── views/         # Page components
│   │   ├── stores/        # Pinia stores
│   │   ├── types/         # TypeScript interfaces
│   │   ├── services/      # API calls
│   │   └── utils/         # Utility functions
├── backend/           # Node.js API
│   ├── src/
│   │   ├── controllers/   # Route handlers
│   │   ├── services/      # Business logic
│   │   ├── models/        # Data models
│   │   ├── types/         # TypeScript interfaces
│   │   └── middleware/    # Express middleware
│   └── prisma/        # Database schema
└── shared/            # Shared TypeScript types
    └── src/
        └── types/     # Common interfaces
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tv-watch-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   cd backend
   cp env.example .env
   # Edit .env with your database credentials
   ```

4. **Set up the database schema**
   ```bash
   cd backend
   npm run db:generate
   npm run db:push
   ```

5. **Start the development servers**
   ```bash
   # From the root directory
   npm run dev
   ```

This will start:
- Frontend on http://localhost:3000
- Backend on http://localhost:5000

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/tv_watch_db"

# Server
PORT=5000
NODE_ENV=development

# TMDB API (optional)
TMDB_API_KEY=your_tmdb_api_key_here
TMDB_BASE_URL=https://api.themoviedb.org/3
```

## Available Scripts

### Root (Monorepo)
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build all packages
- `npm run test` - Run tests for all packages

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## Database Schema

The app uses PostgreSQL with the following main entities:

- **Shows**: TV shows and movies
- **Episodes**: Individual episodes for TV shows
- **UserProgress**: Track watched episodes and progress

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/shows` - Get all shows
- `POST /api/shows` - Create a new show
- `GET /api/suggestions` - Get a suggestion for what to watch

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License
