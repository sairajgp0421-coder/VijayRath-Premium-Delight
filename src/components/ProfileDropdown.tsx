import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Package, MapPin, Settings, Key, HelpCircle, LogOut, LogIn, UserPlus, Shield } from 'lucide-react';

export const ProfileDropdown: React.FC = () => {
  const { user, isAuthenticated, logout, role } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* SEPARATE PROFILE ICON BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 rounded-full border border-stone-200 hover:bg-stone-100 text-stone-700 bg-white"
        title="User Account Menu"
        aria-label="User Account Menu"
      >
        <div className="w-8 h-8 rounded-full bg-amber-900/10 text-[#8C3B1B] flex items-center justify-center font-bold text-sm">
          {isAuthenticated && user ? user.full_name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
        </div>
      </button>

      {/* DROPDOWN MENU */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-stone-200 rounded-md shadow-lg py-2 z-50 text-stone-800">
          {isAuthenticated && user ? (
            <>
              {/* Account Header */}
              <div className="px-4 py-3 border-b border-stone-100 bg-stone-50">
                <p className="text-sm font-semibold text-stone-900 truncate">{user.full_name}</p>
                <p className="text-xs text-stone-500 truncate">{user.email}</p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-amber-100 text-[#8C3B1B]">
                    {role === 'ADMIN' ? 'STORE ADMIN' : 'VALUED CUSTOMER'}
                  </span>
                </div>
              </div>

              {/* Admin Panel Link if Admin */}
              {role === 'ADMIN' && (
                <div className="py-1 border-b border-stone-100">
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#8C3B1B] font-semibold bg-amber-50 hover:bg-amber-100"
                  >
                    <Shield className="w-4 h-4 text-[#8C3B1B]" />
                    Admin Panel
                  </Link>
                </div>
              )}

              {/* Customer Menu Options */}
              <div className="py-1">
                <Link
                  to="/user/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
                >
                  <User className="w-4 h-4 text-stone-500" />
                  My Profile
                </Link>
                <Link
                  to="/user/orders"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
                >
                  <Package className="w-4 h-4 text-stone-500" />
                  My Orders
                </Link>
                <Link
                  to="/user/addresses"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
                >
                  <MapPin className="w-4 h-4 text-stone-500" />
                  Saved Addresses
                </Link>
                <Link
                  to="/user/settings"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
                >
                  <Settings className="w-4 h-4 text-stone-500" />
                  Account Settings
                </Link>
                <Link
                  to="/customer-care"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
                >
                  <HelpCircle className="w-4 h-4 text-stone-500" />
                  Help / Customer Care
                </Link>
              </div>

              {/* Logout Action */}
              <div className="border-t border-stone-100 pt-1 mt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="py-2">
              <p className="px-4 py-1 text-xs text-stone-500">Welcome to Vijayrath Delight</p>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-[#8C3B1B] font-semibold"
              >
                <LogIn className="w-4 h-4" />
                Customer Login
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-stone-100 text-stone-700"
              >
                <UserPlus className="w-4 h-4" />
                Register New Account
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
