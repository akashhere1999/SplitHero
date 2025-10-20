import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';

const ForgotPasswordScreen = () => {
    const { initiatePasswordReset, navigateTo } = useAppContext();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const result = await initiatePasswordReset(email);
        if (!result.success) {
            setError(result.message || 'An unknown error occurred.');
        }
        // On success, the context handles navigation to the reset screen.
        setIsLoading(false);
    };

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white">Forgot Password</h1>
                <p className="text-gray-400">Enter your email to reset your password.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Email Address"
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                />
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <div className="pt-2 space-y-4">
                    <Button type="submit" disabled={isLoading || !email}>
                        {isLoading ? 'Checking...' : 'Reset Password'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => navigateTo(Screen.LOGIN)}>
                        Back to Login
                    </Button>
                </div>
            </form>
        </ScreenWrapper>
    );
};

export default ForgotPasswordScreen;
