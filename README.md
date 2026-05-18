# GigFlow - Smart Leads Dashboard

A production-grade full-stack leads management dashboard built with React, Vite, TypeScript, Node.js, Express, and local mock database persistence.

## 🚀 Key Features Implemented
- **Strict JWT Authentication**: Secure user login and automatic profile storage using bcryptjs hashing.
- **Role-Based Access Control (RBAC)**: Admins have full access (including delete permissions), while Sales users are restricted from destructive actions.
- **Performance Optimized Search**: Custom 500ms Debounce Hook layer to prevent database flood.
- **Real-time Business Intelligence**: Dashboard overview stats cards (Total Contacts, Conversion %, Active Funnel).
- **Data Portability**: Clean single-click CSV data exporter service.

## 🛠️ Local Setup Instructions
1. **Backend**: `cd backend && npm install && npm run dev`
2. **Frontend**: `cd frontend && npm install && npm run dev`
