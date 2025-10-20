import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';

const SignUpScreen = () => {
    const { signup, navigateTo } = useAppContext();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (password.trim().length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        setError('');
        setIsLoading(true);
        const result = await signup(username, email, password);
        if (!result.success) {
            setError(result.message || 'An unknown error occurred.');
        }
        setIsLoading(false);
    };

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white">Create Account</h1>
                <p className="text-gray-400">Join SplitHero today!</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Username"
                    id="username"
                    type="text"
                    placeholder="This will be shown to others"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoFocus
                />
                <Input
                    label="Email Address"
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                />
                <Input
                    label="Password"
                    id="password"
                    type="password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                />
                <Input
                    label="Confirm Password"
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                />
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <div className="pt-2 space-y-4">
                    <Button type="submit" disabled={isLoading || !username || !email || !password || !confirmPassword}>
                        {isLoading ? 'Creating Account...' : 'Sign Up'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => navigateTo(Screen.AUTH)}>
                        Back
                    </Button>
                </div>
            </form>
        </ScreenWrapper>
    );
};

export default SignUpScreen;
