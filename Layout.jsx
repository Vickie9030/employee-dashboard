import React from 'react';
import { User, LogOut, Users, UserCircle } from 'lucide-react';

const Layout = ({ children, user, onLogout, currentTab, onTabChange }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg border-b border-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white rounded-xl flex items-center justify-center shadow-md">
                <span className="text-blue-600 font-bold text-xs sm:text-sm">ED</span>
              </div>
              <div>
                <h1 className="text-base sm:text-lg lg:text-xl font-bold text-white">Employee Dashboard</h1>
                <p className="text-blue-100 text-xs">Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 sm:px-4 py-2 rounded-lg border border-white/20">
                <User size={18} className="text-blue-100" />
                <span className="hidden sm:inline text-white font-medium">Welcome, {user.name}</span>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-3 sm:px-4 py-2 rounded-lg border border-white/30 transition-all duration-200 hover:shadow-md"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-1 mb-8 bg-white p-2 rounded-xl shadow-sm border border-gray-200 no-print">
          <button
            onClick={() => onTabChange('employees')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 sm:px-6 rounded-lg text-sm font-semibold transition-all duration-200 ${
              currentTab === 'employees'
                ? 'bg-blue-600 text-white shadow-md transform scale-90'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <Users size={18} />
            <span className="hidden sm:inline">Employee Management</span>
            <span className="sm:hidden">Employees</span>
          </button>
          <button
            onClick={() => onTabChange('profile')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 sm:px-6 rounded-lg text-sm font-semibold transition-all duration-200 ${
              currentTab === 'profile'
                ? 'bg-blue-600 text-white shadow-md transform scale-90'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <UserCircle size={18} />
            <span className="hidden sm:inline">My Profile</span>
            <span className="sm:hidden">Profile</span>
          </button>
        </div>

        {children}
      </main>
    </div>
  );
};

export default Layout;
