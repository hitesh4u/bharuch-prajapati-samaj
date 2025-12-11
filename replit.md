# Bharuch Prajapati Samaj Web Application

## Overview

A comprehensive full-stack web application for the Bharuch Prajapati Samaj community, featuring matrimonial services, blood donor management, member administration, and community notifications. The application is built with a modern tech stack and deployed on Replit with PostgreSQL database.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: React Query (TanStack Query) for server state
- **UI Framework**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme support
- **Form Management**: React Hook Form with Zod validation
- **Internationalization**: i18next for multilingual support (English/Gujarati)

### Backend Architecture
- **Runtime**: Node.js 20 with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL 16 with Drizzle ORM
- **Authentication**: Passport.js with local strategy
- **Session Management**: Express sessions with memory store
- **File Upload**: Multer for multipart form handling
- **API Design**: RESTful endpoints with JSON responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL with connection pooling
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Custom migration scripts and Drizzle Kit
- **File Storage**: Local file system with organized directory structure
- **Backup Strategy**: Automated Excel exports with scheduled backups

## Key Components

### Authentication System
- Mobile number-based registration (10-15 digits)
- Role-based access control (admin, user, matrimonial, cricketadmin)
- User approval workflow with admin oversight
- Session-based authentication with secure password hashing

### Matrimonial Module
- Profile creation with comprehensive details
- Photo upload functionality (up to 5 images, 5MB limit)
- Profile visibility controls and approval workflow
- Search and filtering capabilities
- Payment integration for premium features

### Blood Donor Management
- Donor registration with medical details
- Search functionality by blood type and location
- Excel import/export capabilities
- Active status management

### Member Management
- Comprehensive member directory
- Excel-based bulk import functionality
- Search and filtering by location, education, occupation
- Committee member designation

### Cricket Tournament System
- Tournament creation and management
- Team registration with player details (up to 15 players per team)
- Comprehensive form with Gujarati interface
- Payment status tracking and admin approval workflow
- T-shirt size management for players
- Team captain and vice-captain designation
- PAN card validation for team captains
- Registration fee: ₹6000

### Notification System
- WhatsApp integration via Twilio API
- SMS fallback for message delivery
- Scheduled broadcast functionality
- Admin notification recipients management
- Automated notifications for profile approvals

### Administration Panel
- User management and approval system with password reset functionality
- System settings configuration
- Payment verification dashboard
- Analytics and reporting features
- Bulk operations for data management
- Database backup system with Excel export
- Automated backup creation and download functionality

## Data Flow

1. **User Registration**: Mobile number → Validation → Database → Admin approval queue
2. **Profile Creation**: Form submission → Validation → File upload → Database → Admin review
3. **Search Operations**: User input → Backend filtering → Database query → Results display
4. **Notifications**: Trigger event → Message queue → Twilio API → Delivery confirmation
5. **File Operations**: Upload → Validation → Storage → Database reference → URL generation

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection pooling
- **drizzle-orm**: Type-safe database operations
- **passport**: Authentication middleware
- **multer**: File upload handling
- **twilio**: WhatsApp and SMS messaging
- **xlsx**: Excel file processing

