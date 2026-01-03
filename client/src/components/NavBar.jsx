import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
    const { user, logout } = useAuth();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowProfileDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/signin');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Left Side - Profile & Attendance Quick Action */}
                    <div className="flex items-center space-x-4">
                        {/* Profile Picture */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                                className="flex items-center space-x-3 hover:bg-gray-50 rounded-lg p-2 transition-colors"
                            >
                                <img
                                    src={user?.avatar || 'https://ui-avatars.com/api/?name=User&background=4F46E5&color=fff'}
                                    alt="Profile"
                                    className="w-10 h-10 rounded-full border-2 border-primary-500"
                                />
                            </button>

                            {/* Dropdown Menu */}
                            {showProfileDropdown && (
                                <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 fade-in">
                                    <Link
                                        to="/profile"
                                        className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-700"
                                        onClick={() => setShowProfileDropdown(false)}
                                    >
                                        My Profile
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Attendance Quick Action */}
                        <Link
                            to="/attendance"
                            className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium text-gray-700">Attendance</span>
                        </Link>
                    </div>

                    {/* Right Side - Navigation Menu */}
                    <div className="flex items-center space-x-6">
                        <Link
                            to="/employees"
                            className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
                        >
                            Employees
                        </Link>
                        <Link
                            to="/attendance"
                            className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
                        >
                            Attendance
                        </Link>
                        <div className="text-gray-400">|</div>

                        {/* Company Logo */}
                        <div className="flex items-center">
                            <div className="w-32 h-10 bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-lg">DayFlow</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
