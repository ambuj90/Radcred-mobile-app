# US Personal Finance App

## Overview
A personal finance mobile application for US users, built with Express.js backend and React Native frontend (to be added).

## Project Structure
```
/
├── package.json          # Root package with concurrently
├── server/               # Express.js backend
│   ├── package.json
│   └── src/
│       ├── index.js      # Main entry point
│       └── config/
│           ├── db.js     # MongoDB connection
│           └── constants.js  # US states, currency, tax brackets
└── client/               # React Native app (placeholder)
```

## Running the App
- `npm run dev` - Runs both server and client concurrently
- `npm run server` - Runs only the server

## Environment Variables
- `MONGODB_URI` - MongoDB connection string
- `PORT` - Server port (default: 3001)

## API Endpoints
- `GET /api/health` - Health check endpoint

## Tech Stack
- **Backend**: Express.js, Mongoose, JWT authentication
- **Database**: MongoDB
- **Frontend**: React Native (to be added)

## Recent Changes
- Dec 26, 2025: Initial monorepo structure created
