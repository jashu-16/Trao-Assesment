'use client';

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'slate' | 'orange';
  size?: 'sm' | 'md';
}

const variantMap = {
  blue: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  green: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  yellow: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  red: 'bg-red-500/10 text-red-400 border border-red-500/20',
  purple: 'bg-violet-500/10 text-violet-400 border border-violet-500/20',
  slate: 'bg-slate-700/50 text-slate-400 border border-slate-600/20',
  orange: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
};

const sizeMap = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export function Badge({ children, variant = 'blue', size = 'md' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${variantMap[variant]} ${sizeMap[size]}`}>
      {children}
    </span>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = '', hover = false }: CardProps) {
  return (
    <div
      className={`
        bg-slate-900 border border-slate-800 rounded-2xl
        ${hover ? 'transition-all duration-200 hover:border-slate-700 hover:shadow-xl hover:shadow-black/20' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div
      className={`${sizes[size]} border-2 border-indigo-500 border-t-transparent rounded-full animate-spin`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="skeleton h-5 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
      <div className="space-y-2">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-4/6" />
      </div>
    </div>
  );
}
