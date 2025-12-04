import React from 'react';
import { ServerStats } from '../types';
import { MOCK_SERVER_STATS } from '../constants';
import { Users, MessageSquare, Mic, Activity } from 'lucide-react';

interface DashboardProps {
  stats: ServerStats;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-[#2f3136] p-6 rounded-lg shadow-lg border-l-4 hover:translate-y-[-2px] transition-transform duration-200" style={{ borderColor: color }}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-400 text-sm uppercase font-bold mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white">{value}</h3>
      </div>
      <div className="p-3 rounded-full bg-[#202225] text-white opacity-80" style={{ color: color }}>
        {icon}
      </div>
    </div>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Server Overview</h2>
        <p className="text-gray-400">Real-time statistics for the community.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          title="Total Members" 
          value={MOCK_SERVER_STATS.memberCount.toLocaleString()} 
          icon={<Users size={24} />} 
          color="#5865F2" 
        />
        <StatCard 
          title="Online Now" 
          value={MOCK_SERVER_STATS.onlineCount.toLocaleString()} 
          icon={<Activity size={24} />} 
          color="#3ba55c" 
        />
        <StatCard 
          title="Messages (24h)" 
          value={MOCK_SERVER_STATS.messagesToday.toLocaleString()} 
          icon={<MessageSquare size={24} />} 
          color="#faa61a" 
        />
        <StatCard 
          title="Voice Activity" 
          value={MOCK_SERVER_STATS.voiceActivity} 
          icon={<Mic size={24} />} 
          color="#ed4245" 
        />
      </div>

      <div className="bg-[#2f3136] rounded-lg p-6 shadow-lg border border-[#202225]">
        <h3 className="text-xl font-bold text-white mb-4">Staff Announcements</h3>
        <div className="space-y-4">
          <div className="bg-[#202225] p-4 rounded border-l-2 border-yellow-500">
            <h4 className="font-bold text-yellow-500 text-sm mb-1">IMPORTANT</h4>
            <p className="text-gray-300 text-sm">Please remember to use the Time Tracker accurately. Automated reports are generated every Sunday.</p>
          </div>
          <div className="bg-[#202225] p-4 rounded border-l-2 border-blue-500">
            <h4 className="font-bold text-blue-500 text-sm mb-1">UPDATE</h4>
            <p className="text-gray-300 text-sm">New permission nodes added for the high management dashboard. Check your access.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
