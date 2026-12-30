import React from 'react';

interface AppCreditProps {
  className?: string;
}

export default function AppCredit({ className = '' }: AppCreditProps) {
  return (
    <p className={`text-xs font-medium text-muted-foreground ${className}`}>
      Travel Explorer <span className="text-primary font-bold">v3.0</span>
    </p>
  );
}
