import React from 'react';
import { UserRole, DiscordUser } from '../../types';
import { formatTime } from '../../services/discordService';
import { LogOut, User, Shield, Clock } from 'lucide-react';
import { Button } from '../ui/Button';

interface NavbarProps {
  user: DiscordUser | null;
  totalTime: number;
  onLogout: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, totalTime, onLogout, currentPage, onNavigate }) => {
  return (
    <nav className="bg-[#202225] border-b border-[#202225] px-6 py-3 flex items-center justify-between shadow-md sticky top-0 z-40">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-bold text-[#5865F2] flex items-center gap-2">
          <Shield className="w-6 h-6" />
          Staff Portal
        </h1>
        
        {user && (
          <div className="hidden md:flex gap-2">
            <button 
              onClick={() => onNavigate('dashboard')}
              className={`px-3 py-1 rounded hover:bg-[#4f545c] transition ${currentPage === 'dashboard' ? 'bg-[#4f545c] text-white' : 'text-gray-400'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => onNavigate('tracker')}
              className={`px-3 py-1 rounded hover:bg-[#4f545c] transition ${currentPage === 'tracker' ? 'bg-[#4f545c] text-white' : 'text-gray-400'}`}
            >
              Time Tracker
            </button>
            {user.role === UserRole.HIGH_MANAGEMENT && (
              <button 
                onClick={() => onNavigate('admin')}
                className={`px-3 py-1 rounded hover:bg-[#4f545c] transition ${currentPage === 'admin' ? 'bg-[#4f545c] text-white' : 'text-gray-400'}`}
              >
                Upper Management
              </button>
            )}
             <button 
                onClick={() => onNavigate('settings')}
                className={`px-3 py-1 rounded hover:bg-[#4f545c] transition ${currentPage === 'settings' ? 'bg-[#4f545c] text-white' : 'text-gray-400'}`}
              >
                Settings
              </button>
          </div>
        )}
      </div>

      {user ? (
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end mr-2">
            <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total Time</span>
            <span className="text-green-400 font-mono font-bold flex items-center gap-1">
              <Clock size={14} />
              {formatTime(totalTime)}
            </span>
          </div>
          
          <div className="flex items-center gap-3 bg-[#2f3136] px-3 py-1.5 rounded-full border border-gray-700">
            <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white leading-none">{user.username}</span>
              <span className="text-[10px] text-gray-400 uppercase">{user.role.replace('_', ' ')}</span>
            </div>
          </div>
          
          <Button variant="secondary" onClick={onLogout} className="p-2 aspect-square">
            <LogOut size={18} />
          </Button>
        </div>
      ) : (
        <span className="text-gray-500 text-sm italic">Not Logged In</span>
      )}
    </nav>
  );
};
