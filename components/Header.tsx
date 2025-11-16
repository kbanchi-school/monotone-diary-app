import React, { ReactNode } from 'react';
import { ArrowLeftIcon } from './icons';

interface HeaderProps {
  title: string;
  onBack: () => void;
  children?: ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, onBack, children }) => {
  return (
    <div className="flex justify-between items-center pb-4 border-b border-sky-200">
      <button 
        onClick={onBack}
        className="p-2 -ml-2 rounded-full hover:bg-sky-100 text-slate-600 transition-colors"
        aria-label="戻る"
      >
        <ArrowLeftIcon />
      </button>
      <h2 className="text-xl font-bold text-slate-800 absolute left-1/2 -translate-x-1/2">
        {title}
      </h2>
      <div>
        {children}
      </div>
    </div>
  );
};

export default Header;