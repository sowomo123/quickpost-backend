# Gedu Backend API

A Node.js/Express backend API for the Gedu application with TypeScript, Prisma, and Supabase integration.

## Features

- 🔐 **Authentication**: Supabase Auth integration
- 📚 **Articles**: Dev.to API integration for fetching articles
- 🔖 **Bookmarks**: User bookmark management
- 👤 **User Profiles**: User profile management
- 🛡️ **Security**: Helmet, CORS, rate limiting
- 📊 **Logging**: Winston logging
- 🗄️ **Database**: PostgreSQL with Prisma ORM

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database
- Supabase account

## Getting Started

### 1. Installation

```bash
cd backend
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your variables:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/gedu_db"

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here

# Dev.to API (optional)
DEVTO_API_KEY=your_devto_api_key

# CORS Origins
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

### 3. Database Setup

Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout
- `GET /api/auth/me` - Get current user

### Articles
- `GET /api/articles` - Get articles from Dev.to
- `GET /api/articles/:id` - Get single article
- `GET /api/articles/search/:query` - Search articles

### Bookmarks
- `GET /api/bookmarks` - Get user bookmarks
- `POST /api/bookmarks` - Add bookmark
- `DELETE /api/bookmarks/:id` - Remove bookmark
- `DELETE /api/bookmarks/article/:articleId` - Remove bookmark by article ID
- `GET /api/bookmarks/check/:articleId` - Check if article is bookmarked

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/stats` - Get user statistics

### Health Check
- `GET /health` - Server health check

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## Project Structure

```
backend/
├── src/
│   ├── middleware/
│   │   ├── auth.ts          # Authentication middleware
│   │   └── errorHandler.ts  # Error handling middleware
│   ├── routes/
│   │   ├── auth.ts          # Authentication routes
│   │   ├── articles.ts      # Article routes
│   │   ├── bookmarks.ts     # Bookmark routes
│   │   └── users.ts         # User routes
│   ├── utils/
│   │   └── logger.ts        # Winston logger configuration
│   └── index.ts             # Main server file
├── prisma/
│   └── schema.prisma        # Database schema
├── package.json
├── tsconfig.json
└── .env.example
```

## Authentication

The API uses Supabase for authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer your_jwt_token
```

## Error Handling

The API returns standardized error responses:

```json
{
  "error": {
    "message": "Error description"
  }
}
```

## Rate Limiting

The API implements rate limiting:
- 100 requests per 15 minutes per IP address

## CORS

CORS is configured to allow requests from your frontend application. Update the `CORS_ORIGINS` environment variable to include your frontend URL.

## Logging

The application uses Winston for logging:
- Error logs: `logs/error.log`
- Combined logs: `logs/combined.log`
- Console output in development mode

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License
