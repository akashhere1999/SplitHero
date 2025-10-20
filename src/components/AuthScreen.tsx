import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';
import ScreenWrapper from './common/ScreenWrapper';
import Button from './common/Button';
import { LogInIcon, UserPlusIcon } from './icons';

const AuthScreen = () => {
    const { navigateTo } = useAppContext();

    return (
        <ScreenWrapper>
            <div className="text-center">
                 <h1 
                    className="text-6xl font-pacifico text-emerald-400 mb-4"
                    style={{ textShadow: '0 0 15px rgba(16, 185, 129, 0.7)' }}
                >
                    SplitHero
                </h1>
                <p className="text-xl text-slate-300 mb-12">Effortless group expense tracking.</p>
            </div>
            <div className="space-y-4">
                <Button onClick={() => navigateTo(Screen.LOGIN)}>
                    <span className="flex items-center justify-center">
                        <LogInIcon className="mr-2 h-5 w-5" /> Login
                    </span>
                </Button>
                <Button onClick={() => navigateTo(Screen.SIGNUP)} variant="secondary">
                     <span className="flex items-center justify-center">
                        <UserPlusIcon className="mr-2 h-6 w-6" /> Sign Up
                    </span>
                </Button>
            </div>
             <p className="mt-8 text-center text-xs text-slate-500">by Akash Shirsekar</p>
        </ScreenWrapper>
    );
};

export default AuthScreen;