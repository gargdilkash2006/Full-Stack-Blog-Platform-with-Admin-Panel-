import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  Feather,
  Sparkles,
  Shield,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    {
      to: '/dashboard',
      label: 'Overview',
      icon: LayoutDashboard,
      end: true
    },
    {
      to: '/dashboard/posts',
      label: 'My Articles',
      icon: FileText,
      end: true
    },
    {
      to: '/dashboard/posts/new',
      label: 'Write New Post',
      icon: PenSquare,
      end: true
    },
    {
      to: '/dashboard/profile',
      label: 'Profile Settings',
      icon: UserIcon,
      end: true
    },
    ...(user?.role === 'admin'
      ? [
          {
            to: '/dashboard/admin',
            label: 'Admin Control Panel',
            icon: Shield,
            end: true
          }
        ]
      : [])
  ];

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-night-900 text-ink-900 dark:text-night-100 flex flex-col md:flex-row transition-colors">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white dark:bg-night-850 border-b border-stone-200 dark:border-night-700 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-ink-900 dark:bg-editorial-accent text-white flex items-center justify-center">
            <Feather className="w-4 h-4 text-amber-50" />
          </div>
          <span className="font-serif font-bold text-lg text-ink-900 dark:text-night-100">Inkspire</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg text-ink-700 dark:text-night-300 hover:bg-stone-100 dark:hover:bg-night-800"
            aria-label="Toggle sidebar"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-ink-900/40 dark:bg-black/60 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-night-850 border-r border-stone-200/90 dark:border-night-700 z-50 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-stone-100 dark:border-night-700 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-ink-900 dark:bg-editorial-accent text-white flex items-center justify-center shadow-xs">
                <Feather className="w-4 h-4 text-amber-50" />
              </div>
              <div>
                <span className="font-serif font-bold text-xl tracking-tight text-ink-900 dark:text-night-100">
                  Inkspire
                </span>
                <span className="block text-[10px] uppercase font-bold tracking-widest text-editorial-accent">
                  Author Studio
                </span>
              </div>
            </Link>

            <ThemeToggle className="hidden md:flex p-1.5" />
          </div>

          {/* Quick Write CTA button */}
          <div className="p-4">
            <Link
              to="/dashboard/posts/new"
              onClick={() => setIsSidebarOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
            >
              <PenSquare className="w-4 h-4" />
              <span>Write Story</span>
            </Link>
          </div>

          {/* Nav Items */}
          <nav className="px-3 space-y-1 mt-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setIsSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-stone-100 dark:bg-night-800 text-editorial-accent font-semibold'
                        : 'text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-white hover:bg-stone-50 dark:hover:bg-night-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Area: Return to Public Site & User Profile */}
        <div className="p-4 border-t border-stone-100 dark:border-night-700 space-y-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-medium text-ink-600 dark:text-night-400 hover:text-editorial-accent px-2 py-1.5 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Blog</span>
          </Link>

          <div className="pt-2 flex items-center justify-between border-t border-stone-100 dark:border-night-700">
            <Link
              to="/dashboard/profile"
              className="flex items-center gap-2.5 min-w-0 group hover:opacity-85 transition-opacity"
              title="Edit Profile"
            >
              <div className="relative">
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80'}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover border border-stone-200 dark:border-night-700"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-900 dark:text-night-100 truncate group-hover:text-editorial-accent">{user?.name}</p>
                <p className="text-[10px] uppercase font-bold text-editorial-accent tracking-wider">{user?.role}</p>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="p-1.5 text-ink-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Studio Viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
