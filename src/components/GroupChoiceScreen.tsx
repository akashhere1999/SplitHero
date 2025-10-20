import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import Button from './common/Button';
import { PlusCircleIcon, UsersIcon, ArrowRightIcon, LogOutIcon } from './icons';

const GroupChoiceScreen = () => {
    const { navigateTo, username, groups, selectGroup, logout } = useAppContext();

    const myGroups = React.useMemo(() => Object.values(groups), [groups]);

    const displayName = username || "Guest";

    return (
        <div className="min-h-screen text-white animate-fade-in">
            <header className="px-4 pb-4 bg-slate-900/70 backdrop-blur-md sticky top-0 z-10 border-b border-slate-700/50 safe-area-header">
                 <div className="flex justify-between items-center max-w-md mx-auto">
                    <h1 className="text-xl font-bold text-white truncate">Hey, {displayName}!</h1>
                    <button 
                        onClick={logout} 
                        className="flex items-center space-x-2 text-slate-300 hover:text-red-400 transition-colors p-2 rounded-lg group"
                        aria-label="Logout"
                    >
                        <span className="text-sm font-semibold">Logout</span>
                        <LogOutIcon className="w-5 h-5 group-hover:scale-110 transition-transform"/>
                    </button>
                </div>
            </header>
            
            <main className="p-4 max-w-md mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
                {myGroups.length > 0 ? (
                    <div className="space-y-3 mb-8">
                        <h2 className="text-lg font-semibold text-slate-200 px-1 mt-4">My Groups</h2>
                        <div className="space-y-3">
                            {myGroups.map((group, index) => (
                                <button 
                                    key={group.id} 
                                    onClick={() => selectGroup(group.id)}
                                    className="w-full text-left p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-700/50 hover:border-emerald-500 transition-all flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-emerald-500 group"
                                    style={{ animation: `slideUp 0.5s ease-out ${0.1 * (index + 1)}s forwards`, opacity: 0 }}
                                >
                                    <div>
                                        <p className="font-bold text-lg text-white">{group.name}</p>
                                        <p className="text-sm text-slate-400">{group.members.length} member{group.members.length !== 1 ? 's' : ''}</p>
                                    </div>
                                    <ArrowRightIcon className="h-6 w-6 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="text-center glass-card p-8 my-8">
                        <p className="text-slate-400">You haven't joined any groups yet.</p>
                        <p className="text-slate-400 mt-1">Get started by creating or joining one!</p>
                    </div>
                )}

                <div className="space-y-4">
                    <Button onClick={() => navigateTo(Screen.CREATE_GROUP)}>
                         <span className="flex items-center justify-center">
                            <PlusCircleIcon className="mr-2 h-6 w-6" /> Create a New Group
                        </span>
                    </Button>
                    <Button onClick={() => navigateTo(Screen.JOIN_GROUP)} variant="secondary">
                         <span className="flex items-center justify-center">
                            <UsersIcon className="mr-2 h-6 w-6" /> Join a Group
                        </span>
                    </Button>
                </div>
            </main>
        </div>
    );
};

export default GroupChoiceScreen;