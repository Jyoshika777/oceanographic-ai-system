import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        organization: '',
        role: 'researcher' // default role
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const API_URL = import.meta.env.VITE_API_URL || '';
            const BASE_URL = API_URL ? `${API_URL}/api/v1` : '/api/v1';

            const { confirmPassword, ...registerData } = formData;

            await axios.post(`${BASE_URL}/auth/register`, registerData);

            // Success - redirect to login
            navigate('/login', {
                state: { message: 'Registration successful! Please login with your credentials.' }
            });
        } catch (err: any) {
            console.error('Registration error:', err);
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-ocean-500/20 rounded-full blur-[100px] animate-float" />
                <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] bg-cyan-500/15 rounded-full blur-[80px] animate-float" style={{ animationDelay: '2s' }} />
                <div className="absolute bottom-[-10%] left-[10%] w-[35%] h-[35%] bg-teal-500/10 rounded-full blur-[90px] animate-float" style={{ animationDelay: '4s' }} />
            </div>

            <div className="w-full max-w-2xl p-8 m-4">
                {/* Glass Card */}
                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-[1.01] duration-500">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <img src="/favicon.png" alt="MarineAI Logo" className="w-12 h-12 drop-shadow-lg filter brightness-125 mx-auto mb-4" />
                        <h2 className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-ocean-200 tracking-tight">
                            Create Account
                        </h2>
                        <p className="text-ocean-300 mt-2">Join the Marine Data Platform</p>
                    </div>

                    {/* Form */}
                    <form className="space-y-5" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-200 px-4 py-3 rounded-lg text-sm flex items-center gap-2 backdrop-blur-md">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Email */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="your@email.com"
                                />
                            </div>

                            {/* Username */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Username *</label>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="username"
                                />
                            </div>

                            {/* Full Name */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="John Doe"
                                />
                            </div>

                            {/* Organization */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Organization</label>
                                <input
                                    type="text"
                                    value={formData.organization}
                                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="Your Organization"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Password *</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="••••••••"
                                />
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Confirm Password *</label>
                                <input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 placeholder-ocean-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                    placeholder="••••••••"
                                />
                            </div>

                            {/* Role */}
                            <div className="md:col-span-2">
                                <label className="block text-ocean-200 text-sm font-medium mb-2">Role *</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ocean-50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all backdrop-blur-sm"
                                >
                                    <option value="researcher" className="bg-deep-900">Researcher</option>
                                    <option value="scientist" className="bg-deep-900">Scientist</option>
                                    <option value="policy_viewer" className="bg-deep-900">Policy Viewer</option>
                                    <option value="admin" className="bg-deep-900">Admin</option>
                                </select>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full relative overflow-hidden group bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-500 hover:to-cyan-500 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-cyan-900/20 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Creating Account...
                                </span>
                            ) : (
                                'Create Account'
                            )}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-6 text-center text-sm text-ocean-300">
                        Already have an account?{' '}
                        <button
                            onClick={() => navigate('/login')}
                            className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                        >
                            Sign in here
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
