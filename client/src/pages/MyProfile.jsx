import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';

const MyProfile = () => {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('general');
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form states for different tabs
    const [resumeData, setResumeData] = useState({
        skills: [],
        jobInterests: '',
        hobbies: '',
        certifications: []
    });

    const [newSkill, setNewSkill] = useState('');
    const [newCert, setNewCert] = useState({ name: '', issuer: '', dateObtained: '' });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/employees/me', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setProfile(data.employee);
                setResumeData({
                    skills: data.employee.resume?.skills || [],
                    jobInterests: data.employee.resume?.jobInterests || '',
                    hobbies: data.employee.resume?.hobbies || '',
                    certifications: data.employee.resume?.certifications || []
                });
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSkill = () => {
        if (newSkill.trim()) {
            setResumeData({
                ...resumeData,
                skills: [...resumeData.skills, newSkill.trim()]
            });
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (index) => {
        setResumeData({
            ...resumeData,
            skills: resumeData.skills.filter((_, i) => i !== index)
        });
    };

    const handleAddCertification = () => {
        if (newCert.name && newCert.issuer) {
            setResumeData({
                ...resumeData,
                certifications: [...resumeData.certifications, newCert]
            });
            setNewCert({ name: '', issuer: '', dateObtained: '' });
        }
    };

    const handleRemoveCertification = (index) => {
        setResumeData({
            ...resumeData,
            certifications: resumeData.certifications.filter((_, i) => i !== index)
        });
    };

    const handleSaveResume = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/employees/me/resume', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(resumeData)
            });

            if (response.ok) {
                alert('Resume updated successfully!');
                await fetchProfile();
            }
        } catch (error) {
            console.error('Failed to update resume:', error);
            alert('Failed to update resume');
        } finally {
            setSaving(false);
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

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Profile Header */}
                <div className="card mb-8 fade-in">
                    <div className="flex items-center space-x-6">
                        <img
                            src={profile?.avatar || 'https://ui-avatars.com/api/?name=User&background=4F46E5&color=fff'}
                            alt="Profile"
                            className="w-24 h-24 rounded-full border-4 border-primary-500"
                        />
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900">{profile?.fullName}</h1>
                            <p className="text-gray-600 mt-1">{profile?.loginId}</p>
                            <p className="text-gray-600">{profile?.email}</p>
                            <p className="text-gray-600">{profile?.phoneNumber}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
                        <div>
                            <p className="text-sm text-gray-600">Company</p>
                            <p className="font-semibold">{profile?.company || 'Not Set'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Department</p>
                            <p className="font-semibold">{profile?.department || 'Not Set'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Manager</p>
                            <p className="font-semibold">{profile?.manager || 'Not Set'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Location</p>
                            <p className="font-semibold">{profile?.location || 'Not Set'}</p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="card fade-in">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setActiveTab('general')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'general'
                                        ? 'border-primary-600 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                General
                            </button>
                            <button
                                onClick={() => setActiveTab('resume')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'resume'
                                        ? 'border-primary-600 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Resume
                            </button>
                            <button
                                onClick={() => setActiveTab('private')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'private'
                                        ? 'border-primary-600 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Private Info
                            </button>
                            <button
                                onClick={() => setActiveTab('salary')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'salary'
                                        ? 'border-primary-600 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Salary Info
                            </button>
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="mt-6">
                        {/* General Tab */}
                        {activeTab === 'general' && (
                            <div className="space-y-4">
                                <p className="text-gray-600">View and manage your basic profile information above.</p>
                            </div>
                        )}

                        {/* Resume Tab */}
                        {activeTab === 'resume' && (
                            <div className="space-y-6">
                                {/* Skills Section */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {resumeData.skills.map((skill, index) => (
                                            <span
                                                key={index}
                                                className="badge badge-info flex items-center gap-2"
                                            >
                                                {skill}
                                                <button
                                                    onClick={() => handleRemoveSkill(index)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newSkill}
                                            onChange={(e) => setNewSkill(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                                            placeholder="Add a skill"
                                            className="input-field flex-1"
                                        />
                                        <button onClick={handleAddSkill} className="btn-primary">
                                            Add
                                        </button>
                                    </div>
                                </div>

                                {/* Job Interests */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Job Interests
                                    </label>
                                    <textarea
                                        value={resumeData.jobInterests}
                                        onChange={(e) => setResumeData({ ...resumeData, jobInterests: e.target.value })}
                                        rows="3"
                                        className="input-field"
                                        placeholder="Your career interests..."
                                    ></textarea>
                                </div>

                                {/* Hobbies */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Hobbies
                                    </label>
                                    <textarea
                                        value={resumeData.hobbies}
                                        onChange={(e) => setResumeData({ ...resumeData, hobbies: e.target.value })}
                                        rows="3"
                                        className="input-field"
                                        placeholder="Your hobbies..."
                                    ></textarea>
                                </div>

                                {/* Certifications */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Certifications</h3>
                                    <div className="space-y-3 mb-4">
                                        {resumeData.certifications.map((cert, index) => (
                                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                                <div>
                                                    <p className="font-semibold">{cert.name}</p>
                                                    <p className="text-sm text-gray-600">{cert.issuer}</p>
                                                    {cert.dateObtained && (
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(cert.dateObtained).toLocaleDateString()}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveCertification(index)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                                        <input
                                            type="text"
                                            value={newCert.name}
                                            onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                                            placeholder="Certification name"
                                            className="input-field"
                                        />
                                        <input
                                            type="text"
                                            value={newCert.issuer}
                                            onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                                            placeholder="Issuing organization"
                                            className="input-field"
                                        />
                                        <input
                                            type="date"
                                            value={newCert.dateObtained}
                                            onChange={(e) => setNewCert({ ...newCert, dateObtained: e.target.value })}
                                            className="input-field"
                                        />
                                        <button onClick={handleAddCertification} className="btn-primary w-full">
                                            Add Certification
                                        </button>
                                    </div>
                                </div>

                                <button
                                    onClick={handleSaveResume}
                                    disabled={saving}
                                    className="btn-primary w-full disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}

                        {/* Private Info Tab */}
                        {activeTab === 'private' && (
                            <div className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Date of Birth</p>
                                        <p className="font-semibold">
                                            {profile?.privateInfo?.dateOfBirth
                                                ? new Date(profile.privateInfo.dateOfBirth).toLocaleDateString()
                                                : 'Not Set'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Gender</p>
                                        <p className="font-semibold">{profile?.privateInfo?.gender || 'Not Set'}</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Marital Status</p>
                                        <p className="font-semibold">{profile?.privateInfo?.maritalStatus || 'Not Set'}</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Nationality</p>
                                        <p className="font-semibold">{profile?.privateInfo?.nationality || 'Not Set'}</p>
                                    </div>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-600">Address</p>
                                    <p className="font-semibold">{profile?.privateInfo?.address || 'Not Set'}</p>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-600">Personal Email</p>
                                    <p className="font-semibold">{profile?.privateInfo?.personalEmail || 'Not Set'}</p>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-600">Date of Joining</p>
                                    <p className="font-semibold">
                                        {profile?.privateInfo?.dateOfJoining
                                            ? new Date(profile.privateInfo.dateOfJoining).toLocaleDateString()
                                            : 'Not Set'}
                                    </p>
                                </div>

                                <div className="grid md:grid-cols-3 gap-4">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">PAN Number</p>
                                        <p className="font-semibold">{profile?.privateInfo?.panNumber || 'Not Set'}</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">UAN Number</p>
                                        <p className="font-semibold">{profile?.privateInfo?.uanNumber || 'Not Set'}</p>
                                    </div>
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600">Employee Code</p>
                                        <p className="font-semibold">{profile?.privateInfo?.employeeCode || 'Not Set'}</p>
                                    </div>
                                </div>

                                {profile?.privateInfo?.bankDetails && (
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <p className="text-sm text-gray-600 mb-2">Bank Details</p>
                                        <div className="grid md:grid-cols-2 gap-3">
                                            <div>
                                                <p className="text-xs text-gray-500">Account Number</p>
                                                <p className="font-semibold">{profile?.privateInfo?.bankDetails?.accountNumber || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500">Bank Name</p>
                                                <p className="font-semibold">{profile?.privateInfo?.bankDetails?.bankName || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500">IFSC Code</p>
                                                <p className="font-semibold">{profile?.privateInfo?.bankDetails?.ifscCode || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500">Branch</p>
                                                <p className="font-semibold">{profile?.privateInfo?.bankDetails?.branch || '-'}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Salary Info Tab */}
                        {activeTab === 'salary' && (
                            <div className="space-y-6">
                                <div className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg">
                                    <h3 className="text-2xl font-bold text-primary-900 mb-2">Fixed Wage</h3>
                                    <p className="text-4xl font-bold text-primary-700">
                                        ₹{profile?.salaryInfo?.fixedWage?.toLocaleString() || 0}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Components</h3>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Basic (50%)</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.basic?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">HRA (50% of Basic)</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.hra?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Standard Allowance</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.standardAllowance?.toLocaleString() || 4167}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Performance Bonus (8.33%)</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.performanceBonus?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">LTA (8.333%)</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.lta?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Fixed Allowance</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                ₹{profile?.salaryInfo?.components?.fixedAllowance?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Deductions</h3>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-red-50 rounded-lg">
                                            <p className="text-sm text-gray-600">PF (12%)</p>
                                            <p className="text-xl font-bold text-red-700">
                                                -₹{profile?.salaryInfo?.deductions?.pf?.toLocaleString() || 0}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-red-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Professional Tax</p>
                                            <p className="text-xl font-bold text-red-700">
                                                -₹{profile?.salaryInfo?.deductions?.professionalTax?.toLocaleString() || 200}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                                    <h3 className="text-lg font-semibold text-green-900 mb-2">Net Salary</h3>
                                    <p className="text-4xl font-bold text-green-700">
                                        ₹{profile?.salaryInfo?.netSalary?.toLocaleString() || 0}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyProfile;
