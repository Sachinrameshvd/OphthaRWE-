import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const storedUser = localStorage.getItem('ophtha_user');
  const user = storedUser ? JSON.parse(storedUser) : null;

  const handleLogout = () => {
    localStorage.removeItem('ophtha_user');
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-gradient-to-tr from-teal-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform duration-500">
            <span className="text-white font-black text-xl italic">O</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tighter group-hover:text-teal-400 transition-colors">
            Ophtha<span className="text-teal-500">RWE</span>
          </h1>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-1 gap-1">
          {[
            { name: 'Dashboard', path: '/' },
            { name: 'Research', path: '/research' },
            { name: 'AI Progression', path: '/progression' },
            { name: 'Fleet Command', path: '/fleet', adminOnly: true },
          ].map((link) => (
            (!link.adminOnly || user?.role === 'admin') && (
              <Link 
                key={link.path}
                to={link.path} 
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                  isActive(link.path) 
                    ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.name}
              </Link>
            )
          ))}
          <Link 
            to="/add-patient" 
            className="ml-4 px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-black rounded-xl transition-all shadow-lg hover:shadow-teal-500/20 hover:scale-105 active:scale-95"
          >
            + New Patient
          </Link>
        </div>

        {/* User Info & Logout */}
        {user && (
          <div className="flex items-center space-x-6">
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">DR. PROFILE</span>
              <span className="text-xs text-teal-200 font-bold">{user.email.split('@')[0]}</span>
            </div>
            <button
              onClick={handleLogout}
              className="w-10 h-10 bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 rounded-full flex items-center justify-center text-gray-400 hover:text-red-400 transition-all group"
              title="Logout"
            >
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;