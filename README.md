# Online Event Registration System

A full-stack web application for event registration and management built with Django REST Framework and React.

## Features

### For Attendees
- Browse and search events
- Register for events
- View registered events
- Cancel registrations
- User-friendly interface

### For Event Organizers
- Create and manage events
- View event registrations
- Track registration statistics
- Export registration data to CSV
- Organizer dashboard

### For Administrators
- System-wide statistics
- User management
- Event oversight
- Django Admin panel access
- Admin dashboard

## Technology Stack

### Backend
- **Django 4.2.7** - Web framework
- **Django REST Framework** - API development
- **JWT Authentication** - Secure token-based auth
- **SQLite** - Database (development)
- **django-cors-headers** - CORS handling
- **django-filter** - API filtering

### Frontend
- **React 18** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS Modules** - Component styling

## Project Structure

```
EventManagement/
├── backend/              # Django REST API
│   ├── event_system/     # Main Django project
│   ├── users/            # User authentication app
│   ├── events/           # Events and registrations app
│   ├── manage.py
│   └── requirements.txt
└── frontend/             # React application
    ├── src/
    │   ├── components/   # Reusable components
    │   ├── pages/        # Page components
    │   ├── services/     # API services
    │   ├── context/      # React context
    │   └── App.js
    └── package.json
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**
   ```bash
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Run migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. **Create superuser**
   ```bash
   python manage.py createsuperuser
   ```

7. **Start development server**
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/register/` - User registration
- `POST /api/login/` - User login
- `GET /api/profile/` - Get user profile
- `POST /api/logout/` - User logout

### Events
- `GET /api/events/` - List events (with pagination, search, filters)
- `POST /api/events/` - Create event (organizers only)
- `GET /api/events/{id}/` - Get event details
- `PUT /api/events/{id}/` - Update event (owner/admin only)
- `DELETE /api/events/{id}/` - Delete event (owner/admin only)
- `POST /api/events/{id}/register/` - Register for event
- `GET /api/events/{id}/registrations/` - Get event registrations (organizer only)

### User Data
- `GET /api/user/registrations/` - Get user's registrations
- `DELETE /api/registrations/{id}/cancel/` - Cancel registration
- `GET /api/organizer/events/` - Get organizer's events

### Admin
- `GET /api/admin/stats/` - Get system statistics
- `GET /api/admin/users/` - Get all users
- `GET /api/admin/events/` - Get all events

## User Roles

### Attendee
- Browse and search events
- Register for events
- View personal dashboard
- Cancel registrations

### Organizer
- All attendee features
- Create and manage events
- View event registrations
- Export registration data

### Admin
- All organizer features
- System-wide statistics
- User management
- Django Admin access

## Usage Examples

### Creating an Event (Organizer)
1. Register as an organizer
2. Login to your account
3. Navigate to "Create Event"
4. Fill out event details
5. Publish the event

### Registering for an Event (Attendee)
1. Browse events on the home page
2. Click on an event to view details
3. Click "Register for Event"
4. View your registration in your dashboard

### Managing Registrations (Organizer)
1. Go to your organizer dashboard
2. Click "View Registrations" on any event
3. See all registered attendees
4. Export data to CSV if needed

## Development

### Backend Development
- The Django backend uses SQLite for development
- JWT tokens expire after 60 minutes (configurable)
- CORS is configured for React development server
- All API endpoints require authentication except registration and login

### Frontend Development
- React app uses functional components with hooks
- Authentication state is managed with React Context
- API calls are handled through service layers
- Responsive design with CSS modules

## Deployment

### Backend Deployment
1. Set `DEBUG = False` in settings
2. Configure production database (PostgreSQL recommended)
3. Set up static file serving
4. Configure environment variables
5. Deploy to your preferred platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the React app: `npm run build`
2. Serve static files from a web server
3. Update API URLs for production
4. Deploy to platforms like Netlify, Vercel, or AWS S3

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
