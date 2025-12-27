// Admin-only middleware for user management
export const canManageUsers = [
  authenticateToken,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  },
];
import { authenticateToken } from './auth.js';

/**
 * Role-Based Access Control Middleware
 * 
 * Roles hierarchy:
 * - admin: Full system access
 * - manager: Can manage requests, assign technicians, schedule maintenance
 * - technician: Can view team requests, update status, record work
 * - user: Can create requests, view own requests
 */

// Helper function to check if user has required role or higher
const hasRole = (userRole, requiredRole) => {
  const roleHierarchy = {
    user: 1,
    technician: 2,
    manager: 3,
    admin: 4,
  };

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

// Check if user is admin
export const requireAdmin = [
  authenticateToken,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  },
];

// Check if user is manager or admin
export const requireManager = [
  authenticateToken,
  (req, res, next) => {
    if (!hasRole(req.user.role, 'manager')) {
      return res.status(403).json({ error: 'Manager access required' });
    }
    next();
  },
];

// Check if user is technician or higher
export const requireTechnician = [
  authenticateToken,
  (req, res, next) => {
    if (!hasRole(req.user.role, 'technician')) {
      return res.status(403).json({ error: 'Technician access required' });
    }
    next();
  },
];

// Check if user can view requests (all authenticated users)
export const canViewRequests = [
  authenticateToken,
  (req, res, next) => {
    // All authenticated users can view requests
    // Filtering will be done in the route handler based on role
    next();
  },
];

// Check if user can create requests (user, manager, admin)
export const canCreateRequests = [
  authenticateToken,
  (req, res, next) => {
    const allowedRoles = ['user', 'manager', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission denied: Cannot create requests' });
    }
    next();
  },
];

// Check if user can update request status (technician, manager, admin)
export const canUpdateRequestStatus = [
  authenticateToken,
  (req, res, next) => {
    const allowedRoles = ['technician', 'manager', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission denied: Cannot update request status' });
    }
    next();
  },
];

// Check if user can assign technicians (manager, admin)
export const canAssignTechnician = [
  authenticateToken,
  (req, res, next) => {
    const allowedRoles = ['manager', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission denied: Cannot assign technicians' });
    }
    next();
  },
];

// Check if user can manage equipment (admin only)
export const canManageEquipment = [
  authenticateToken,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied: Admin access required for equipment management' });
    }
    next();
  },
];

// Check if user can manage teams (admin only)
export const canManageTeams = [
  authenticateToken,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Permission denied: Admin access required for team management' });
    }
    next();
  },
];

// Check if user can schedule preventive maintenance (manager, admin)
export const canSchedulePreventive = [
  authenticateToken,
  (req, res, next) => {
    const allowedRoles = ['manager', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Permission denied: Cannot schedule preventive maintenance' });
    }
    next();
  },
];

// Middleware to attach user permissions to request
export const attachUserPermissions = [
  authenticateToken,
  (req, res, next) => {
    req.userPermissions = {
      canCreateRequests: ['user', 'manager', 'admin'].includes(req.user.role),
      canUpdateRequestStatus: ['technician', 'manager', 'admin'].includes(req.user.role),
      canAssignTechnician: ['manager', 'admin'].includes(req.user.role),
      canManageEquipment: req.user.role === 'admin',
      canManageTeams: req.user.role === 'admin',
      canSchedulePreventive: ['manager', 'admin'].includes(req.user.role),
      canViewAllRequests: ['manager', 'admin'].includes(req.user.role),
      isAdmin: req.user.role === 'admin',
      isManager: ['manager', 'admin'].includes(req.user.role),
      isTechnician: ['technician', 'manager', 'admin'].includes(req.user.role),
    };
    next();
  },
];
