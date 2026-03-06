import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({ children, className = '', hover = false }: CardProps) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 p-6 ${
        hover ? 'hover:shadow-lg hover:border-gray-300 transition-all duration-200' : 'shadow-sm'
      } ${className}`}
    >
      {children}
    </div>
  );
}
