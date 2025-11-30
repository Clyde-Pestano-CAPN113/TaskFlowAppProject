TaskFlow-mini — Backend
-----------------------

Setup:
1. Copy .env.example to .env and edit (MONGODB_URI, JWT_SECRET).
2. npm install
3. npm run dev   # requires nodemon, or npm start

Endpoints:
POST /api/auth/register
POST /api/auth/login
POST /api/projects  (auth required - Bearer token)
GET  /api/projects  (auth required)
POST /api/tasks
GET  /api/tasks/project/:projectId
