'use client';

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  className = '',
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          {...props}
          className={`
            w-full bg-slate-900 border rounded-xl px-4 py-3 text-sm text-slate-100
            placeholder:text-slate-600
            focus:outline-none focus:ring-2 focus:ring-inset transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            ${leftIcon ? 'pl-10' : ''}
            ${
              error
                ? 'border-red-500/60 focus:ring-red-500/40'
                : 'border-slate-700 focus:ring-indigo-500/50 focus:border-indigo-500/60'
            }
            ${className}
          `}
        />
      </div>
      {error && <p className="text-xs text-red-400 flex items-center gap-1">⚠ {error}</p>}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', id, ...props }: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-300">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        {...props}
        className={`
          w-full bg-slate-900 border rounded-xl px-4 py-3 text-sm text-slate-100
          placeholder:text-slate-600 resize-none
          focus:outline-none focus:ring-2 focus:ring-inset transition-all duration-200
          ${
            error
              ? 'border-red-500/60 focus:ring-red-500/40'
              : 'border-slate-700 focus:ring-indigo-500/50 focus:border-indigo-500/60'
          }
          ${className}
        `}
      />
      {error && <p className="text-xs text-red-400">⚠ {error}</p>}
    </div>
  );
}
