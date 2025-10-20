import React, { ReactNode } from 'react';

interface ScreenWrapperProps {
  children: ReactNode;
}

const ScreenWrapper = ({ children }: ScreenWrapperProps) => {
  return (
    <div className="min-h-screen text-white flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md mx-auto glass-card p-6 md:p-8">
        {children}
      </div>
    </div>
  );
};

export default ScreenWrapper;