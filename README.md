# Visa & Insurance Management System

Internal web-based management system for a Patriarchate to track people, visas, and insurances with automatic expiry monitoring.

## Features (V1)

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (ADMIN, STAFF, VIEW_ONLY)
- User management (create, list, deactivate)

### Core CRUD Operations
- **People**: Create, read, update, delete people records
- **Visas**: Track visas linked to people with expiry dates
- **Insurances**: Track insurance policies linked to people with expiry dates

### Document Expiry Tracking
- Automatic status updates: VALID, EXPIRING (within 30 days), EXPIRED
- Daily scheduled job to update document statuses
- Dashboard endpoints for quick overview:
  - Visas expiring in next 30 days
  - Insurances expiring in next 30 days
  - Total counts by status

### Excel Operations
- Export visas and insurances to Excel (all or expiring only)
- Bulk import from Excel with fixed template
- Error reporting during import

### Dashboard
- Real-time statistics (total people, visas, insurances)
- Status breakdown (valid, expiring, expired)
- Recent activity log

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: NestJS 10+ (TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (passport-jwt)
- **Scheduling**: @nestjs/schedule
- **Excel**: exceljs
- **Validation**: class-validator, class-transformer

## Prerequisites

- Node.js 18 or higher
- PostgreSQL 12 or higher
- npm or yarn

## Installation

1. **Clone and navigate to the project:**
   ```bash
   cd "visa and insurance managment system"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your PostgreSQL connection string and JWT secret
   ```

4. **Set up database:**
   ```bash
   # Create database migrations
   npm run prisma:migrate
   
   # Generate Prisma client
   npm run prisma:generate
   
   # Seed database with default users
   npm run prisma:seed
   ```

## Running the Application

### Development
```bash
npm run start:dev
```
The server will start on `http://localhost:3000`

### Production
```bash
npm run build
npm run start:prod
```

### Database Management
```bash
# Launch Prisma Studio (visual database browser)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate -- --name <migration_name>
```

## API Endpoints

### Authentication
- `POST /auth/login` - Login and get JWT token

### Users
- `GET /users` - List all users (ADMIN, STAFF only)
- `POST /users` - Create new user (ADMIN only)
- `GET /users/:id` - Get user details
- `DELETE /users/:id` - Deactivate user (ADMIN only)

### People
- `GET /people` - List all people
- `POST /people` - Create person (ADMIN, STAFF)
- `GET /people/:id` - Get person details with visas and insurances
- `PUT /people/:id` - Update person (ADMIN, STAFF)
- `DELETE /people/:id` - Delete person (ADMIN only)

### Visas
- `GET /visas` - List all visas
- `POST /visas` - Create visa (ADMIN, STAFF)
- `GET /visas/:id` - Get visa details
- `GET /visas/person/:personId` - Get visas for a specific person
- `PUT /visas/:id` - Update visa (ADMIN, STAFF)
- `DELETE /visas/:id` - Delete visa (ADMIN only)

### Insurances
- `GET /insurances` - List all insurances
- `POST /insurances` - Create insurance (ADMIN, STAFF)
- `GET /insurances/:id` - Get insurance details
- `GET /insurances/person/:personId` - Get insurances for a specific person
- `PUT /insurances/:id` - Update insurance (ADMIN, STAFF)
- `DELETE /insurances/:id` - Delete insurance (ADMIN only)

### Document Expiry
- `GET /document-expiry/expiring-visas` - Visas expiring in 30 days
- `GET /document-expiry/expiring-insurances` - Insurances expiring in 30 days
- `GET /document-expiry/expired` - All expired documents

### Dashboard
- `GET /dashboard` - Dashboard statistics
- `GET /dashboard/activity` - Recent activity log

### Excel
- `GET /excel/export-visas` - Export visas to Excel (query param: `?expiringOnly=true`)
- `GET /excel/export-insurances` - Export insurances to Excel (query param: `?expiringOnly=true`)
- `POST /excel/import` - Import data from Excel (ADMIN only)

## Default Credentials

After seeding, use these credentials to log in:

**Admin User**
- Email: `admin@patriarchate.local`
- Password: `admin123`

**Staff User**
- Email: `staff@patriarchate.local`
- Password: `staff123`

⚠️ **Change these credentials in production!**

## Database Schema

### Users
- id, email, password, firstName, lastName, role, isActive, timestamps

### People
- id, firstName, lastName, email, phone, notes, timestamps

### Visas
- id, personId, documentNo, visaType, issuedDate, expiryDate, status, notes, timestamps

### Insurances
- id, personId, policyNo, insuranceType, provider, issuedDate, expiryDate, status, notes, timestamps

### NotificationLog
- id, documentId, documentType, personId, message, status, timestamps

## Scheduled Tasks

### Document Status Update (Daily at Midnight)
- Updates all visa and insurance statuses based on expiry dates
- Marks documents as EXPIRED, EXPIRING, or VALID
- Logs execution results

## Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## Development Scripts

```bash
# Format code with Prettier
npm run format

# Lint code with ESLint
npm run lint
```

## Future Enhancements (V2+)

- Email notifications for expiring/expired documents
- SMS notifications
- File upload capabilities
- User activity audit logs
- Advanced filtering and search
- Soft deletes
- Document renewal tracking
- Multiple document versions per person
- Bulk operations API
- Reporting and analytics

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env file
- Ensure PostgreSQL user has appropriate permissions

### Port Already in Use
- Change PORT in .env file
- Or kill the process using port 3000: `lsof -ti:3000 | xargs kill -9` (macOS/Linux)

### Prisma Migration Errors
- Check database is empty for first migration
- Run `npm run prisma:migrate -- --skip-generate` to skip client generation

## Project Structure

```
src/
  ├── main.ts                 # Application entry point
  ├── app.module.ts           # Root module
  ├── auth/                   # Authentication (JWT, strategies, guards)
  ├── users/                  # User management
  ├── people/                 # People CRUD
  ├── visas/                  # Visa CRUD
  ├── insurances/             # Insurance CRUD
  ├── dashboard/              # Dashboard statistics
  ├── document-expiry/        # Expiry tracking & scheduled tasks
  ├── excel/                  # Excel import/export
  └── prisma/                 # Database service

prisma/
  ├── schema.prisma           # Database schema
  ├── seed.ts                 # Database seeding
  └── migrations/             # Database migrations

test/                         # E2E tests
```

## License

UNLICENSED - Internal use only

## Contact & Support

For issues or feature requests, contact the development team.
