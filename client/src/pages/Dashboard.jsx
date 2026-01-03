import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';

const Dashboard = () => {
    const { user } = useAuth();
    const [greeting, setGreeting] = useState('');
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Set greeting based on time of day
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good Morning');
        else if (hour < 18) setGreeting('Good Afternoon');
        else setGreeting('Good Evening');

        // Fetch today's attendance
        fetchTodayAttendance();
    }, []);

    const fetchTodayAttendance = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/attendance/today', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setAttendance(data.attendance);
            }
        } catch (error) {
            console.error('Failed to fetch attendance:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/attendance/check-in', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (response.ok) {
                setAttendance(data.attendance);
                alert('Checked in successfully!');
            } else {
                alert(data.message || 'Failed to check in');
            }
        } catch (error) {
            console.error('Check-in error:', error);
            alert('Failed to check in');
        }
    };

    const handleCheckOut = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/attendance/check-out', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (response.ok) {
                setAttendance(data.attendance);
                alert('Checked out successfully!');
            } else {
                alert(data.message || 'Failed to check out');
            }
        } catch (error) {
            console.error('Check-out error:', error);
            alert('Failed to check out');
        }
    };

    const getStatusColor = () => {
        if (!attendance || !attendance.checkInTime) return 'bg-red-500';
        if (attendance.checkOutTime) return 'bg-gray-500';
        return 'bg-green-500';
    };

    const getStatusText = () => {
        if (!attendance || !attendance.checkInTime) return 'Not Checked In';
        if (attendance.checkOutTime) return 'Checked Out';
        return 'Checked In';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <NavBar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl shadow-lg p-8 mb-8 text-white fade-in">
                    <h1 className="text-4xl font-bold mb-2">
                        {greeting}, {user?.fullName || 'User'}!
                    </h1>
                    <p className="text-primary-100 text-lg">
                        Welcome to your DayFlow dashboard
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Attendance Card */}
                    <div className="card fade-in">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Today's Attendance</h2>
                            <div className={`w-3 h-3 rounded-full ${getStatusColor()}`}></div>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <span className="text-gray-600">Status</span>
                                    <span className="font-semibold text-gray-900">{getStatusText()}</span>
                                </div>

                                {attendance?.checkInTime && (
                                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                                        <span className="text-gray-600">Check-In Time</span>
                                        <span className="font-semibold text-green-700">
                                            {new Date(attendance.checkInTime).toLocaleTimeString()}
                                        </span>
                                    </div>
                                )}

                                {attendance?.checkOutTime && (
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <span className="text-gray-600">Check-Out Time</span>
                                        <span className="font-semibold text-gray-700">
                                            {new Date(attendance.checkOutTime).toLocaleTimeString()}
                                        </span>
                                    </div>
                                )}

                                <div className="flex gap-4 mt-6">
                                    <button
                                        onClick={handleCheckIn}
                                        disabled={attendance?.checkInTime}
                                        className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Check In
                                    </button>
                                    <button
                                        onClick={handleCheckOut}
                                        disabled={!attendance?.checkInTime || attendance?.checkOutTime}
                                        className="flex-1 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Check Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Stats Card */}
                    <div className="card fade-in">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Info</h2>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-primary-50 rounded-lg">
                                <span className="text-gray-600">Employee ID</span>
                                <span className="font-semibold text-primary-700">{user?.loginId}</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Email</span>
                                <span className="font-semibold text-gray-900">{user?.email}</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Department</span>
                                <span className="font-semibold text-gray-900">{user?.department || 'Not Set'}</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Role</span>
                                <span className="font-semibold text-gray-900 capitalize">{user?.role}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
