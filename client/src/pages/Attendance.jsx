import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar';

const Attendance = () => {
    const [attendance, setAttendance] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAttendance();
        fetchHistory();
    }, []);

    const fetchAttendance = async () => {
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

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/attendance/history?limit=10', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setHistory(data.attendance);
            }
        } catch (error) {
            console.error('Failed to fetch history:', error);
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
                await fetchHistory();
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
                await fetchHistory();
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

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <NavBar />
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <NavBar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance</h1>
                    <p className="text-gray-600">Manage your daily attendance</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Today's Attendance */}
                    <div className="card fade-in">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Today</h2>
                            <div className={`w-4 h-4 rounded-full ${getStatusColor()} animate-pulse`}></div>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Status</p>
                                <p className="text-xl font-bold text-gray-900">{getStatusText()}</p>
                            </div>

                            {attendance?.checkInTime && (
                                <div className="p-4 bg-green-50 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Check-In Time</p>
                                    <p className="text-xl font-bold text-green-700">
                                        {new Date(attendance.checkInTime).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit'
                                        })}
                                    </p>
                                </div>
                            )}

                            {attendance?.checkOutTime && (
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Check-Out Time</p>
                                    <p className="text-xl font-bold text-gray-700">
                                        {new Date(attendance.checkOutTime).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit'
                                        })}
                                    </p>
                                </div>
                            )}

                            {attendance?.workHours && (
                                <div className="p-4 bg-primary-50 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Work Hours</p>
                                    <p className="text-xl font-bold text-primary-700">
                                        {attendance.workHours.toFixed(2)} hours
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleCheckIn}
                                disabled={attendance?.checkInTime}
                                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Check In
                            </button>
                            <button
                                onClick={handleCheckOut}
                                disabled={!attendance?.checkInTime || attendance?.checkOutTime}
                                className="flex-1 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                Check Out
                            </button>
                        </div>
                    </div>

                    {/* Attendance History */}
                    <div className="card fade-in">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent History</h2>

                        <div className="space-y-3">
                            {history.length > 0 ? (
                                history.map((record) => (
                                    <div key={record._id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-semibold text-gray-900">
                                                {new Date(record.date).toLocaleDateString('en-US', {
                                                    weekday: 'short',
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                            <span className={`badge ${record.status === 'Present' ? 'badge-success' :
                                                    record.status === 'On Leave' ? 'badge-info' :
                                                        'badge-warning'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            {record.checkInTime && (
                                                <div>
                                                    <span className="text-gray-600">In: </span>
                                                    <span className="font-medium">
                                                        {new Date(record.checkInTime).toLocaleTimeString('en-US', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                            )}
                                            {record.checkOutTime && (
                                                <div>
                                                    <span className="text-gray-600">Out: </span>
                                                    <span className="font-medium">
                                                        {new Date(record.checkOutTime).toLocaleTimeString('en-US', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        {record.workHours > 0 && (
                                            <div className="mt-2 text-sm">
                                                <span className="text-gray-600">Hours: </span>
                                                <span className="font-semibold text-primary-600">
                                                    {record.workHours.toFixed(2)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <p className="mt-4 text-gray-500">No attendance history</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
