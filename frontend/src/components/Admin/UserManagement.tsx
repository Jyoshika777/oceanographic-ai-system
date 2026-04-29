import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface User {
    id: number;
    username: string;
    email: string;
    full_name: string | null;
    organization: string | null;
    role: string;
    is_active: boolean;
    created_at: string;
}

const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const API_URL = import.meta.env.VITE_API_URL || '';
            const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';
            const token = localStorage.getItem('token');

            const response = await axios.get(`${BASE_URL}/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data);
        } catch (err: any) {
            console.error('Error fetching users:', err);
            setError(err.response?.data?.detail || 'Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (userId: number, currentStatus: boolean) => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || '';
            const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';
            const token = localStorage.getItem('token');

            await axios.patch(`${BASE_URL}/users/${userId}`,
                { is_active: !currentStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchUsers();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to update user');
        }
    };

    const updateUserRole = async (userId: number, newRole: string) => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || '';
            const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';
            const token = localStorage.getItem('token');

            await axios.patch(`${BASE_URL}/users/${userId}`,
                { role: newRole },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchUsers();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to update role');
        }
    };

    const deleteUser = async (userId: number) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            const API_URL = import.meta.env.VITE_API_URL || '';
            const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';
            const token = localStorage.getItem('token');

            await axios.delete(`${BASE_URL}/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUsers();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to delete user');
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = !filterRole || user.role === filterRole;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl">
                <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-purple-400">
                    User Management
                </h1>
                <p className="mt-2 text-ocean-200">Manage registered users and permissions</p>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl backdrop-blur-md">
                    {error}
                </div>
            )}

            {/* Filters */}
            <div className="glass-card p-4 rounded-2xl flex gap-4">
                <input
                    type="text"
                    placeholder="Search by username or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 backdrop-blur-sm"
                />
                <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-ocean-50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 backdrop-blur-sm"
                >
                    <option value="" className="bg-deep-900">All Roles</option>
                    <option value="admin" className="bg-deep-900">Admin</option>
                    <option value="scientist" className="bg-deep-900">Scientist</option>
                    <option value="researcher" className="bg-deep-900">Researcher</option>
                    <option value="policy_viewer" className="bg-deep-900">Policy Viewer</option>
                </select>
            </div>

            {/* Users Table */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-white/5">
                        <thead className="bg-deep-900/50">
                            <tr>
                                {['Username', 'Email', 'Full Name', 'Organization', 'Role', 'Status', 'Created', 'Actions'].map((h) => (
                                    <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-ocean-300 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 bg-transparent">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-ocean-300">
                                        <div className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Loading users...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-ocean-400">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-purple-300">{user.username}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{user.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-300">{user.full_name || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-300">{user.organization || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <select
                                                value={user.role}
                                                onChange={(e) => updateUserRole(user.id, e.target.value)}
                                                className="px-2 py-1 rounded-lg bg-white/10 border border-white/20 text-ocean-100 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="admin" className="bg-deep-900">Admin</option>
                                                <option value="scientist" className="bg-deep-900">Scientist</option>
                                                <option value="researcher" className="bg-deep-900">Researcher</option>
                                                <option value="policy_viewer" className="bg-deep-900">Policy Viewer</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs ${user.is_active ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
                                                {user.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-400">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                            <button
                                                onClick={() => toggleUserStatus(user.id, user.is_active)}
                                                className="px-3 py-1 rounded-lg bg-ocean-600/50 hover:bg-ocean-500/50 text-ocean-100 text-xs transition-colors"
                                            >
                                                {user.is_active ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                onClick={() => deleteUser(user.id)}
                                                className="px-3 py-1 rounded-lg bg-red-600/50 hover:bg-red-500/50 text-red-100 text-xs transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="glass-card p-4 rounded-2xl text-sm text-ocean-300">
                <p>Total Users: {filteredUsers.length} {filterRole && `(filtered by ${filterRole})`}</p>
            </div>
        </div>
    );
};

export default UserManagement;
