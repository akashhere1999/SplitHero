import React from 'react';

type InputProps = {
    label?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

const Input = ({ label, id, ...props }: InputProps) => {
  return (
    <div>
      {label && <label htmlFor={id} className="block text-sm font-semibold text-slate-300 mb-2">{label}</label>}
      <input
        id={id}
        className="w-full bg-slate-900/50 border-2 border-slate-600 text-white placeholder-slate-400 rounded-lg py-3 px-4 focus:outline-none focus:ring-0 focus:border-emerald-500 transition-all duration-300 input-glow"
        {...props}
      />
    </div>
  );
};

export default Input;