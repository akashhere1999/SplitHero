import React, { ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => {
  const baseClasses = 'w-full font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-4 focus:ring-opacity-50 transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg';

  const variantClasses = {
    primary: 'bg-emerald-500 text-white border border-emerald-400 hover:bg-emerald-600 focus:ring-emerald-400',
    secondary: 'bg-slate-700 text-white border border-slate-600 hover:bg-slate-600 focus:ring-slate-500',
    danger: 'bg-red-600 text-white border border-red-500 hover:bg-red-700 focus:ring-red-500',
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} btn-glow ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;