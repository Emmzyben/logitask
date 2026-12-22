import { useEffect, useState } from 'react';
import {
  Bell,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  ClipboardList,
  Activity,
  Users,
  BarChart3,
  Menu,
} from 'lucide-react';
import { Sidebar, DashboardTab } from '../components/Sidebar';
import { ProfileContent } from './ProfilePage';
import { useAuth } from '../context/AuthContext';
import { api, backendUrl } from '../services/api';
import { Department, NotificationItem, Task, User } from '../types';
import { AssignTaskModal } from '../components/AssignTaskModal';
import { SubmitReportModal } from '../components/SubmitReportModal';
import { ReviewTaskModal } from '../components/ReviewTaskModal';
import { CreateUserModal } from '../components/CreateUserModal';
import { EditUserModal } from '../components/EditUserModal';
import { UserAvatar } from '../components/UserAvatar';

export function DashboardPage() {
  const { user, logout, socket } = useAuth();
  const [kpis, setKpis] = useState<Record<string, number>>({});
  const [nonReporting, setNonReporting] = useState<any[]>([]);
  const [activeTasks, setActiveTasks] = useState<any[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [performance, setPerformance] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [perfPeriod, setPerfPeriod] = useState<string>('all');
  const [reportType, setReportType] = useState<string>('performance');

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<User | null>(null);
  const [staffActionId, setStaffActionId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportTask, setReportTask] = useState<Task | null>(null);
  const [reviewTask, setReviewTask] = useState<Task | null>(null);

  const isManagement = user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER';

  const loadData = async () => {
    try {
      const [dashRes, tasksRes, notifRes, deptRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/tasks'),
        api.get('/notifications'),
        api.get('/departments'),
      ]);
      setKpis(dashRes.data.kpis || {});
      setNonReporting(dashRes.data.nonReportingEmployees || []);
      setActiveTasks(dashRes.data.activeTasks || []);
      setTasks(tasksRes.data.tasks || []);
      setNotifications(notifRes.data.notifications || []);
      setDepartments(deptRes.data.departments || []);

      if (isManagement) {
        const [usersRes, perfRes] = await Promise.all([
          api.get('/users'),
          api.get(`/analytics/performance?period=${perfPeriod}`),
        ]);
        const allUsers: User[] = usersRes.data.users || [];
        setEmployees(allUsers.filter((u) => u.role === 'EMPLOYEE'));
        setStaff(allUsers.filter((u) => u.role === 'MANAGER' || u.role === 'EMPLOYEE'));
        setPerformance(perfRes.data.performance || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id, perfPeriod]);

  useEffect(() => {
    if (!user) return;
    setStaff((current) =>
      current.map((member) =>
        member.id === user.id ? { ...member, profileImageUrl: user.profileImageUrl } : member
      )
    );
  }, [user?.id, user?.profileImageUrl]);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => loadData();
    socket.on('dashboard:update', handleUpdate);
    socket.on('notification', handleUpdate);
    return () => {
      socket.off('dashboard:update', handleUpdate);
      socket.off('notification', handleUpdate);
    };
  }, [socket]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const startTask = async (taskId: number) => {
    await api.patch(`/tasks/${taskId}/status`, { status: 'IN_PROGRESS' });
    loadData();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    loadData();
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-slate-100 text-slate-700',
      IN_PROGRESS: 'bg-blue-100 text-blue-700',
      AWAITING_APPROVAL: 'bg-amber-100 text-amber-700',
      APPROVED: 'bg-emerald-100 text-emerald-700',
      REJECTED: 'bg-red-100 text-red-700',
      CLARIFICATION_REQUESTED: 'bg-purple-100 text-purple-700',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-slate-100'}`}>
        {status.replace(/_/g, ' ')}
      </span>
    );
  };

  const tabTitle: Record<DashboardTab, string> = {
    overview: 'Dashboard Overview',
    tasks: user?.role === 'EMPLOYEE' ? 'My Tasks' : 'Operational Tasks',
    staff: 'Staff Directory',
    performance: 'Staff Performance',
    reports: 'Reports & Exports',
    profile: 'My Profile',
  };

  return (
    <div
      className="min-h-screen relative overflow-x-clip flex"
      style={{
        background: 'linear-gradient(135deg, #F4F6F9 0%, #FFFDF3 50%, #F1F5F9 100%)',
      }}
    >
      {/* Subtle Waveform Background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-x-0 bottom-0 w-full h-[55vh] opacity-60 z-0"
      >
        <path
          fill="#EEC41E"
          fillOpacity="0.14"
          d="M0,288L60,266.7C120,245,240,203,360,202.7C480,203,600,245,720,261.3C840,277,960,267,1080,234.7C1200,203,1320,149,1380,122.7L1440,96L1440,600L1380,600C1320,600,1200,600,1080,600C960,600,840,600,720,600C600,600,480,600,360,600C240,600,120,600,60,600L0,600Z"
        />
        <path
          fill="#222222"
          fillOpacity="0.06"
          d="M0,384L80,362.7C160,341,320,299,480,309.3C640,320,800,384,960,389.3C1120,395,1280,341,1360,314.7L1440,288L1440,600L1360,600C1280,600,1120,600,960,600C800,600,640,600,480,600C320,600,160,600,80,600L0,600Z"
        />
        <path
          fill="#EEC41E"
          fillOpacity="0.22"
          d="M0,480L48,469.3C96,459,192,437,288,442.7C384,448,480,480,576,474.7C672,469,768,427,864,416C960,405,1056,427,1152,448C1248,469,1344,491,1392,501.3L1440,512L1440,600L0,600Z"
        />
      </svg>

      <Sidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAssignTask={() => setShowAssignModal(true)}
        onAddUser={() => setShowCreateUserModal(true)}
        onLogout={logout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 relative z-10">
      {/* Compact Top Navbar */}
      <header className="bg-white/75 backdrop-blur-md border-b border-white/60 sticky top-0 z-30 shadow-xs">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold m-0 leading-tight" style={{ color: '#222222' }}>
                {tabTitle[activeTab]}
              </h2>
              <p className="text-xs m-0" style={{ color: '#646F87' }}>
                {user?.name} • {user?.department?.name || 'General'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile"
              title="My profile"
              className="rounded-full focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <UserAvatar
                name={user?.name || 'User'}
                imageUrl={user?.profileImageUrl}
                className="h-9 w-9 text-xs"
              />
            </button>
            <div className="relative">
              <button
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 text-gray-700 hover:bg-gray-100 rounded-md relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center"
                    style={{ backgroundColor: '#EEC41E', color: '#222222' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 p-3 z-40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900">Notifications</span>
                    <button
                      onClick={markAllRead}
                      className="text-xs font-medium hover:underline"
                      style={{ color: '#B5920A' }}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-gray-500 py-4 text-center">No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2 rounded-lg text-xs ${n.isRead ? 'bg-gray-50' : 'border'}`}
                          style={
                            n.isRead
                              ? undefined
                              : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                          }
                        >
                          <p className="font-semibold text-gray-900">{n.title}</p>
                          <p className="text-gray-600">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {activeTab === 'overview' && (
          <>
        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(kpis).map(([key, value]) => {
            const lower = key.toLowerCase();
            const Icon = lower.includes('overdue') || lower.includes('alert')
              ? AlertTriangle
              : lower.includes('approved') || lower.includes('completed')
              ? CheckCircle2
              : lower.includes('pending') || lower.includes('awaiting') || lower.includes('progress')
              ? Clock
              : lower.includes('employee') || lower.includes('user') || lower.includes('staff')
              ? Users
              : lower.includes('task') || lower.includes('assigned')
              ? ClipboardList
              : lower.includes('active')
              ? Activity
              : BarChart3;

            return (
              <div
                key={key}
                className="bg-white/70 backdrop-blur-md p-4 rounded-xl border border-white/70 shadow-sm flex items-start justify-between gap-2 transition hover:bg-white/85"
              >
                <div>
                  <p className="text-xs capitalize" style={{ color: '#646F87' }}>
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-2xl font-bold mt-1" style={{ color: '#222222' }}>
                    {value}
                  </p>
                </div>
                <div
                  className="p-2 rounded-lg shrink-0"
                  style={{ backgroundColor: '#FFFBEB', color: '#B5920A' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Owner Alert: Non-Reporting Staff */}
        {user?.role === 'SUPER_ADMIN' && nonReporting.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-amber-900">
                Employees Without Daily Reports Today ({nonReporting.length})
              </h3>
              <p className="text-xs text-amber-800 mt-1">
                {nonReporting.map((e) => `${e.name} (${e.department?.name || 'General'})`).join(', ')}
              </p>
            </div>
          </div>
        )}

        {/* Owner Alert: Live Active Tasks */}
        {user?.role === 'SUPER_ADMIN' && activeTasks.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-1">
              Currently Working On ({activeTasks.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeTasks.map((t) => (
                <span
                  key={t.id}
                  className="px-2.5 py-1 bg-white border border-blue-200 rounded-lg text-xs text-blue-900"
                >
                  <strong>{t.assignedTo?.name || 'Deleted account'}</strong>: {t.title} ({t.department?.name})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tasks Table */}
        </>
        )}

        {(activeTab === 'overview' || activeTab === 'tasks') && (
        <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold flex items-center gap-2" style={{ color: '#222222' }}>
              <FileText className="w-4 h-4" style={{ color: '#EEC41E' }} />
              {user?.role === 'EMPLOYEE' ? 'My Assigned Tasks' : 'Operational Tasks'}
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border rounded-lg bg-white"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="AWAITING_APPROVAL">Awaiting Approval</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="CLARIFICATION_REQUESTED">Clarification Requested</option>
              </select>
              {isManagement && (
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border rounded-lg bg-white"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Task & Reference</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Assigned By</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.filter(
                  (t) =>
                    (statusFilter === 'ALL' || t.status === statusFilter) &&
                    (deptFilter === 'ALL' || String(t.departmentId) === deptFilter)
                ).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No tasks found.
                    </td>
                  </tr>
                ) : (
                  tasks
                    .filter(
                      (t) =>
                        (statusFilter === 'ALL' || t.status === statusFilter) &&
                        (deptFilter === 'ALL' || String(t.departmentId) === deptFilter)
                    )
                    .map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          {task.clientName ? `Client: ${task.clientName} • ` : ''}
                          {task.referenceNumber ? `Ref: ${task.referenceNumber}` : task.priority}
                        </p>
                        {task.reviews?.[0]?.comments && (
                          <p className="text-xs text-amber-700 mt-1">
                            Review note: {task.reviews[0].comments}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{task.department.name}</td>
                      <td className="px-4 py-3 text-slate-600">{task.assignedTo?.name || 'Deleted account'}</td>
                      <td className="px-4 py-3 text-slate-600">{task.assignedBy?.name || 'Deleted account'}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {new Date(task.dueAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">{statusBadge(task.status)}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        {user?.role === 'EMPLOYEE' && task.status === 'PENDING' && (
                          <button
                            onClick={() => startTask(task.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
                          >
                            <Clock className="w-3 h-3" /> Start
                          </button>
                        )}
                        {user?.role === 'EMPLOYEE' &&
                          ['PENDING', 'IN_PROGRESS', 'REJECTED', 'CLARIFICATION_REQUESTED'].includes(
                            task.status
                          ) && (
                            <button
                              onClick={() => setReportTask(task)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Report
                            </button>
                          )}
                        {user?.role === 'MANAGER' && task.status === 'AWAITING_APPROVAL' && (
                          <button
                            onClick={() => setReviewTask(task)}
                            className="px-2.5 py-1 text-xs bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                          >
                            Review
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        )}

        {/* Reports & Exports Tab */}
        {isManagement && activeTab === 'reports' && (
          <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm p-6 max-w-xl">
            <h3 className="text-base font-bold mb-1" style={{ color: '#222222' }}>
              Export Operational Reports
            </h3>
            <p className="text-xs mb-4" style={{ color: '#646F87' }}>
              Select a report type and download it as PDF or Excel.
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: '#222222' }}>
                  Report Type
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-md bg-white text-gray-800"
                >
                  <option value="performance">Staff Performance</option>
                  <option value="departmental">Departmental</option>
                  <option value="daily">Daily Operational</option>
                  <option value="weekly">Weekly Activity</option>
                  <option value="monthly">Monthly Activity</option>
                  <option value="completion">Task Completion</option>
                  <option value="pending_overdue">Pending &amp; Overdue</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={backendUrl(`/api/exports/pdf?type=${reportType}`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md transition"
                  style={{ backgroundColor: '#EEC41E', color: '#222222' }}
                >
                  <Download className="w-4 h-4" /> Download PDF
                </a>
                <a
                  href={backendUrl(`/api/exports/excel?type=${reportType}`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-gray-300 bg-white text-gray-800 rounded-md hover:bg-gray-50"
                >
                  <Download className="w-4 h-4" /> Download Excel
                </a>
              </div>
            </div>
          </div>
        )}

        {user?.role === 'SUPER_ADMIN' && activeTab === 'staff' && (
          <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Staff Directory</h2>
                <p className="text-xs text-slate-500 mt-1">
                  {staff.filter((member) => member.isActive).length} active staff members
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {staff.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        No staff members found.
                      </td>
                    </tr>
                  ) : (
                    staff.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={member.name}
                              imageUrl={member.profileImageUrl}
                              className="h-9 w-9 text-xs"
                            />
                            <span>{member.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{member.email}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              member.role === 'MANAGER'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {member.role === 'MANAGER' ? 'Manager' : 'Employee'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {member.department?.name || 'Unassigned'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {member.company?.name || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            member.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                          }`}>
                            {member.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setStaffToEdit(member)}
                            className="px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={staffActionId === member.id}
                            onClick={async () => {
                              setStaffActionId(member.id);
                              try {
                                await api.patch(`/users/${member.id}/status`, { isActive: !member.isActive });
                                await loadData();
                              } catch (err) {
                                console.error('Failed to update staff status:', err);
                                window.alert('Could not update this account status. Please try again.');
                              } finally {
                                setStaffActionId(null);
                              }
                            }}
                            className="px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 rounded disabled:opacity-50"
                          >
                            {member.isActive ? 'Suspend' : 'Reactivate'}
                          </button>
                          <button
                            type="button"
                            disabled={staffActionId === member.id}
                            onClick={async () => {
                              if (!window.confirm(`Delete ${member.name}'s account? Existing task and report history will remain, with the account reference removed.`)) {
                                return;
                              }
                              setStaffActionId(member.id);
                              try {
                                await api.delete(`/users/${member.id}`);
                                await loadData();
                              } catch (err) {
                                console.error('Failed to delete staff account:', err);
                                window.alert('Could not delete this account. Please try again.');
                              } finally {
                                setStaffActionId(null);
                              }
                            }}
                            className="px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Performance Evaluation Table (Owner & Manager) */}
        {isManagement && (activeTab === 'overview' || activeTab === 'performance') && performance.length > 0 && (
          <div className="bg-white/75 backdrop-blur-md rounded-xl border border-white/70 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Staff Performance Evaluation</h2>
              <select
                value={perfPeriod}
                onChange={(e) => setPerfPeriod(e.target.value)}
                className="px-2.5 py-1.5 text-xs border rounded-lg bg-white"
              >
                <option value="all">All Time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Assigned</th>
                    <th className="px-4 py-3">Completed</th>
                    <th className="px-4 py-3">Approved</th>
                    <th className="px-4 py-3">Overdue</th>
                    <th className="px-4 py-3">Completion Rate</th>
                    <th className="px-4 py-3">Avg Time (min)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {performance.map((p) => (
                    <tr key={p.employeeId}>
                      <td className="px-4 py-3 font-medium">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">{p.department}</td>
                      <td className="px-4 py-3">{p.assigned}</td>
                      <td className="px-4 py-3">{p.completed}</td>
                      <td className="px-4 py-3 text-emerald-600 font-medium">{p.approved}</td>
                      <td className="px-4 py-3 text-red-600 font-medium">{p.overdue}</td>
                      <td className="px-4 py-3 font-semibold">{p.completionRate}%</td>
                      <td className="px-4 py-3">{p.avgCompletionMinutes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'profile' && <ProfileContent />}

      </main>
      </div>

      {showAssignModal && (
        <AssignTaskModal
          departments={departments}
          employees={employees}
          onClose={() => setShowAssignModal(false)}
          onCreated={loadData}
        />
      )}

      {reportTask && (
        <SubmitReportModal
          task={reportTask}
          onClose={() => setReportTask(null)}
          onSubmitted={loadData}
        />
      )}

      {reviewTask && (
        <ReviewTaskModal
          task={reviewTask}
          onClose={() => setReviewTask(null)}
          onReviewed={loadData}
        />
      )}

      {showCreateUserModal && (
        <CreateUserModal
          departments={departments}
          onClose={() => setShowCreateUserModal(false)}
          onCreated={loadData}
        />
      )}

      {staffToEdit && (
        <EditUserModal
          user={staffToEdit}
          departments={departments}
          onClose={() => setStaffToEdit(null)}
          onSaved={loadData}
        />
      )}
    </div>
  );
}
