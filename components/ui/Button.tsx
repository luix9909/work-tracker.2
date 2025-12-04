import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'success' | 'warning' | 'secondary';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  isLoading,
  disabled,
  ...props 
}) => {
  const baseStyles = "px-4 py-2 rounded font-medium transition-all duration-200 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-[#5865F2] hover:bg-[#4752c4] text-white",
    danger: "bg-[#ed4245] hover:bg-[#c03537] text-white",
    success: "bg-[#3ba55c] hover:bg-[#2d7d46] text-white",
    warning: "bg-[#faa61a] hover:bg-[#d68f15] text-white",
    secondary: "bg-[#4f545c] hover:bg-[#686d73] text-white"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
      ) : children}
    </button>
  );
};
