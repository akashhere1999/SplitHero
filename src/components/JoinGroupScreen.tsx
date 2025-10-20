

import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';

const JoinGroupScreen = () => {
    const { joinGroup, navigateTo } = useAppContext();
    const [groupId, setGroupId] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const success = joinGroup(groupId);
        if (!success) {
            setError('Group not found. Please check the ID and try again.');
        }
    };

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white">Join a Group</h1>
                <p className="text-gray-400">Enter the 5-digit group ID from a friend.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Group ID"
                    id="groupId"
                    type="text"
                    placeholder="e.g., 12345"
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    required
                    maxLength={5}
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <div className="pt-2 space-y-4">
                    <Button type="submit" disabled={!groupId.trim() || groupId.length !== 5}>
                        Join Group
                    </Button>
                     <Button variant="secondary" onClick={() => navigateTo(Screen.GROUP_CHOICE)}>
                        Back
                    </Button>
                </div>
            </form>
        </ScreenWrapper>
    );
};

export default JoinGroupScreen;