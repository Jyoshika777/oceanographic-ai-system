import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { checkApiHealth } from '../../utils/apiHealth';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    checkApiHealth().then(setApiConnected);
    const interval = setInterval(() => {
      checkApiHealth().then(setApiConnected);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      )
    },
    {
      name: 'Oceanographic',
      path: '/oceanographic',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      name: 'Fisheries',
      path: '/fisheries',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )
    },
    {
      name: 'Taxonomy',
      path: '/taxonomy',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      )
    },
    {
      name: 'Otolith',
      path: '/otolith',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      name: 'eDNA',
      path: '/edna',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      )
    },
    {
      name: 'Analytics',
      path: '/analytics',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
        </svg>
      )
    },
  ];

  // Admin-only navigation items
  const adminNavItems = user?.role === 'admin' ? [
    {
      name: 'Manage Users',
      path: '/admin/users',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    }
  ] : [];

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-deep-900 text-ocean-50">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-deep-900">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-ocean-900/40 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[60%] bg-cyan-900/20 rounded-full blur-[100px]" />
      </div>

      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? 'w-64' : 'w-20'
          } backdrop-blur-xl bg-deep-950/80 border-r border-white/5 transition-all duration-300 flex flex-col z-20`}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-center border-b border-white/5 relative">
          <div className="flex items-center gap-3">
            <img src="/favicon.png" alt="Logo" className="w-8 h-8 filter brightness-125" />
            {isSidebarOpen && (
              <span className="font-display font-bold text-xl tracking-wide bg-gradient-to-r from-cyan-400 to-ocean-200 bg-clip-text text-transparent">
                MarineAI
              </span>
            )}
          </div>

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="absolute -right-3 top-6 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-deep-900 hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/50"
          >
            <svg className={`w-3 h-3 transition-transform ${isSidebarOpen ? 'rotate-0' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                   flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                   ${isActive
                    ? 'bg-gradient-to-r from-ocean-500/20 to-cyan-500/10 text-cyan-400 shadow-md shadow-black/20'
                    : 'text-ocean-300 hover:bg-white/5 hover:text-ocean-100'
                  }
                 `}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400 rounded-full" />
                )}
                <span className={`${isActive ? 'text-cyan-400 drop-shadow-md' : 'group-hover:text-cyan-200 transition-colors'}`}>
                  {item.icon}
                </span>

                {isSidebarOpen && (
                  <span className="ml-3 font-medium tracking-wide">
                    {item.name}
                  </span>
                )}

                {!isSidebarOpen && (
                  <div className="absolute left-full ml-6 px-2 py-1 bg-deep-800 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none border border-white/10">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}

          {/* Admin Navigation */}
          {adminNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                   flex items-center px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                   ${isActive
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/10 text-purple-400 shadow-md shadow-black/20'
                    : 'text-ocean-300 hover:bg-white/5 hover:text-ocean-100'
                  }
                 `}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-400 rounded-full" />
                )}
                <span className={`${isActive ? 'text-purple-400 drop-shadow-md' : 'group-hover:text-purple-200 transition-colors'}`}>
                  {item.icon}
                </span>

                {isSidebarOpen && (
                  <span className="ml-3 font-medium tracking-wide">
                    {item.name}
                  </span>
                )}

                {!isSidebarOpen && (
                  <div className="absolute left-full ml-6 px-2 py-1 bg-deep-800 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none border border-white/10">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-tr from-ocean-400 to-cyan-400 p-[2px] shadow-lg shadow-cyan-900/30 ${!isSidebarOpen && 'mx-auto'}`}>
              <div className="w-full h-full rounded-full bg-deep-900 flex items-center justify-center text-cyan-400 font-bold">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            </div>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-ocean-100 truncate">{user?.username}</p>
                <p className="text-xs text-ocean-400 truncate capitalize">{user?.role}</p>
              </div>
            )}
            {isSidebarOpen && (
              <button
                onClick={handleLogout}
                className="text-ocean-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-white/5"
                title="Logout"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-transparent relative z-10">

        {/* Top Header */}
        <header className="h-16 glass-panel border-b-0 border-white/5 flex items-center justify-between px-8 z-20 m-4 mb-0 rounded-2xl relative">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-ocean-100 to-cyan-300">
              {navItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            {/* API Status */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${apiConnected
              ? 'bg-green-500/10 border-green-500/20 text-green-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
              <span className={`w-2 h-2 rounded-full ${apiConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-xs font-medium tracking-wide">
                {apiConnected ? 'System Online' : 'System Offline'}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 scrollbar-thin scrollbar-thumb-ocean-700 hover:scrollbar-thumb-ocean-600">
          <div className="max-w-7xl mx-auto animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

