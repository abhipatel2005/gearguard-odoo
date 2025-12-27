import { useRequest } from '../context/RequestContext';
import { useEquipment } from '../context/EquipmentContext';
import { useAuth } from '../context/AuthContext';
import { teamAPI } from '../api/team.api';
import { useState, useEffect } from 'react';
import { FaTools, FaUsers, FaClipboardList, FaExclamationTriangle, FaShieldAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Loader from '../components/common/Loader';
import { isOverdue } from '../utils/dateUtils';

const Dashboard = () => {
  const { user, isAdmin, isManager, isTechnician, isUser } = useAuth();
  const { requests, loading: requestsLoading, getOpenRequestsCount } = useRequest();
  const { equipment, loading: equipmentLoading } = useEquipment();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teamAPI
      .getAll()
      .then((res) => setTeams(res.data))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    equipment: equipment.length,
    teams: teams.length,
    totalRequests: requests.length,
    openRequests: getOpenRequestsCount(),
    overdueRequests: requests.filter((r) => isOverdue(r.scheduledDate)).length,
    inProgressRequests: requests.filter((r) => r.status === 'in_progress').length,
  };

  const recentRequests = requests
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (loading || requestsLoading || equipmentLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  const getRoleWelcome = () => {
    if (isAdmin) return { title: 'Admin Dashboard', icon: FaShieldAlt, color: 'text-red-600' };
    if (isManager) return { title: 'Manager Dashboard', icon: FaUsers, color: 'text-blue-600' };
    if (isTechnician) return { title: 'Technician Dashboard', icon: FaTools, color: 'text-green-600' };
    return { title: 'My Dashboard', icon: FaClipboardList, color: 'text-gray-600' };
  };

  const welcome = getRoleWelcome();
  const WelcomeIcon = welcome.icon;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <WelcomeIcon className={`w-8 h-8 ${welcome.color}`} />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{welcome.title}</h1>
            <p className="text-gray-600">Welcome back, {user?.name}!</p>
          </div>
        </div>
        <div className={`px-4 py-2 rounded-lg ${isAdmin ? 'bg-red-100 text-red-700' : isManager ? 'bg-blue-100 text-blue-700' : isTechnician ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
          <span className="text-sm font-semibold">{user?.role?.toUpperCase()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Equipment</p>
              <p className="text-3xl font-bold mt-2">{stats.equipment}</p>
            </div>
            <FaTools className="w-12 h-12 text-blue-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Maintenance Teams</p>
              <p className="text-3xl font-bold mt-2">{stats.teams}</p>
            </div>
            <FaUsers className="w-12 h-12 text-green-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Open Requests</p>
              <p className="text-3xl font-bold mt-2">{stats.openRequests}</p>
            </div>
            <FaClipboardList className="w-12 h-12 text-purple-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Overdue</p>
              <p className="text-3xl font-bold mt-2">{stats.overdueRequests}</p>
            </div>
            <FaExclamationTriangle className="w-12 h-12 text-red-200 opacity-50" />
          </div>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Requests</h2>
            <Link to="/requests" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {recentRequests.length > 0 ? (
              recentRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{request.subject}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {request.equipmentName} • {request.type}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded ${
                        request.status === 'new'
                          ? 'bg-blue-100 text-blue-700'
                          : request.status === 'in_progress'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {request.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent requests</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="space-y-3">
            {isAdmin && (
              <Link
                to="/equipment"
                className="block p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <p className="font-medium text-gray-900">Manage Equipment</p>
                <p className="text-sm text-gray-600 mt-1">View and manage all equipment</p>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/teams"
                className="block p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                <p className="font-medium text-gray-900">Manage Teams</p>
                <p className="text-sm text-gray-600 mt-1">Create and manage maintenance teams</p>
              </Link>
            )}
            {(isUser || isManager || isAdmin) && (
              <Link
                to="/requests"
                className="block p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
              >
                <p className="font-medium text-gray-900">Create Request</p>
                <p className="text-sm text-gray-600 mt-1">Create a new maintenance request</p>
              </Link>
            )}
            {(isTechnician || isManager || isAdmin) && (
              <Link
                to="/kanban"
                className="block p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <p className="font-medium text-gray-900">View Kanban Board</p>
                <p className="text-sm text-gray-600 mt-1">Track and update requests on Kanban board</p>
              </Link>
            )}
            {(isManager || isAdmin) && (
              <Link
                to="/calendar"
                className="block p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
              >
                <p className="font-medium text-gray-900">Schedule Maintenance</p>
                <p className="text-sm text-gray-600 mt-1">Schedule preventive maintenance on calendar</p>
              </Link>
            )}
            {isUser && (
              <Link
                to="/requests"
                className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <p className="font-medium text-gray-900">My Requests</p>
                <p className="text-sm text-gray-600 mt-1">View status of your maintenance requests</p>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

