import React from 'react';
import { useAppContext } from './context/AppContext';
import { Screen } from './types';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import LoginScreen from './components/LoginScreen';
import SignUpScreen from './components/SignUpScreen';
import ForgotPasswordScreen from './components/ForgotPasswordScreen';
import ResetPasswordScreen from './components/ResetPasswordScreen';
import GroupChoiceScreen from './components/GroupChoiceScreen';
import CreateGroupScreen from './components/CreateGroupScreen';
import JoinGroupScreen from './components/JoinGroupScreen';
import GroupPage from './components/GroupPage';

const App = () => {
    const { currentScreen } = useAppContext();

    const renderScreen = () => {
        switch (currentScreen) {
            case Screen.SPLASH:
                return <SplashScreen />;
            case Screen.AUTH:
                return <AuthScreen />;
            case Screen.LOGIN:
                return <LoginScreen />;
            case Screen.SIGNUP:
                return <SignUpScreen />;
            case Screen.FORGOT_PASSWORD:
                return <ForgotPasswordScreen />;
            case Screen.RESET_PASSWORD:
                return <ResetPasswordScreen />;
            case Screen.GROUP_CHOICE:
                return <GroupChoiceScreen />;
            case Screen.CREATE_GROUP:
                return <CreateGroupScreen />;
            case Screen.JOIN_GROUP:
                return <JoinGroupScreen />;
            case Screen.GROUP_PAGE:
                return <GroupPage />;
            default:
                return <SplashScreen />;
        }
    };

    return <div key={currentScreen}>{renderScreen()}</div>;
};

export default App;