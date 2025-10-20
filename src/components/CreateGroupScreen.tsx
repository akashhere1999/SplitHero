import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCIES, Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import Input from './common/Input';
import { ArrowRightIcon } from './icons';


const CreateGroupScreen = () => {
    const { createGroup, navigateTo } = useAppContext();
    const [groupName, setGroupName] = useState('');
    const [currency, setCurrency] = useState(CURRENCIES[0].code);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createGroup(groupName, currency);
    };

    return (
        <ScreenWrapper>
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white">Create a New Group</h1>
                <p className="text-slate-400">Give your group a name and choose a currency.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                    label="Group Name"
                    id="groupName"
                    type="text"
                    placeholder="e.g., Trip to Bali"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    required
                />
                <div>
                     <label htmlFor="currency" className="block text-sm font-semibold text-slate-300 mb-2">Currency</label>
                    <select
                        id="currency"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full bg-slate-900/50 border-2 border-slate-600 text-white rounded-lg py-3 px-4 focus:outline-none focus:ring-0 focus:border-emerald-500 transition-all duration-300 input-glow appearance-none"
                    >
                        {CURRENCIES.map(c => (
                            <option key={c.code} value={c.code} className="bg-slate-800">{c.symbol} ({c.code})</option>
                        ))}
                    </select>
                </div>
                <Button type="submit" disabled={!groupName.trim()}>
                    <span className="flex items-center justify-center">
                        Create and Go <ArrowRightIcon className="ml-2 h-5 w-5" />
                    </span>
                </Button>
                 <Button variant="secondary" onClick={() => navigateTo(Screen.GROUP_CHOICE)}>
                    Back
                </Button>
            </form>
        </ScreenWrapper>
    );
};

export default CreateGroupScreen;