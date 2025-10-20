import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';

const LoginScreen = () => {
    const { login, navigateTo } = useAppContext();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const result = await login(email, password);
        if (!result.success) {
            setError(result.message || 'An unknown error occurred.');
        }
        setIsLoading(false);
    };

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white">Login</h1>
                <p className="text-gray-400">Welcome back!</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Email"
                    id="email"
                    type="email"
                    placeholder="e.g., john.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    autoFocus
                />
                <Input
                    label="Password"
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                />
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                 <div className="text-right">
                    <button
                        type="button"
                        onClick={() => navigateTo(Screen.FORGOT_PASSWORD)}
                        className="text-sm text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
                    >
                        Forgot Password?
                    </button>
                </div>

                <div className="pt-2 space-y-4">
                    <Button type="submit" disabled={isLoading || !email || !password}>
                        {isLoading ? 'Logging in...' : 'Login'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => navigateTo(Screen.AUTH)}>
                        Back
                    </Button>
                </div>
            </form>
        </ScreenWrapper>
    );
};

export default LoginScreen;
