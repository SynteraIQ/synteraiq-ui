# SynteraIQ UI - Multi-App Frontend Platform

A comprehensive frontend platform for SynteraIQ's CapEx management system, featuring three distinct applications that work together to provide a complete user experience from marketing to enterprise management.

## 🏗️ Application Architecture

The SynteraIQ UI platform consists of three main applications, each serving a specific purpose in the user journey:

### 1. **Website App** (`apps/website`) - Marketing & Landing
- **URL**: `http://localhost:3001/`
- **Purpose**: Public-facing marketing site and user onboarding
- **Target Users**: Prospective customers, new users, general public
- **Key Features**:
  - Modern, professional landing page
  - Product showcase and feature highlights
  - User registration and signup flow
  - OTP verification process
  - Account creation and provisioning
  - Seamless navigation to other apps
- **User Flow**: Landing → Signup → OTP Verification → Account Creation → Dashboard

### 2. **Admin App** (`apps/admin`) - Administrative Interface
- **URL**: `http://localhost:3000/`
- **Purpose**: Platform administration and management
- **Target Users**: System administrators, account managers, CapEx administrators
- **Key Features**:
  - User and account management
  - Schema management for data validation
  - Organization and department setup
  - Role-based access control
  - System configuration and settings
  - Multi-tenant account administration
  - CapEx approval workflows
  - Financial model management
- **User Flow**: Authentication → Role-based Dashboard → Administrative Tasks

### 3. **Runtime App** (`apps/runtime`) - End-User Application
- **URL**: `http://localhost:3002/`
- **Purpose**: Main application interface for end users
- **Target Users**: CapEx managers, project managers, finance teams, general users
- **Key Features**:
  - CapEx proposal creation and management
  - AOP (Annual Operating Plan) management
  - Project tracking and execution
  - Approval workflows and decision tracking
  - Financial analysis and reporting
  - AI assistant integration
  - Document management
  - Real-time collaboration
- **User Flow**: Authentication → User Dashboard → CapEx Management → Workflows

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:5001` (optional for frontend-only development)

### Installation & Setup

```bash
# 1. Install dependencies
npm install

# 2. Start all three frontend applications
./start-apps.sh

# 3. Access the applications:
# Website: http://localhost:3001 (Marketing & Signup)
# Admin: http://localhost:3000 (Administration)
# Runtime: http://localhost:3002 (End-user app)
```

### Individual App Development

```bash
# Start specific apps for development
npm run dev:website  # Website app on port 3001
npm run dev:admin    # Admin app on port 3000  
npm run dev:runtime  # Runtime app on port 3002

# Or start all apps concurrently
npm run dev
```

## 🔐 Authentication & User Management

### Multi-Tenant Architecture
- **Account-based isolation**: Each customer gets their own account
- **Organization hierarchy**: Multiple organizations per account
- **Role-based access**: Different permissions per user role
- **JWT-based authentication**: Secure token management

### User Roles & Access
1. **Account Admin**: Full account management, user administration
2. **Organization Admin**: Organization-specific management
3. **CapEx Admin**: CapEx-specific workflows and approvals
4. **Regular User**: Standard CapEx management tasks
5. **Viewer**: Read-only access to reports and data

### Authentication Flow
```
Website (3001) → Signup → OTP Verification → Account Creation
     ↓
Admin (3000) → Login → Role-based Dashboard
     ↓
Runtime (3002) → Login → User-specific Interface
```

## 🎨 Design System & UI Components

### Shared Component Library
- **Location**: `packages/ui-kit/components/`
- **Framework**: Radix UI + Tailwind CSS
- **Icons**: Lucide React
- **Themes**: Consistent design across all apps

### Key Components
- `Button` - Primary action components with variants
- `Card` - Content containers and layouts
- `Input` - Form inputs with validation
- `Select` - Dropdown selections
- `Badge` - Status indicators and labels
- `Modal` - Overlay dialogs and forms
- `Table` - Data display and management
- `Chart` - Data visualization components

## 📱 Responsive Design

All applications are built with mobile-first responsive design:
- **Mobile**: 320px - 768px (touch-optimized)
- **Tablet**: 768px - 1024px (hybrid interface)
- **Desktop**: 1024px+ (full-featured interface)

## 🔧 Configuration & Environment

### Environment Variables

Create `.env.local` in each app directory:

```bash
# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5001
NEXT_PUBLIC_AUTH_ENABLED=true

