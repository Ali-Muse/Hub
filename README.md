# CourseHub - Online Learning Platform

A comprehensive online learning platform built with React, Node.js, MongoDB, and Tailwind CSS. The system supports both student and admin roles with full course management capabilities.

## Features

### 🏠 Public Pages
- **Home**: Landing page with hero section and features
- **About Us**: Company information and contact details
- **Courses**: Browse and search all available courses
- **Course Details**: Detailed view with enrollment functionality

### 👤 Authentication
- User registration and login
- Role-based access control (Admin/Student)
- JWT token authentication
- Protected routes

### 🎓 Student Features
- Browse and search courses
- Enroll in courses
- View enrolled courses in dashboard
- Track learning progress
- Profile management

### 👨‍💼 Admin Features
- **Dashboard Overview**: Statistics and analytics
- **Course Management**: Create, edit, delete courses
- **Student Management**: View and manage student accounts
- **User Management**: Manage all users in the system
- **Profile Management**: Update admin profile

### 🔧 Technical Features
- Responsive design with Tailwind CSS
- Real-time form validation
- Error handling and loading states
- MongoDB database with Mongoose ODM
- RESTful API with Express.js
- Secure password hashing with bcrypt
- JWT-based authentication

## Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud instance)

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd CodeHub
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Setup

Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.mongodb.net/coursehub
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
```

**Note**: Replace the MongoDB URI with your actual MongoDB connection string. You can use:
- **MongoDB Atlas** (cloud): Get a free cluster at [mongodb.com](https://mongodb.com)
- **Local MongoDB**: Install MongoDB locally and use `mongodb://localhost:27017/coursehub`

### 5. Start the Backend Server
```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`

### 6. Start the Frontend Development Server
```bash
cd frontend
npm run dev
```

The frontend application will start on `http://localhost:5173`

## Usage

### Creating an Admin Account

1. Navigate to the registration page
2. Fill in your details
3. Select "Admin" as your role
4. Complete registration

### Creating Courses (Admin Only)

1. Log in as an admin
2. Go to Admin Dashboard
3. Navigate to the Courses tab
4. Use the "Add New Course" functionality

### Student Enrollment

1. Students can browse courses on the main courses page
2. Click on a course to view details
3. Click "Enroll Now" to enroll in the course
4. View enrolled courses in the Student Dashboard

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (Admin only)
- `PUT /api/courses/:id` - Update course (Admin only)
- `DELETE /api/courses/:id` - Delete course (Admin only)

### Enrollments
- `POST /api/enrollments` - Enroll in a course
- `GET /api/enrollments/student` - Get student enrollments

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Dashboard (Admin only)
- `GET /api/dashboard/stats` - Get dashboard statistics

## Project Structure

```
CodeHub/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # App entry point
│   ├── package.json       # Frontend dependencies
│   └── vite.config.js     # Vite configuration
└── README.md             # This file
```

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation using express-validator
- **CORS Protection**: Configured for secure cross-origin requests
- **Role-based Access**: Admin-only routes and functionality

## Deployment

### Backend Deployment
1. Set up environment variables on your hosting platform
2. Deploy to platforms like:
   - **Heroku**
   - **Railway**
   - **Render**
   - **DigitalOcean**

### Frontend Deployment
1. Build the project: `npm run build`
2. Deploy the `dist` folder to platforms like:
   - **Vercel**
   - **Netlify**
   - **GitHub Pages**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository or contact the development team.

---

**Happy Learning! 🎓**