### UI Libraries
- **@radix-ui/***: Accessible UI primitives
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form state management
- **zod**: Runtime type validation

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type safety
- **tailwindcss**: Utility-first CSS framework
- **esbuild**: Production bundling

## Deployment Strategy

### Replit Configuration
- **Runtime**: Node.js 20 with web server capabilities
- **Database**: PostgreSQL 16 provisioned module
- **Build Process**: Vite for frontend, esbuild for backend
- **Port Configuration**: 
  - Main server: 5000 (internal)
  - External access: 80 (public)
  - Development: 3333 (Vite dev server)

### Production Deployment
- **Platform**: Google Cloud Run (configured in .replit)
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`
- **Environment**: Production mode with optimized builds

### Environment Configuration
- Development: Relative API URLs, debug logging enabled
- Production: Absolute URLs, performance optimizations, security hardening

## Changelog
- June 21, 2025. Initial setup
- July 7, 2025. Implemented comprehensive screenshot protection system with ProtectedImage component, watermarking, and global keyboard/right-click restrictions
- July 14, 2025. Improved matrimonial search performance by reducing pagination from 10 to 6 records per page
- July 15, 2025. Fixed profile details modal to fetch complete profile data on-demand, resolving blank profile issue when clicking cards. Search now only fetches essential fields for performance, while detail modal loads complete data including contact info and family details
- July 15, 2025. Implemented comprehensive database backup system with Excel export functionality. Admin can create full database backups or matrimonial-specific backups, manage backup files, and download them with proper security restrictions
- July 19, 2025. Added password reset functionality for admin users. Administrators can now reset passwords for any user with proper validation, secure password hashing, and confirmation dialogs. Fixed password hashing consistency issue between admin reset and login system. Added helpful password reset contact information on login page for users experiencing login difficulties
- July 21, 2025. Completed bilingual User Accountability System implementation with comprehensive Gujarati translations. Fixed modal display logic to show only when users first access matrimonial features, not on every login. All existing users marked as acknowledged to prevent repetitive prompts. System now provides culturally appropriate experience for Gujarati-speaking users while maintaining full functionality for profile reporting and accountability enforcement
- July 26, 2025. Modified User Accountability System to display popup for ALL users every time they access the matrimonial section, regardless of previous acknowledgment status. This ensures consistent awareness of platform terms and responsible usage requirements across all users
- July 26, 2025. Implemented comprehensive performance optimization for matrimonial profile loading including database indexes, optimized queries, lazy image loading, query caching, and reduced data transfer. Added 18 database indexes for search queries, optimized frontend loading with better caching strategies, and enhanced image loading performance with lazy loading and async decoding
- July 26, 2025. Fixed critical matrimonial profile visibility bug where profiles with null isVisible field were being filtered out. Changed visibility filter from profile.isVisible to profile.isVisible !== false, treating null/undefined as visible by default. This resolved the issue where all profiles were loading from backend but not displaying in frontend
- July 26, 2025. CRITICAL FIX: Resolved matrimonial profile editing failures that users were experiencing. Fixed three major issues: (1) Backend permissions were too restrictive preventing users from editing their own profiles until approved, (2) Form validation was completely disabled causing TypeScript errors, (3) Date handling bug where birthDate conversion failed with "toISOString is not a function" error. Updated backend to allow users to edit their own profiles regardless of approval status, restored proper Zod validation in frontend form, and implemented robust date handling for both Date objects and string inputs in the database layer
- July 26, 2025. Updated navigation visibility controls: (1) Made /members route only visible to logged-in users for privacy, (2) Hidden /notebook-registration and /career-guidance from menu using display:none while keeping routes available for future use. Both desktop and mobile navigation updated with proper conditional rendering
- September 21, 2025. Implemented comprehensive Cricket Tournament Management System with complete database schema, backend API routes, and frontend Gujarati interface. Features include tournament creation, team registration with up to 15 players, captain/vice-captain designation, PAN card validation, T-shirt size management, payment tracking, and admin approval workflow. Created dedicated cricket tables (cricket_tournaments, cricket_teams, cricket_players) with proper relationships and validation
- September 21, 2025. Hidden family tree menu from navigation while keeping route accessible. Updated both desktop and mobile navigation using display:none style to match pattern of other hidden menu items
- October 1, 2025. Updated cricket tournament registration fee to ₹6000 and added comprehensive Gujarati rules (23 rules covering all tournament regulations). Enhanced error handling for authentication issues with auto-redirect to login on session expiry. Increased player limit from 12 to 15 players per team across frontend validation, backend validation, and tournament rules. Updated maximum teams from 16 to 25. Fixed critical validation bug where player schema required teamId before team creation, causing registration failures. Implemented complete team detail view and edit functionality: users can now view full team details including all 15 players with captain info, PAN card details, and payment status; added edit dialog with inline form allowing team owners to modify team name, captain details, and all player information while registration is pending. Created PATCH endpoint with ownership validation and security checks. All features verified with automated end-to-end testing
- October 1, 2025. Implemented Cricket Admin Role system for specialized cricket tournament management. Added "cricketadmin" role to user schema with dedicated Cricket Admin Panel accessible at /admin/cricket. Main admin retains full access to all features including cricket management, while cricketadmin users only have access to cricket tournament management (team approvals, payment verification). Updated role-based access control: backend routes accept both admin and cricketadmin roles for cricket endpoints, frontend uses ProtectedRoute with requiredRoles prop. Added Cricket Admin navigation link (ક્રિકેટ વહીવટ) visible to both admin and cricketadmin users. Main admin can assign cricketadmin role via user management page with Trophy icon indicator and orange badge styling. Role filter in admin users page includes cricketadmin option for easy user filtering
- November 7, 2025. Added comprehensive Excel export feature to Cricket Admin Panel. Administrators and cricket admins can now export all registered teams to a single Excel file with multiple tabs: one summary sheet showing all teams with key information (team name, captain, vice-captain, PAN card, player count, registration/payment status, tournament details) and individual tabs for each team showing complete player details (all 15 players with names, mobile numbers, and t-shirt sizes). Export button displays Gujarati text "Excel માં Export કરો" and generates timestamped files. Backend route includes proper role-based access control, Excel sheet name sanitization for 31-character limit, and handles special characters in team names
- December 2, 2025. Implemented gender-based matrimonial profile filtering: added gender field to users table, modified search function to automatically filter opposite-gender profiles (females see males, males see females). Gender is automatically saved to users table when creating a matrimonial profile. Fixed marksheet image display issue in student admin panel by adding Gujarati error handling and improved image loading states. Student registration marksheets now show proper error messages if images fail to load
- December 2, 2025. Fixed critical marksheet image upload issue by switching from file-based storage to base64 data URL mechanism. Changed upload endpoint to convert marksheet images to base64 data URLs (e.g., data:image/jpeg;base64,...) embedded directly in database, eliminating file path resolution issues. Uses same proven mechanism as matrimonial photo system. This resolves production issues with marksheet display and works reliably across all environments without disk file dependencies

## User Preferences

Preferred communication style: Simple, everyday language.