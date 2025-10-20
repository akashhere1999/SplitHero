import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';

const ResetPasswordScreen = () => {
    const { resetPassword, emailForPasswordReset } = useAppContext();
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
        await resetPassword(password);
        // On success, context will navigate to LOGIN screen.
        setIsLoading(false);
    };

    if (!emailForPasswordReset) {
        return (
            <ScreenWrapper>
                 <div className="text-center">
                    <h1 className="text-2xl font-bold text-white mb-4">Invalid Session</h1>
                    <p className="text-gray-400 mb-6">Please start the password reset process again.</p>
                    <Button onClick={() => window.location.reload()}>Go to Login</Button>
                </div>
            </ScreenWrapper>
        )
    }

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white">Reset Password</h1>
                <p className="text-gray-400 truncate">Enter a new password for {emailForPasswordReset}.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="New Password"
                    id="password"
                    type="password"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                />
                <Input
                    label="Confirm New Password"
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <div className="pt-2 space-y-4">
                    <Button type="submit" disabled={isLoading || !password || !confirmPassword}>
                        {isLoading ? 'Saving...' : 'Set New Password'}
                    </Button>
                </div>
            </form>
        </ScreenWrapper>
    );
};

export default ResetPasswordScreen;
