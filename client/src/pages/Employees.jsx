import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/employees', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setEmployees(data.employees);
            }
        } catch (error) {
            console.error('Failed to fetch employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Present':
                return '🟢';
            case 'On Leave':
                return '✈️';
            default:
                return '🟡';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Present':
                return 'badge-success';
            case 'On Leave':
                return 'badge-info';
            default:
                return 'badge-warning';
        }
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
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Employees</h1>
                    <p className="text-gray-600">View all employees in the organization</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {employees.map((employee) => (
                        <div key={employee._id} className="card hover:scale-105 transition-transform fade-in">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                    <img
                                        src={employee.avatar || `https://ui-avatars.com/api/?name=${employee.fullName}&background=4F46E5&color=fff`}
                                        alt={employee.fullName}
                                        className="w-16 h-16 rounded-full border-2 border-primary-500"
                                    />
                                    <div>
                                        <h3 className="font-bold text-gray-900">{employee.fullName}</h3>
                                        <p className="text-sm text-gray-600">{employee.loginId}</p>
                                    </div>
                                </div>
                                <span className="text-2xl">{getStatusIcon(employee.attendanceStatus)}</span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Email</span>
                                    <span className="font-medium text-gray-900">{employee.email}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Phone</span>
                                    <span className="font-medium text-gray-900">{employee.phoneNumber}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Department</span>
                                    <span className="font-medium text-gray-900">{employee.department || 'Not Set'}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Role</span>
                                    <span className="font-medium text-gray-900 capitalize">{employee.role}</span>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <span className={`badge ${getStatusColor(employee.attendanceStatus)}`}>
                                    {employee.attendanceStatus || 'Absent'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {employees.length === 0 && (
                    <div className="text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <p className="mt-4 text-gray-500">No employees found</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Employees;
