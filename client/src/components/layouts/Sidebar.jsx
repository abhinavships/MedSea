import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import {
  LayoutDashboard,
  Users,
  FileText,
  Mic,
  User,
  Settings,
  Stethoscope,
  History,
  Shield,
  UserCog,
  X,
  Activity
} from 'lucide-react';

const navItems = {
  PATIENT: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/record', icon: Mic, label: 'Record Symptoms' },
    { to: '/consultations', icon: History, label: 'My Consultations' },
    { to: '/medical-history', icon: FileText, label: 'Medical History' },
    { to: '/profile', icon: User, label: 'Profile' },
  ],
  CLINICIAN: [
    { to: '/clinician/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/new-consultation', icon: Stethoscope, label: 'New Consultation' },
    { to: '/clinician/consultations', icon: FileText, label: 'Consultations' },
    { to: '/clinician/patients', icon: Users, label: 'Patients' },
    { to: '/clinician/profile', icon: User, label: 'Profile' },
  ],
  SUPER_ADMIN: [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/clinicians', icon: Stethoscope, label: 'Clinicians' },
    { to: '/admin/patients', icon: UserCog, label: 'Patients' },
    { to: '/admin/analytics', icon: Activity, label: 'Analytics' },
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
  ],
};

export function Sidebar() {
  const { user } = useAuth();
  const { sidebarCollapsed, sidebarOpen, closeSidebar } = useUI();
  const location = useLocation();
  
  const items = navItems[user?.role] || navItems.PATIENT;

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50
          transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
          w-64
        `}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="font-bold text-lg text-slate-900 dark:text-white">
                Medi<span className="text-teal-500">Sea</span>
              </span>
            )}
          </div>
          <button
            onClick={closeSidebar}
            className="lg:hidden p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to || 
              (item.to !== '/dashboard' && item.to !== '/clinician/dashboard' && item.to !== '/admin/dashboard' && location.pathname.startsWith(item.to));
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeSidebar}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                  ${isActive 
                    ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-teal-600 dark:text-teal-400' : ''}`} />
                {!sidebarCollapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-semibold">
                {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {user?.firstName || 'User'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}