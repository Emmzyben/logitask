import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Download,
  User as UserIcon,
  Plus,
  UserPlus,
  UsersRound,
  LogOut,
  X,
} from 'lucide-react';
import { User } from '../types';

export type DashboardTab = 'overview' | 'tasks' | 'staff' | 'performance' | 'reports' | 'profile';

interface Props {
  user: User | null;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onAssignTask: () => void;
  onAddUser: () => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  user,
  activeTab,
  onSelectTab,
  onAssignTask,
  onAddUser,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: Props) {
  const isManagement = user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER';

  const navItems: { id: DashboardTab; label: string; icon: typeof LayoutDashboard; show: boolean }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, show: true },
    { id: 'tasks', label: user?.role === 'EMPLOYEE' ? 'My Tasks' : 'Tasks', icon: ClipboardList, show: true },
    { id: 'staff', label: 'Staff', icon: UsersRound, show: user?.role === 'SUPER_ADMIN' },
    { id: 'performance', label: 'Performance', icon: BarChart3, show: isManagement },
    { id: 'reports', label: 'Reports & Exports', icon: Download, show: isManagement },
    { id: 'profile', label: 'My Profile', icon: UserIcon, show: true },
  ];

  const handleSelect = (tab: DashboardTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full relative overflow-hidden">
      {/* Waveform Background inside Sidebar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[65%] opacity-70 z-0"
      >
        <path
          fill="#EEC41E"
          fillOpacity="0.16"
          d="M0,260C80,220,160,310,240,270C280,250,300,235,320,230L320,600L0,600Z"
        />
        <path
          fill="#222222"
          fillOpacity="0.06"
          d="M0,360C90,320,170,410,250,365C290,345,305,335,320,330L320,600L0,600Z"
        />
        <path
          fill="#EEC41E"
          fillOpacity="0.24"
          d="M0,455C70,425,155,495,245,455C285,438,305,432,320,428L320,600L0,600Z"
        />
      </svg>

      {/* Brand */}
      <div className="relative z-10 px-6 py-5 flex items-center justify-between border-b border-gray-200/70">
        <div>
          <h1
            className="leading-tight m-0"
            style={{ fontSize: '24px', fontWeight: 700, color: '#222222', letterSpacing: '-0.5px' }}
          >
            Logi<span style={{ color: '#EEC41E' }}>Task</span>
          </h1>
          <p className="text-[11px] m-0 mt-0.5" style={{ color: '#646F87' }}>
            {user?.role.replace('_', ' ')}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-gray-600 hover:bg-gray-100"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#646F87' }}>
          Menu
        </p>
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition relative"
                style={
                  active
                    ? {
                        backgroundColor: 'rgba(255, 251, 235, 0.85)',
                        color: '#222222',
                        fontWeight: 600,
                      }
                    : { color: '#4B5563' }
                }
              >
                <Icon className="w-4 h-4 shrink-0" style={{ color: active ? '#B5920A' : '#6B7280' }} />
                <span>{item.label}</span>
              </button>
            );
          })}

        {(user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER') && (
          <div className="pt-5">
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#646F87' }}>
              Quick Actions
            </p>
            {user?.role === 'MANAGER' && (
              <button
                type="button"
                onClick={() => {
                  onAssignTask();
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition"
                style={{ backgroundColor: '#EEC41E', color: '#222222' }}
              >
                <Plus className="w-4 h-4" /> Assign Task
              </button>
            )}
            {user?.role === 'SUPER_ADMIN' && (
              <button
                type="button"
                onClick={() => {
                  onAddUser();
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold border border-gray-300 bg-white/80 text-gray-800 hover:bg-white transition"
              >
                <UserPlus className="w-4 h-4" /> Add User
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Sign Out */}
      <div className="relative z-10 p-3 border-t border-gray-200/70">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100/80 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white/65 backdrop-blur-md border-r border-white/70 shadow-sm z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-white/80 backdrop-blur-md shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
