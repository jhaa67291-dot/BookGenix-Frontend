import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import axios from 'axios';
import { FaBookOpen, FaUsers, FaChartPie, FaBell, FaSearch, FaUserCircle, FaChevronLeft, FaChevronRight, FaSignOutAlt, FaPalette, FaTimes, FaShieldAlt } from 'react-icons/fa';
import { FaWandMagicSparkles, FaBookBookmark, FaClipboardList } from 'react-icons/fa6';
import { API } from '../config';

export default function AdminLayout({ onLogout }) {
  const location = useLocation();
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [isHoverOpen, setIsHoverOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isCollapsed = false; // Never show icon-only strip
  const [userName, setUserName] = useState('');
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);
  const currentRole = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || 'admin').toLowerCase();
  const basePath = currentRole === 'superadmin' ? '/superadmin' : currentRole === 'admin' ? '/admin' : '/client';
  const roleDisplay = currentRole === 'superadmin' ? 'Super Admin' : currentRole.charAt(0).toUpperCase() + currentRole.slice(1);

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken');
    if (!token) return;
    axios
      .get(`${API}/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setUserProfile(res.data.data);
          if (res.data.data.name) {
            setUserName(res.data.data.name);
          }
        }
      })
      .catch(() => { });
  }, [currentRole]);

  const getPageMeta = () => {
    const path = location.pathname;
    if (path.endsWith('/admins')) {
      return { title: 'Manage Admins', subtitle: 'Create, manage, and access platform administrator accounts.' };
    }
    if (path.endsWith('/clients')) {
      return {
        title: currentRole === 'superadmin' ? 'Manage Clients' : 'Clients',
        subtitle: 'Create, manage, and access client accounts.'
      };
    }
    if (path.endsWith('/generator')) {
      return { title: 'Book Generator', subtitle: 'Create, structure, and export AI-powered books.' };
    }
    if (path.endsWith('/templates')) {
      return { title: 'Templates Preview', subtitle: 'Explore and preview professional book layout themes.' };
    }
    if (path.endsWith('/plan-book')) {
      return { title: 'Plan Your Book', subtitle: 'Structure your book idea, chapters, and outline before generating.' };
    }
    if (path.endsWith('/library')) {
      return { title: 'My Library', subtitle: 'Browse, edit, and download your generated books.' };
    }
    if (path.endsWith('/profile')) {
      return { title: 'Profile', subtitle: 'Manage your account details and security settings.' };
    }
    return {
      title: 'Dashboard',
      subtitle: `Welcome back, ${userName ? `${userName} (${roleDisplay})` : roleDisplay}! Here's live data from your platform.`
    };
  };
  const pageMeta = getPageMeta();

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left-edge hover trigger when sidebar is hidden on desktop */}
      {isSidebarHidden && !isHoverOpen && (
        <div
          onMouseEnter={() => setIsHoverOpen(true)}
          className="fixed inset-y-0 left-0 w-3 z-40 hidden md:flex items-center"
        >
          <button
            type="button"
            onClick={() => {
              setIsSidebarHidden(false);
              setIsHoverOpen(false);
            }}
            className="w-5 h-10 bg-[#0B4F35] text-emerald-200 hover:text-white rounded-r-lg shadow-md flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            title="Show Sidebar"
          >
            <FaChevronRight className="text-[10px]" />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside
        onMouseLeave={() => {
          if (isSidebarHidden) setIsHoverOpen(false);
        }}
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#0C573A] via-[#0A462F] to-[#073322] text-white shrink-0 shadow-2xl transition-all duration-300 ${
          mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${
          isSidebarHidden
            ? isHoverOpen
              ? 'md:fixed md:inset-y-0 md:left-0 md:w-64 md:translate-x-0'
              : 'md:w-0 md:overflow-hidden md:opacity-0 md:pointer-events-none'
            : 'md:static md:w-64'
        }`}
      >
        <div className="p-5 sm:p-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
              <img src="/book.png" alt="BookGenix Logo" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-2xl font-extrabold tracking-tight whitespace-nowrap overflow-hidden leading-none" style={{ fontFamily: "'Roboto', sans-serif" }}>
                Book<span className="text-emerald-300">Genix</span>
              </span>
              {(currentRole === 'superadmin' || currentRole === 'admin') && (
                <span className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200 w-fit leading-tight" style={{ fontFamily: "'Roboto', sans-serif" }}>
                  <FaShieldAlt className="text-[9px] text-emerald-300" /> {currentRole === 'superadmin' ? 'SuperAdmin' : 'Admin'}
                </span>
              )}
              {currentRole === 'client' && (userProfile?.company || userName) && (
                <span className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-bold tracking-wide text-emerald-100 w-fit max-w-[160px] truncate leading-tight" style={{ fontFamily: "'Roboto', sans-serif" }}>
                  <FaUserCircle className="text-[10px] text-emerald-300 shrink-0" /> <span className="truncate">{userProfile?.company || userName}</span>
                </span>
              )}
            </div>
          </div>
          {/* Desktop Hide/Pin Toggle (< / >) */}
          <button
            type="button"
            onClick={() => {
              if (isSidebarHidden) {
                setIsSidebarHidden(false);
                setIsHoverOpen(false);
              } else {
                setIsSidebarHidden(true);
                setIsHoverOpen(false);
              }
            }}
            className="hidden md:flex w-7 h-7 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 hover:text-white border border-white/15 transition-colors cursor-pointer shrink-0"
            title={isSidebarHidden ? 'Pin Sidebar Open' : 'Hide Sidebar'}
          >
            {isSidebarHidden ? <FaChevronRight className="text-xs" /> : <FaChevronLeft className="text-xs" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-emerald-100 hover:bg-white/10 hover:text-white cursor-pointer"
            title="Close Menu"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="flex-1 px-4 mt-6 space-y-2 overflow-y-auto">
          <NavLink
            to={basePath}
            end
            title="Dashboard"
            className={({ isActive }) =>
              `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
            }
          >
            <FaChartPie className="text-lg shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Dashboard</span>}
          </NavLink>

          {currentRole === 'client' && (
            <>
              <NavLink
                to={`${basePath}/templates`}
                title="Templates Preview"
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
                }
              >
                <FaPalette className="text-lg shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Templates Preview</span>}
              </NavLink>

              <NavLink
                to={`${basePath}/plan-book`}
                title="Plan Your Book"
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
                }
              >
                <FaClipboardList className="text-lg shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Plan Your Book</span>}
              </NavLink>

              <NavLink
                to={`${basePath}/library`}
                title="My Library"
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
                }
              >
                <FaBookBookmark className="text-lg shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">My Library</span>}
              </NavLink>
            </>
          )}

          {currentRole === 'superadmin' && (
            <>
              <NavLink
                to={`${basePath}/admins`}
                title="Manage Admins"
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
                }
              >
                <FaUsers className="text-lg shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Manage Admins</span>}
              </NavLink>

              <NavLink
                to={`${basePath}/clients`}
                title="Manage Clients"
                className={({ isActive }) =>
                  `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
                }
              >
                <FaUsers className="text-lg shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Manage Clients</span>}
              </NavLink>
            </>
          )}

          {currentRole === 'admin' && (
            <NavLink
              to={`${basePath}/clients`}
              title="Clients"
              className={({ isActive }) =>
                `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
              }
            >
              <FaUsers className="text-lg shrink-0" />
              {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Clients</span>}
            </NavLink>
          )}

          <NavLink
            to={`${basePath}/profile`}
            title="Profile"
            className={({ isActive }) =>
              `flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3.5 rounded-xl transition-all duration-200 font-medium ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/25 ring-1 ring-white/20' : 'text-emerald-100/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}`
            }
          >
            <FaUserCircle className="text-lg shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap overflow-hidden">Profile</span>}
          </NavLink>
        </nav>

        {/* Sidebar Footer (Logout) */}
        <div className="p-4 border-t border-white/10 mt-2">
          <button
            onClick={handleLogoutClick}
            className={`group w-full flex items-center ${isCollapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2.5'} rounded-xl transition-all duration-200 font-medium text-sm bg-white/5 hover:bg-white/15 text-emerald-50 hover:text-white border border-white/10 hover:border-white/20 shadow-sm cursor-pointer`}
            title="Logout"
          >
            <span className="w-8 h-8 rounded-lg bg-red-500/20 group-hover:bg-red-500 text-red-200 group-hover:text-white flex items-center justify-center transition-colors duration-200 shrink-0">
              <FaSignOutAlt className="text-sm" />
            </span>
            {!isCollapsed && <span className="whitespace-nowrap overflow-hidden tracking-wide">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* Header */}
        <header className="h-16 sm:h-20 bg-white/95 backdrop-blur-sm border-b border-gray-200/80 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 shadow-2xs transition-all">

          {/* Mobile Drawer Toggle + Page Title & Subtitle */}
          <div className="flex-1 flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex md:hidden w-9 h-9 items-center justify-center text-gray-600 hover:text-[#0B4F35] bg-gray-100/80 hover:bg-emerald-50 border border-gray-200/80 rounded-lg transition-all cursor-pointer shrink-0"
              title="Open Menu"
            >
              {mobileMenuOpen ? <FaChevronLeft className="text-xs" /> : <FaChevronRight className="text-xs" />}
            </button>
            <div className="flex flex-col min-w-0">
              <h1 className="text-lg sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight truncate" style={{ fontFamily: "'Roboto', sans-serif" }}>
                {pageMeta.title}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block mt-0.5 truncate">{pageMeta.subtitle}</p>
            </div>
          </div>

          {/* Right Header: Logged-in Admin Identity + Live Date Badge */}
          <div className="flex items-center gap-2.5 shrink-0">
            {currentRole === 'admin' && userProfile && (
              <div className="flex items-center gap-2.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200/90 shadow-2xs max-w-[190px] sm:max-w-xs">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#0B4F35] text-white text-xs font-extrabold flex items-center justify-center shrink-0 overflow-hidden">
                  {userProfile.profilePhoto ? (
                    <img src={API.replace('/api', '') + userProfile.profilePhoto} alt={userProfile.name} className="w-full h-full object-cover" />
                  ) : (
                    (userProfile.name || 'A').charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-bold text-gray-900 truncate">{userProfile.name}</p>
                  <p className="text-[10px] text-gray-500 truncate hidden sm:block">
                    {userProfile.email}{userProfile.phone ? ` · ${userProfile.phone}` : ''}
                  </p>
                </div>
              </div>
            )}
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50/80 border border-emerald-200/70 text-xs font-semibold text-[#0B4F35] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-[#F4F7F6] px-3 py-3 sm:px-6 sm:pt-4 sm:pb-6 lg:px-8 lg:pt-5 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