# App-specific Settings
NEXT_PUBLIC_APP_NAME=SynteraIQ
NEXT_PUBLIC_APP_VERSION=1.0.0

# Feature Flags
NEXT_PUBLIC_ENABLE_AI_ASSISTANT=true
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

### API Integration

Shared API configuration across all apps:

```typescript
// lib/api.ts
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      VALIDATE: '/auth/validate',
      ME: '/auth/me',
      REFRESH: '/auth/refresh'
    },
    ACCOUNTS: {
      SIGNUP: '/accounts/signup-requests',
      PROVISION: '/accounts/signup-requests/{id}/provision'
    },
    CAPEX: {
      PROPOSALS: '/capex/proposals',
      AOP: '/capex/aop',
      APPROVALS: '/capex/approvals'
    }
  }
}
```

## 🚀 Deployment & Production

### Production Build

```bash
# Build all applications
npm run build

# Start production servers
npm run start:website  # Website on port 3001
npm run start:admin    # Admin on port 3000
npm run start:runtime  # Runtime on port 3002
```

### Docker Deployment

```bash
# Build Docker images for each app
docker build -f apps/website/Dockerfile -t synteraiq-website .
docker build -f apps/admin/Dockerfile -t synteraiq-admin .
docker build -f apps/runtime/Dockerfile -t synteraiq-runtime .

# Run containers
docker run -p 3001:3000 synteraiq-website
docker run -p 3000:3000 synteraiq-admin
docker run -p 3002:3000 synteraiq-runtime
```

## 📊 Monitoring & Analytics

### Built-in Features
- **Error Tracking**: Comprehensive error boundaries and logging
- **Performance Monitoring**: Next.js built-in analytics
- **User Analytics**: Custom tracking hooks for user behavior
- **Real-time Monitoring**: Live status of all applications

### Development Tools
- **Hot Reload**: Instant updates during development
- **TypeScript**: Full type safety across all applications
- **ESLint**: Code quality and consistency
- **Prettier**: Automatic code formatting

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure, stateless authentication
- **Role-based Access**: Granular permission control
- **Multi-tenant Isolation**: Complete data separation
- **Session Management**: Secure session handling

### Data Protection
- **CORS Configuration**: Secure cross-origin requests
- **Input Validation**: Comprehensive data validation
- **XSS Protection**: React's built-in protection
- **CSRF Protection**: Cross-site request forgery prevention

## 🤝 Development Workflow

### Getting Started for Developers

```bash
# 1. Clone the repository
git clone <repository>
cd synteraiq-ui

# 2. Install dependencies
npm install

# 3. Start backend (in separate terminal)
cd ../synteraiq-engine/apps/api
python -m uvicorn main:app --reload --port 5001

# 4. Start frontend applications
./start-apps.sh

# 5. Access the applications:
# Website: http://localhost:3001 (Marketing & Signup)
# Admin: http://localhost:3000 (Administration)
# Runtime: http://localhost:3002 (End-user app)
```

### Development Commands

```bash
# Development
npm run dev              # Start all apps in development mode
npm run dev:website      # Start website app only
npm run dev:admin        # Start admin app only
npm run dev:runtime      # Start runtime app only

# Building
npm run build            # Build all apps for production
npm run build:website    # Build website app only
npm run build:admin      # Build admin app only
npm run build:runtime    # Build runtime app only

# Testing
npm run test             # Run all tests
npm run test:website     # Test website app
npm run test:admin       # Test admin app
npm run test:runtime     # Test runtime app

# Linting
npm run lint             # Lint all code
npm run lint:fix         # Fix linting issues
```

## 📄 License

This project is proprietary software. All rights reserved.

---

## 🎯 Application Overview Summary

| Application | Port | Purpose | Primary Users |
|-------------|------|---------|---------------|
| **Website** | 3001 | Marketing & Signup | Prospective customers, new users |
| **Admin** | 3000 | Administration | System admins, account managers |
| **Runtime** | 3002 | End-user App | CapEx managers, project teams |

### Key Benefits
- **Unified Experience**: Seamless transition between applications
- **Role-based Access**: Appropriate interfaces for different user types
- **Scalable Architecture**: Independent apps that can scale separately
- **Modern Development**: Next.js 14, TypeScript, and modern tooling
- **Enterprise Ready**: Multi-tenant, secure, and production-ready