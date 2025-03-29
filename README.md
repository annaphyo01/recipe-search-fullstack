# 15149806-SYP-webapi

# Recipe Search & Management App

A full-stack web application that allows users to register, log in, search and manage recipes, ingredients, and meal plans. The application supports both viewer and admin roles with secure authentication and validation.

---

##  Live Links

- **Frontend**: [(https://unitcontact-cinemaoptic-3001.codio-box.uk/login)]
- **Backend API**: [(https://unitcontact-cinemaoptic-3000.codio-box.uk)]
- **📘 API Documentation (Redoc)**: [(https://unitcontact-cinemaoptic.codio-box.uk/recipe-api/docs/openapi/index.html)]

---

## Tech Stack

- **Frontend**: ReactJS (SPA) + Ant Design  
- **Backend**: Node.js + Koa.js + MySQL  
- **Authentication**: JWT-based Auth (viewer/admin roles)  
- **Validation**: Joi for request body schema validation  
- **Testing**: Jest + Supertest (using a separate test database)  
- **Security & Performance**:
  - ✅ Custom Logger Middleware
  - ✅ ETag for caching
  - ✅ Rate Limiting Middleware
  - ✅ Content Negotiation Middleware

---

##  Setup Instructions

### 1. Clone and Install Dependencies

git clone (https://github.coventry.ac.uk/phyos2/15149806-SYP-webapi.git)
cd recipe-api
npm install

## 2. Configure Environment
Create two files:

.env for development
.env.test for testing

Example .env:

DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=recipe_db
JWT_SECRET=mysecretkey
DB_CHARSET=utf8mb4

## 3. Create Databases
CREATE DATABASE recipe_db;
CREATE DATABASE recipe_test_db;

Then export the schema and import into the test DB:

bash
mysqldump -u root -p --no-data recipe_db > schema.sql
mysql -u root -p recipe_test_db < schema.sql

Environment Configuration
Before running the backend, add your environment files:

bash
cp .env.example .env
cp .env.test.example .env.test

Then update your credentials:

DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=recipe_db
JWT_SECRET=your_jwt_secret

## 4. Start Backend
bash
cd recipe-api
node index.js

## 5. Frontend Setup (frontend/)
bash
cd frontend
npm install
npm start

## 6. Running Tests
npm test
Uses a dedicated recipe_test_db

Covers authentication, recipes, ingredients, and meal plans

Includes validation, middleware, edge cases, and HATEOAS


