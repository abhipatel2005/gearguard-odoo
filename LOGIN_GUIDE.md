# Login & Authentication Guide

## 🔐 Login System

The application now requires users to log in before accessing the platform. Users are granted access based on their role.

## 📋 Login Credentials

### Demo Users (for testing)

1. **Admin**
   - Email: `admin@example.com`
   - Password: `admin123`
   - Access: Full system access

2. **Manager**
   - Email: `manager@example.com`
   - Password: `manager123`
   - Access: Can manage requests, assign technicians, schedule maintenance

3. **Technician**
   - Email: `technician@example.com`
   - Password: `tech123`
   - Access: Can view team requests, update status, record work

4. **Regular User**
   - Email: `user@example.com`
   - Password: `user123`
   - Access: Can create requests, view own requests

## 🚀 How It Works

### Login Flow

1. **Unauthenticated users** are redirected to `/login`
2. **Login page** shows:
   - Email and password fields
   - Quick login buttons for demo users
   - Role-based welcome message after login

3. **After successful login:**
   - User is redirected to dashboard
   - Dashboard shows role-specific content
   - Sidebar shows only accessible features
   - Navbar displays user info and role badge

### Role-Based Access

After login, users see:

#### **Admin**
- ✅ All navigation items visible
- ✅ Equipment management (Add/Edit/Delete)
- ✅ Team management (Add/Edit/Delete)
- ✅ All requests visible
- ✅ Can assign technicians
- ✅ Can schedule preventive maintenance

#### **Manager**
- ✅ Equipment view (read-only)
- ✅ Teams view (read-only)
- ✅ All requests visible
- ✅ Can create requests
- ✅ Can assign technicians
- ✅ Can schedule preventive maintenance
- ✅ Can delete requests

#### **Technician**
- ✅ Equipment view (read-only)
- ✅ Teams view (read-only)
- ✅ Team requests visible (filtered)
- ✅ Kanban board (can update status)
- ✅ Can record work duration
- ❌ Cannot create requests
- ❌ Cannot assign technicians

#### **Regular User**
- ✅ Equipment view (read-only)
- ✅ Teams view (read-only)
- ✅ Own requests visible
- ✅ Can create requests
- ✅ Can view request status
- ❌ Cannot update request status
- ❌ Cannot access Kanban board

## 🎨 UI Features

### Login Page
- Modern gradient background
- Role-based quick login buttons
- Form validation
- Loading states
- Error handling with toast notifications

### Dashboard
- Role-specific welcome message
- Role badge display
- Role-based quick actions
- Personalized content

### Navigation
- Sidebar shows only accessible features
- Role badges on restricted items
- Color-coded role indicators

### Navbar
- User avatar and name
- Role badge with color coding
- Logout button

## 🔒 Security

1. **JWT Authentication**: All API requests include JWT token
2. **Token Storage**: Tokens stored in localStorage
3. **Auto-redirect**: Unauthorized users redirected to login
4. **Backend Validation**: All permissions enforced on backend
5. **Token Expiry**: Tokens expire after 7 days (configurable)

## 🧪 Testing Different Roles

1. **Logout** from current session
2. **Click quick login button** for desired role
3. **Or enter credentials** manually
4. **Observe** different UI and permissions

## 📝 Notes

- Login state persists across page refreshes
- Logout clears all stored authentication data
- 401 errors automatically redirect to login
- All protected routes require authentication

## 🐛 Troubleshooting

**Can't login?**
- Check backend is running on port 8000
- Verify credentials are correct
- Check browser console for errors

**Redirected to login unexpectedly?**
- Token may have expired
- Backend may be down
- Check network tab for 401 errors

**Wrong permissions showing?**
- Clear localStorage and login again
- Verify user role in backend
- Check AuthContext permissions

