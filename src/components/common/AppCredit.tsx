import React from 'react';

interface AppCreditProps {
  className?: string;
}

export default function AppCredit({ className = '' }: AppCreditProps) {
  return (
    <p className={`text-xs font-medium text-muted-foreground ${className}`}>
      Travel Helper <span className="text-primary font-bold">v4.0</span>
    </p>
  );
}
