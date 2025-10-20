import React, { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Screen } from '../types';

const SplashScreen = () => {
    const { navigateTo, username } = useAppContext();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (username) {
                navigateTo(Screen.GROUP_CHOICE);
            } else {
                navigateTo(Screen.AUTH);
            }
        }, 2500);
        return () => clearTimeout(timer);
    }, [navigateTo, username]);

    return (
        <div className="flex flex-col items-center justify-center h-screen text-white animate-fade-in">
            <h1 
                className="text-6xl md:text-7xl font-pacifico text-emerald-400 animate-pulse"
                style={{ textShadow: '0 0 15px rgba(16, 185, 129, 0.7), 0 0 30px rgba(16, 185, 129, 0.4)' }}
            >
                SplitHero
            </h1>
            <p className="mt-4 text-lg text-slate-400 animate-slide-up" style={{ animationDelay: '0.2s' }}>by Akash Shirsekar</p>
        </div>
    );
};

export default SplashScreen;