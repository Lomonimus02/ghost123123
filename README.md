# Bakedealers Restaurant Website

A modern, iOS-like minimalistic restaurant website with admin panel for managing menu items and categories.

## Features

### Customer Experience
- **Clean Navigation**: Minimalist header with only cart access for distraction-free browsing
- **Modern Design**: iOS-inspired minimalistic design with smooth animations
- **Menu Display**: Beautiful grid layout with perfectly fitted square images
- **Shopping Cart**: Add items to cart, manage quantities, and view total in AED (persists across page reloads)
- **Category Navigation**: Smooth transitions between menu categories
- **Interactive Animations**: Staggered item animations and smooth microinteractions
- **Responsive Design**: Works perfectly on all devices
- **Currency**: All prices displayed in AED (United Arab Emirates Dirham)

### Admin Features
- **Secure Authentication**: Admin login system accessible only via direct URL `/admin-login` (no navigation button)
- **Menu Management**: Complete CRUD operations for menu items and categories
- **Image Support**: Upload images directly or add via URL (JPEG, PNG, WebP up to 5MB)
- **Availability Toggle**: Mark items as available/unavailable
- **Database Integration**: Uses Neon PostgreSQL database

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Neon)
- **Authentication**: NextAuth.js
- **ORM**: Prisma
- **Styling**: Tailwind CSS with custom iOS-like components

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Access to the Neon database (already configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Generate Prisma client:
```bash
npx prisma generate
```

3. Push database schema (already done):
```bash
npx prisma db push
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### First Time Setup

1. Visit the website at `http://localhost:3000`
2. Go to admin login: `http://localhost:3000/admin-login`
3. Click "Setup Admin Account" to create the default admin and categories
4. Login with:
   - **Email**: `admin@bakedealers.com`
   - **Password**: `admin123`

## Admin Panel Features

### Dashboard Overview
- View statistics (total items, available/unavailable items, categories)
- See recent items added
- Quick navigation between sections

### Menu Items Management
- **Add Items**: Create new menu items with name, description, price, image, and category
- **Edit Items**: Update existing items
- **Delete Items**: Remove items from the menu
- **Toggle Availability**: Mark items as available or unavailable
- **Image Support**: 
  - Upload images directly from your computer (JPEG, PNG, WebP up to 5MB)
  - Or add images via URL
  - Automatic image preview and validation

### Categories Management
- **Add Categories**: Create new menu categories
- **Edit Categories**: Update category names and descriptions
- **Delete Categories**: Remove empty categories (categories with items cannot be deleted)

## Database Schema

### Admin Table
- `id`: Unique identifier
- `email`: Admin email (unique)
- `password`: Hashed password
- `name`: Admin name
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Category Table
- `id`: Unique identifier
- `name`: Category name (unique)
- `description`: Optional category description
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Item Table
- `id`: Unique identifier
- `name`: Item name
- `description`: Optional item description
- `price`: Item price (decimal)
- `image`: Optional image URL
- `available`: Availability status (boolean)
- `categoryId`: Foreign key to category
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## API Endpoints

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth.js authentication

### Admin Setup
- `POST /api/admin/setup` - Create default admin and categories

### Items Management
- `GET /api/admin/items` - Get all items
- `POST /api/admin/items` - Create new item
- `PUT /api/admin/items/[id]` - Update item
- `DELETE /api/admin/items/[id]` - Delete item

### Categories Management
- `GET /api/admin/categories` - Get all categories
- `POST /api/admin/categories` - Create new category
- `PUT /api/admin/categories/[id]` - Update category
- `DELETE /api/admin/categories/[id]` - Delete category

## Security Features

- **Protected Routes**: Admin routes are protected by middleware
- **Session Management**: Secure session handling with NextAuth.js
- **Password Hashing**: Passwords are hashed using bcryptjs
- **Input Validation**: Server-side validation for all inputs
- **CSRF Protection**: Built-in CSRF protection with NextAuth.js

## Deployment

The application is ready for deployment on platforms like Vercel, Netlify, or any Node.js hosting service.

### Environment Variables for Production

Make sure to set these environment variables:

```env
DATABASE_URL="your-neon-database-url"
NEXTAUTH_URL="your-production-url"
NEXTAUTH_SECRET="your-secure-secret-key"
```

## Default Credentials

**Admin Login:**
- Email: `admin@bakedealers.com`
- Password: `admin123`

**Important**: Change the default password after first login in a production environment.

## Support

For any issues or questions, please check the code comments or create an issue in the repository.