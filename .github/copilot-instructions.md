<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Is-Used Marketplace API - Copilot Instructions

This is a Node.js Express TypeScript API for a marketplace where users can buy and sell used items.

## Project Structure
- **src/config/** - Database and application configuration
- **src/controllers/** - Request handlers and business logic
- **src/routes/** - API route definitions
- **src/models/** - MongoDB/Mongoose data models
- **src/middleware/** - Authentication and other middleware
- **src/types/** - TypeScript type definitions

## Key Technologies
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **MongoDB** with **Mongoose** - Database and ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **nodemon** - Development auto-reload

## API Endpoints
### Authentication (/api/auth)
- POST /register - User registration
- POST /login - User login
- POST /logout - User logout
- GET /me - Get current user
- POST /refresh-token - Refresh JWT token
- POST /change-password - Change user password
- POST /forgot-password - Request password reset
- POST /reset-password - Reset password with token

### Users (/api/users)
- POST / - Create new user
- GET / - Get all users
- GET /:id - Get user by ID
- PUT /:id - Update user
- DELETE /:id - Delete user
- GET /:id/sold-items - Get items sold by user
- GET /:id/bought-items - Get items bought by user

## Development Guidelines
- Use TypeScript interfaces for all data structures
- Implement proper error handling with try-catch blocks
- Use async/await for asynchronous operations
- Follow RESTful API conventions
- Include proper validation for all inputs
- Use appropriate HTTP status codes
- Implement authentication middleware where needed
- Follow the established controller pattern with static methods

## Environment Variables
- Check .env file for required configuration
- Always validate environment variables in production
- Use proper error handling for missing configuration
