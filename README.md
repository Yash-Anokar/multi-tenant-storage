# Multi-Tenant Object Storage with Usage-Based Billing

Production-ready full-stack application for user-scoped object storage with JWT authentication, usage metering, billing, and a React dashboard.

## Folder Structure

```text
.
|-- backend
|   |-- .env.example
|   |-- package.json
|   `-- src
|       |-- app.js
|       |-- server.js
|       |-- config
|       |   |-- db.js
|       |   |-- env.js
|       |   `-- logger.js
|       |-- constants
|       |   `-- billing.js
|       |-- controllers
|       |   |-- admin.controller.js
|       |   |-- auth.controller.js
|       |   |-- billing.controller.js
|       |   |-- file.controller.js
|       |   `-- usage.controller.js
|       |-- middlewares
|       |   |-- admin.middleware.js
|       |   |-- auth.middleware.js
|       |   |-- error.middleware.js
|       |   `-- upload.middleware.js
|       |-- models
|       |   |-- billing.model.js
|       |   |-- file.model.js
|       |   |-- usage.model.js
|       |   `-- user.model.js
|       |-- routes
|       |   |-- admin.routes.js
|       |   |-- auth.routes.js
|       |   |-- billing.routes.js
|       |   |-- file.routes.js
|       |   |-- index.js
|       |   `-- usage.routes.js
|       |-- services
|       |   |-- admin.service.js
|       |   |-- auth.service.js
|       |   |-- billing.service.js
|       |   |-- file.service.js
|       |   |-- usage.service.js
|       |   `-- storage
|       |       |-- index.js
|       |       |-- local.storage.js
|       |       `-- s3.storage.js
|       `-- utils
|           |-- apiError.js
|           |-- apiResponse.js
|           |-- asyncHandler.js
|           |-- billing.js
|           `-- date.js
|-- frontend
|   |-- .env.example
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   `-- src
|       |-- App.jsx
|       |-- main.jsx
|       |-- components
|       |   |-- AuthForm.jsx
|       |   |-- FileTable.jsx
|       |   |-- FileUpload.jsx
|       |   |-- Layout.jsx
|       |   |-- ProtectedRoute.jsx
|       |   |-- StatCard.jsx
|       |   `-- UsageChart.jsx
|       |-- context
|       |   `-- AuthContext.jsx
|       |-- pages
|       |   |-- BillingPage.jsx
|       |   |-- DashboardPage.jsx
|       |   |-- LoginPage.jsx
|       |   |-- RegisterPage.jsx
|       |   `-- UsagePage.jsx
|       |-- services
|       |   |-- api.js
|       |   |-- auth.service.js
|       |   |-- billing.service.js
|       |   |-- file.service.js
|       |   `-- usage.service.js
|       `-- styles
|           `-- global.css
`-- package.json
```

## Setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. Run `npm run install:all`.
4. Start the backend with `npm run dev:backend`.
5. Start the frontend with `npm run dev:frontend`.

## Pricing

- Storage: `INR 5 / GB`
- Requests: `INR 1 / 100 requests`

## Admin Access

Use `ADMIN_EMAILS` in `backend/.env` to mark specific emails as admins at registration time.
