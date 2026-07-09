import React from 'react';
import { Navigation } from './navigation';
import { cn } from '@/lib/utils';
import { GlobalUploadProgress } from '@/components/upload/global-upload-progress';
import { TrialBanner } from '@/components/dashboard/TrialBanner';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: '6xl' | '7xl' | 'full';
}

export const Layout: React.FC<LayoutProps> = ({ children, className, maxWidth = '7xl' }) => {
  const maxWidthClass = {
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    'full': 'max-w-full'
  }[maxWidth];

  return (
    <div className="min-h-screen bg-background">
      <Navigation maxWidthClass={maxWidthClass} />
      <main className={cn(
        "px-4 sm:px-6 lg:px-8 py-8 mx-auto w-full",
        maxWidthClass,
        className
      )}>
        <TrialBanner />
        {children}
      </main>
      <GlobalUploadProgress />
    </div>
  );
};
