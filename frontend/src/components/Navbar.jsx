import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Feather,
  Search,
  PenSquare,
  Menu,
  X,
  LayoutDashboard,
  FileText,
  Bookmark,
  Shield,
  LogOut,
  User as UserIcon,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-paper-100/90 dark:bg-night-900/90 backdrop-blur-md border-b border-stone-200/80 dark:border-night-700 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Main Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-ink-900 dark:bg-editorial-accent text-white flex items-center justify-center shadow-xs group-hover:bg-editorial-accent dark:group-hover:bg-orange-600 transition-colors">
                <Feather className="w-5 h-5 text-amber-50" />
              </div>
              <span className="font-serif font-bold text-2xl tracking-tight text-ink-900 dark:text-night-100">
                Inkspire<span className="text-editorial-accent">.</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-700 dark:text-night-300">
              <Link
                to="/"
                className={`hover:text-editorial-accent transition-colors ${
                  location.pathname === '/' ? 'text-editorial-accent font-semibold' : ''
                }`}
              >
                Home
              </Link>
              <Link
                to="/explore"
                className={`hover:text-editorial-accent transition-colors ${
                  location.pathname === '/explore' ? 'text-editorial-accent font-semibold' : ''
                }`}
              >
                Explore
              </Link>
              {isAuthenticated && (
                <Link
                  to="/bookmarks"
                  className={`hover:text-editorial-accent transition-colors flex items-center gap-1 ${
                    location.pathname === '/bookmarks' ? 'text-editorial-accent font-semibold' : ''
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </Link>
              )}
              <Link
                to="/explore?category=Technology"
                className="hover:text-editorial-accent transition-colors"
              >
                Technology
              </Link>
              <Link
                to="/explore?category=Design"
                className="hover:text-editorial-accent transition-colors"
              >
                Design
              </Link>
            </nav>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Inline Search */}
            <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search articles, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 lg:w-56 pl-9 pr-4 py-1.5 text-xs bg-white dark:bg-night-800 border border-stone-200/90 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-full focus:outline-none focus:border-editorial-accent focus:ring-1 focus:ring-editorial-accent transition-all placeholder:text-ink-400 dark:placeholder:text-night-400"
              />
              <Search className="w-3.5 h-3.5 text-ink-400 dark:text-night-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Dark/Light Theme Toggle */}
            <ThemeToggle />

            {/* Write Shortcut */}
            <Link
              to={isAuthenticated ? '/dashboard/posts/new' : '/login?redirect=/dashboard/posts/new'}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-200 hover:text-editorial-accent px-3 py-2 rounded-lg transition-colors"
            >
              <PenSquare className="w-4 h-4 text-editorial-accent" />
              <span>Write</span>
            </Link>

            {/* Authentication States */}
            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-full border border-stone-200 dark:border-night-700 hover:border-stone-300 dark:hover:border-night-600 transition-colors cursor-pointer bg-white dark:bg-night-800"
                  aria-expanded={isUserMenuOpen}
                >
                  <img
                    src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80'}
                    alt={user?.name || 'Account'}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <ChevronDown className="w-3.5 h-3.5 text-ink-500 dark:text-night-400 mr-1" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-night-850 rounded-xl shadow-lg border border-stone-200 dark:border-night-700 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-night-700">
                      <p className="text-sm font-semibold text-ink-900 dark:text-night-100 line-clamp-1">{user?.name}</p>
                      <p className="text-xs text-ink-500 dark:text-night-400 line-clamp-1">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-stone-100 dark:bg-night-800 text-stone-700 dark:text-night-300">
                        {user?.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink-700 dark:text-night-200 hover:bg-stone-50 dark:hover:bg-night-800 hover:text-editorial-accent transition-colors"
                      >
                        <UserIcon className="w-4 h-4" />
                        <span>Profile & Photo Settings</span>
                      </Link>
                      <Link
                        to="/bookmarks"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink-700 dark:text-night-200 hover:bg-stone-50 dark:hover:bg-night-800 hover:text-editorial-accent transition-colors"
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>Saved Reading List</span>
                      </Link>
                      <Link
                        to="/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink-700 dark:text-night-200 hover:bg-stone-50 dark:hover:bg-night-800 hover:text-editorial-accent transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Author Dashboard</span>
                      </Link>
                      {user?.role === 'admin' && (
                        <Link
                          to="/dashboard/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                        >
                          <Shield className="w-4 h-4 text-editorial-accent" />
                          <span>Admin Control Panel</span>
                        </Link>
                      )}
                      <Link
                        to="/dashboard/posts"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink-700 dark:text-night-200 hover:bg-stone-50 dark:hover:bg-night-800 hover:text-editorial-accent transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        <span>My Articles</span>
                      </Link>
                      <Link
                        to="/dashboard/posts/new"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-ink-700 dark:text-night-200 hover:bg-stone-50 dark:hover:bg-night-800 hover:text-editorial-accent transition-colors"
                      >
                        <PenSquare className="w-4 h-4" />
                        <span>Write New Post</span>
                      </Link>
                    </div>

                    <div className="border-t border-stone-100 dark:border-night-700 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-ink-700 dark:text-night-200 hover:text-editorial-accent px-3 py-1.5 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-semibold uppercase tracking-wider bg-ink-900 dark:bg-editorial-accent text-white hover:bg-editorial-accent dark:hover:bg-orange-600 px-3.5 py-1.5 rounded-lg transition-colors shadow-xs"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 text-ink-700 md:hidden hover:text-editorial-accent transition-colors"
              aria-label="Toggle Navigation"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-stone-200 dark:border-night-700 space-y-3 animate-in slide-in-from-top-4 duration-200">
            <form onSubmit={handleSearchSubmit} className="relative px-2">
              <input
                type="text"
                placeholder="Search Inkspire..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-lg focus:outline-none focus:border-editorial-accent"
              />
              <Search className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-5 top-1/2 -translate-y-1/2" />
            </form>

            <div className="flex flex-col space-y-2 px-2 text-sm font-medium text-ink-800 dark:text-night-200">
              <Link to="/" className="py-1.5 hover:text-editorial-accent">Home</Link>
              <Link to="/explore" className="py-1.5 hover:text-editorial-accent">Explore Articles</Link>
              <Link to="/explore?category=Technology" className="py-1.5 hover:text-editorial-accent">Technology</Link>
              <Link to="/explore?category=Programming" className="py-1.5 hover:text-editorial-accent">Programming</Link>
              <Link to="/explore?category=Design" className="py-1.5 hover:text-editorial-accent">Design</Link>
              {isAuthenticated && (
                <>
                  <hr className="border-stone-200 dark:border-night-700 my-1" />
                  <Link to="/profile" className="py-1.5 hover:text-editorial-accent flex items-center gap-2">
                    <UserIcon className="w-4 h-4" />
                    <span>Profile & Photo Settings</span>
                  </Link>
                  <Link to="/dashboard" className="py-1.5 text-editorial-accent font-semibold">Author Dashboard</Link>
                  <Link to="/dashboard/posts/new" className="py-1.5 text-editorial-accent">Write New Post</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
