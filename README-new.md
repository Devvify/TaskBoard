# TaskBoard - Micro-SaaS Productivity Tool

A comprehensive task management application built with modern web technologies, featuring real-time collaboration, drag-and-drop interface, and advanced productivity features.

## 🚀 Features

### Core Functionality
- **Task Management**: Create, update, delete, and organize tasks with statuses (todo, in-progress, review, done)
- **Project Organization**: Group tasks into projects with color coding and progress tracking
- **Drag & Drop**: Intuitive task reordering and status changes using react-beautiful-dnd
- **Real-time Updates**: Live collaboration with WebSocket integration
- **User Authentication**: Secure login/registration with JWT tokens
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Advanced Features
- **Export Capabilities**: Generate PDF and Excel reports of tasks and projects
- **Analytics Dashboard**: Track productivity metrics and completion trends
- **Priority Management**: Set task priorities (low, medium, high) with visual indicators
- **Due Date Tracking**: Set and monitor task deadlines
- **Comments System**: Add comments to tasks for better collaboration
- **Search & Filtering**: Find tasks quickly with advanced search capabilities

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript** - Modern React with full type safety
- **Redux Toolkit** - Predictable state management
- **Material-UI (MUI)** - Beautiful, accessible UI components
- **React Beautiful DnD** - Smooth drag-and-drop functionality
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing
- **Vite** - Fast development and build tool

### Backend
- **Node.js** + **Express** - Server framework
- **TypeScript** - Type-safe backend development
- **MySQL** - Relational database for data persistence
- **Socket.IO** - WebSocket server for real-time features
- **JWT** - Secure authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation
- **Rate Limiting** - API protection

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn package manager

### Installation

1. **Install frontend dependencies**
   ```bash
   npm install
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

3. **Database Setup**
   - Create a MySQL database named `taskboard`
   - Update database credentials in `server/.env`

4. **Environment Configuration**
   
   Create `server/.env` file:
   ```env
   PORT=3001
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   CORS_ORIGIN=http://localhost:5173
   
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your-password
   DB_NAME=taskboard
   ```

5. **Start the application**
   
   Terminal 1 - Backend:
   ```bash
   cd server
   npm run dev
   ```
   
   Terminal 2 - Frontend:
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001/api
   - Health Check: http://localhost:3001/health

## 📁 Project Structure

```
TaskBoard/
├── src/                          # Frontend React application
│   ├── components/              # React components
│   │   ├── auth/               # Authentication components
│   │   ├── dashboard/          # Dashboard components
│   │   ├── projects/           # Project management components
│   │   └── layout/             # Layout components
│   ├── store/                  # Redux store configuration
│   │   └── slices/             # Redux slices
│   ├── services/               # API services
│   └── types/                  # TypeScript type definitions
├── server/                     # Backend Node.js application
│   └── src/
│       ├── config/             # Database and Socket.IO configuration
│       ├── controllers/        # Request handlers
│       ├── middleware/         # Express middleware
│       ├── models/             # Data models
│       └── routes/             # API routes
└── public/                     # Static assets
```

## 🎯 Available Scripts

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

**Backend:**
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript
- `npm start` - Start production server

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting to prevent abuse
- CORS configuration
- SQL injection prevention with parameterized queries

## 📱 Responsive Design

- Mobile-first approach
- Touch-friendly drag and drop
- Adaptive layouts for all screen sizes
- Progressive Web App (PWA) capabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for productivity enthusiasts**
