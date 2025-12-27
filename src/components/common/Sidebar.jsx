import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaHome,
  FaTools,
  FaUsers,
  FaClipboardList,
  FaColumns,
  FaCalendarAlt,
} from 'react-icons/fa';

const Sidebar = () => {
  const { user, canManageEquipment, canManageTeams, canUpdateRequestStatus, canSchedulePreventive } = useAuth();

  // Define navigation items with role-based visibility
  const allNavItems = [
    { path: '/', label: 'Dashboard', icon: FaHome, show: true },
    { 
      path: '/equipment', 
      label: 'Equipment', 
      icon: FaTools, 
      show: true,
      badge: canManageEquipment ? 'Admin' : null
    },
    { 
      path: '/teams', 
      label: 'Teams', 
      icon: FaUsers, 
      show: true,
      badge: canManageTeams ? 'Admin' : null
    },
    { path: '/requests', label: 'Requests', icon: FaClipboardList, show: true },
    { 
      path: '/kanban', 
      label: 'Kanban Board', 
      icon: FaColumns, 
      show: canUpdateRequestStatus || user?.role === 'user',
      badge: canUpdateRequestStatus ? 'Update' : null
    },
    { 
      path: '/calendar', 
      label: 'Calendar', 
      icon: FaCalendarAlt, 
      show: true,
      badge: canSchedulePreventive ? 'Schedule' : null
    },
  ];

  const navItems = allNavItems.filter((item) => item.show);

  return (
    <aside className="w-64 bg-white shadow-lg min-h-screen fixed left-0 top-16 z-40">
      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      item.path.includes('equipment') || item.path.includes('teams')
                        ? 'bg-red-200 text-red-800'
                        : 'bg-blue-200 text-blue-800'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;

