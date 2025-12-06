import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingDeadline, setEditingDeadline] = useState(null);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [projectTasks, setProjectTasks] = useState({});

  useEffect(() => {
    if (user?.role !== 'admin') {
      toast.error('Access denied. Admin only.');
      navigate('/projects');
      return;
    }
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      
      // Load data individually with fallbacks
      const dashRes = await axios.get(`${API_URL}/api/v1/admin/dashboard`, { withCredentials: true })
        .catch(err => {
          console.error('Dashboard data error:', err);
          return { data: { data: { users: { total: 0, active: 0, byRole: [] }, projects: { total: 0, createdThisMonth: 0 }, tasks: { total: 0, completedThisMonth: 0, completionRate: 0, overdue: 0, byStatus: [] } } } };
        });
      
      const perfRes = await axios.get(`${API_URL}/api/v1/admin/performance`, { withCredentials: true })
        .catch(err => {
          console.error('Performance data error:', err);
          return { data: { data: [] } };
        });
      
      const usersRes = await axios.get(`${API_URL}/api/v1/admin/users`, { withCredentials: true })
        .catch(err => {
          console.error('Users data error:', err);
          return { data: { data: [] } };
        });
      
      const projectsRes = await axios.get(`${API_URL}/api/v1/admin/projects`, { withCredentials: true })
        .catch(err => {
          console.error('Projects data error:', err);
          return { data: { data: [] } };
        });
      
      const deadlinesRes = await axios.get(`${API_URL}/api/v1/admin/tasks/deadlines`, { withCredentials: true })
        .catch(err => {
          console.error('Deadlines data error:', err);
          return { data: { data: [] } };
        });

      setDashboardData(dashRes.data.data);
      setPerformanceData(perfRes.data.data);
      setUsers(usersRes.data.data);
      setProjects(projectsRes.data.data);
      setDeadlines(deadlinesRes.data.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(
        `${API_URL}/api/v1/admin/users/${userId}/role`,
        { role: newRole },
        { withCredentials: true }
      );
      toast.success('User role updated');
      loadDashboard();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await axios.delete(`${API_URL}/api/v1/admin/users/${userId}`, {
        withCredentials: true,
      });
      toast.success('User deleted');
      loadDashboard();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleUpdateMemberRole = async (projectId, userId, newRole) => {
    try {
      await axios.put(
        `${API_URL}/api/v1/admin/projects/${projectId}/members/${userId}`,
        { role: newRole },
        { withCredentials: true }
      );
      toast.success('Member role updated');
      loadDashboard();
    } catch (error) {
      toast.error('Failed to update member role');
    }
  };

  const handleUpdateDeadline = async (taskId, dueDate, estimatedHours) => {
    try {
      await axios.put(
        `${API_URL}/api/v1/admin/tasks/${taskId}/deadline`,
        { dueDate, estimatedHours },
        { withCredentials: true }
      );
      toast.success('Deadline updated');
      setEditingDeadline(null);
      loadDashboard();
    } catch (error) {
      toast.error('Failed to update deadline');
    }
  };

  const toggleProjectExpansion = async (projectId) => {
    if (expandedProjects[projectId]) {
      // Collapse
      setExpandedProjects({ ...expandedProjects, [projectId]: false });
    } else {
      // Expand and load tasks if not already loaded
      setExpandedProjects({ ...expandedProjects, [projectId]: true });
      if (!projectTasks[projectId]) {
        try {
          const response = await axios.get(
            `${API_URL}/api/v1/projects/${projectId}/tasks`,
            { withCredentials: true }
          );
          setProjectTasks({ ...projectTasks, [projectId]: response.data.data });
        } catch (error) {
          console.error('Failed to load project tasks:', error);
          toast.error('Failed to load tasks');
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Failed to load dashboard data</p>
            <button 
              onClick={loadDashboard}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { users: userStats = { total: 0, active: 0, byRole: [] }, projects: projectStats = { total: 0, createdThisMonth: 0 }, tasks = { total: 0, completedThisMonth: 0, completionRate: 0, overdue: 0, byStatus: [] } } = dashboardData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">System overview and analytics</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 overflow-x-auto">
          <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max sm:min-w-0">
            {['overview', 'projects', 'deadlines', 'performance', 'users'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {/* Total Users */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{userStats.total}</p>
                    <p className="text-xs sm:text-sm text-green-600 mt-1">{userStats.active} active</p>
                  </div>
                  <div className="p-2 sm:p-3 bg-blue-100 rounded-lg">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Total Projects */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Total Projects</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{projectStats.total}</p>
                    <p className="text-xs sm:text-sm text-green-600 mt-1">+{projectStats.createdThisMonth} this month</p>
                  </div>
                  <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Total Tasks */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Total Tasks</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{tasks.total}</p>
                    <p className="text-xs sm:text-sm text-green-600 mt-1">+{tasks.completedThisMonth} completed</p>
                  </div>
                  <div className="p-2 sm:p-3 bg-purple-100 rounded-lg">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Completion Rate */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-600">Completion Rate</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{tasks.completionRate}%</p>
                    <p className="text-xs sm:text-sm text-orange-600 mt-1">{tasks.overdue} overdue</p>
                  </div>
                  <div className="p-2 sm:p-3 bg-yellow-100 rounded-lg">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Users by Role */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Users by Role</h3>
                <div className="space-y-4">
                  {(userStats.byRole || []).map((role) => {
                    const total = userStats.total || 1;
                    const percentage = ((role.count / total) * 100).toFixed(0);
                    const colors = {
                      admin: 'bg-red-500',
                      manager: 'bg-blue-500',
                      developer: 'bg-green-500',
                    };
                    return (
                      <div key={role._id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700 capitalize">{role._id}</span>
                          <span className="text-sm text-gray-600">
                            {role.count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`${colors[role._id] || 'bg-gray-500'} h-2 rounded-full transition-all`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tasks by Status */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tasks by Status</h3>
                <div className="space-y-4">
                  {(tasks.byStatus || []).map((status) => {
                    const total = tasks.total || 1;
                    const percentage = ((status.count / total) * 100).toFixed(0);
                    const colors = {
                      todo: 'bg-gray-500',
                      inprogress: 'bg-blue-500',
                      review: 'bg-yellow-500',
                      done: 'bg-green-500',
                    };
                    const labels = {
                      todo: 'To Do',
                      inprogress: 'In Progress',
                      review: 'Review',
                      done: 'Done',
                    };
                    return (
                      <div key={status._id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">{labels[status._id]}</span>
                          <span className="text-sm text-gray-600">
                            {status.count} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`${colors[status._id]} h-2 rounded-full transition-all`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      In Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Overdue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completion Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {(performanceData || []).map((item) => (
                    <tr key={item.user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-700">
                              {item.user.name.charAt(0)}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.user.name}</div>
                            <div className="text-sm text-gray-500">{item.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-700 capitalize">
                          {item.user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.stats.assignedTasks}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                        {item.stats.completedTasks}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                        {item.stats.inProgressTasks}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                        {item.stats.overdueTasks}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-900">
                            {item.stats.completionRate}%
                          </span>
                          <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${item.stats.completionRate}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Team Members
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tasks
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completion
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Overdue
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {(projects || []).map((project) => (
                    <>
                      <tr key={project._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => toggleProjectExpansion(project._id)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            <svg
                              className={`w-5 h-5 transform transition-transform ${expandedProjects[project._id] ? 'rotate-90' : ''}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{project.name}</div>
                            <div className="text-xs text-gray-500">{project.key}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            {project.members.map((member) => (
                              <div key={member._id} className="flex items-center justify-between">
                                <div className="flex items-center min-w-[150px]">
                                  <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                                    <span className="text-xs font-medium text-primary-700">
                                      {member.userId.name.charAt(0)}
                                    </span>
                                  </div>
                                  <div className="ml-2">
                                    <div className="text-sm text-gray-900">{member.userId.name}</div>
                                    <div className="text-xs text-gray-500">{member.userId.email}</div>
                                  </div>
                                </div>
                                <select
                                  value={member.role}
                                  onChange={(e) => handleUpdateMemberRole(project._id, member.userId._id, e.target.value)}
                                  className="ml-2 text-xs border border-gray-300 rounded px-2 py-1"
                                >
                                  <option value="developer">Developer</option>
                                  <option value="manager">Manager</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex flex-col">
                            <span className="font-semibold">{project.stats.totalTasks}</span>
                            <span className="text-xs text-gray-500">total tasks</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-900">
                              {project.stats.completionRate}%
                            </span>
                            <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${project.stats.completionRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-semibold">
                          {project.stats.overdueTasks}
                        </td>
                      </tr>
                      {expandedProjects[project._id] && (
                        <tr>
                          <td colSpan="6" className="px-6 py-4 bg-gray-50">
                            <div className="space-y-2">
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">All Tasks</h4>
                              {projectTasks[project._id] ? (
                                projectTasks[project._id].length > 0 ? (
                                  <div className="grid grid-cols-1 gap-3">
                                    {projectTasks[project._id].map((task) => {
                                      const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                                      return (
                                        <div key={task._id} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-primary-300 transition-colors">
                                          <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                              <div className="flex items-center gap-2 mb-2">
                                                <h5 className="text-sm font-medium text-gray-900">{task.title}</h5>
                                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                                  task.status === 'done' ? 'bg-green-100 text-green-800' :
                                                  task.status === 'inprogress' ? 'bg-blue-100 text-blue-800' :
                                                  task.status === 'review' ? 'bg-yellow-100 text-yellow-800' :
                                                  'bg-gray-100 text-gray-800'
                                                }`}>
                                                  {task.status === 'inprogress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                                </span>
                                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                                  task.priority === 'high' ? 'bg-red-100 text-red-800' :
                                                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                  'bg-green-100 text-green-800'
                                                }`}>
                                                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                                </span>
                                              </div>
                                              {task.description && (
                                                <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                                              )}
                                              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                                                {task.assignedTo && (
                                                  <div className="flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                    <span>{task.assignedTo.name}</span>
                                                  </div>
                                                )}
                                                {task.dueDate && (
                                                  <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-semibold' : ''}`}>
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                                    {isOverdue && <span className="ml-1">(Overdue)</span>}
                                                  </div>
                                                )}
                                                {task.estimatedHours && (
                                                  <div className="flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    <span>{task.estimatedHours}h estimated</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">No tasks in this project</p>
                                )
                              ) : (
                                <div className="flex items-center justify-center py-4">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Deadlines Tab */}
        {activeTab === 'deadlines' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="mb-4 p-4 border-b border-gray-200">
              <div className="flex gap-4">
                <select
                  onChange={(e) => {
                    const filter = e.target.value;
                    if (filter) {
                      loadDashboard();
                    }
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">All Deadlines</option>
                  <option value="overdue">Overdue</option>
                  <option value="upcoming">Upcoming (7 days)</option>
                  <option value="thisWeek">This Week</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Task
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assignee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estimated Hours
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {(deadlines || []).map((task) => {
                    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                    const isEditing = editingDeadline === task._id;
                    
                    return (
                      <tr key={task._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{task.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{task.project?.name || 'N/A'}</div>
                          <div className="text-xs text-gray-500">{task.project.key}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                              <span className="text-xs font-medium text-primary-700">
                                {task.assignedTo.name.charAt(0)}
                              </span>
                            </div>
                            <span className="ml-2 text-sm text-gray-900">{task.assignedTo.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isEditing ? (
                            <input
                              type="date"
                              defaultValue={new Date(task.dueDate).toISOString().split('T')[0]}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                              id={`deadline-${task._id}`}
                            />
                          ) : (
                            <div className={`text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                              {new Date(task.dueDate).toLocaleDateString()}
                              {isOverdue && <span className="ml-1">(Overdue)</span>}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            task.status === 'done' ? 'bg-green-100 text-green-800' :
                            task.status === 'inprogress' ? 'bg-blue-100 text-blue-800' :
                            task.status === 'review' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {task.status === 'inprogress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {task.estimatedHours || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const newDate = document.getElementById(`deadline-${task._id}`).value;
                                  handleUpdateDeadline(task._id, newDate);
                                }}
                                className="text-green-600 hover:text-green-900"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingDeadline(null)}
                                className="text-gray-600 hover:text-gray-900"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setEditingDeadline(task._id)}
                              className="text-primary-600 hover:text-primary-900"
                            >
                              Edit Deadline
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {(users || []).map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-700">
                              {u.name.charAt(0)}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{u.name}</div>
                            <div className="text-sm text-gray-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1"
                          disabled={u._id === user._id}
                        >
                          <option value="developer">Developer</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {u._id !== user._id && (
                          <button
                            onClick={() => handleDeleteUser(u._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
