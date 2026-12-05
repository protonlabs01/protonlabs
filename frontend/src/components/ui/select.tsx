import * as React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  icon?: React.ReactNode;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', icon, children, ...props }, ref) => {
    return (
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
            {icon}
          </div>
        )}
        <select
          className={`
            w-full px-4 py-2.5
            ${icon ? 'pl-10' : 'pl-4'}
            pr-10
            bg-white
            border-2 border-gray-300
            rounded-lg
            text-gray-900
            font-medium
            appearance-none
            cursor-pointer
            transition-all
            duration-200
            hover:border-teal-400
            focus:outline-none
            focus:border-teal-500
            focus:ring-4
            focus:ring-teal-500/10
            disabled:bg-gray-100
            disabled:cursor-not-allowed
            disabled:opacity-60
            ${className}
          `}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          <ChevronDown className="w-5 h-5" />
        </div>
      </div>
    );
  }
);

Select.displayName = 'Select';

export { Select };
