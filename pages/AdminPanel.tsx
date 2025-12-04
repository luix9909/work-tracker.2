import React, { useState } from 'react';
import { DiscordUser, EmbedConfig } from '../types';
import { formatTime, sendWebhookMessage } from '../services/discordService';
import { ShieldAlert, Send, Trash2, Mic, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface AdminPanelProps {
  currentUser: DiscordUser;
  settings: { webhookUrl: string };
}

// Mock staff data for management list
const MOCK_STAFF = [
  { id: '1', name: 'AdminSarah', role: 'staff', status: 'Online', currentSession: 4500, totalTime: 120000 },
  { id: '2', name: 'ModMike', role: 'staff', status: 'Offline', currentSession: 0, totalTime: 85000 },
  { id: '3', name: 'HelperJohn', role: 'staff', status: 'Online', currentSession: 1200, totalTime: 34000 },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser, settings }) => {
  const [embedConfig, setEmbedConfig] = useState<EmbedConfig>({
    title: '', description: '', color: '#5865F2'
  });
  const [activeTab, setActiveTab] = useState<'embed' | 'staff'>('staff');

  const handleSendEmbed = () => {
    if (!settings.webhookUrl) {
      alert("Please configure Webhook URL in Settings first.");
      return;
    }
    sendWebhookMessage(settings.webhookUrl, '', embedConfig, currentUser.username, currentUser.avatar);
    alert('Embed sent to Discord!');
    setEmbedConfig({ title: '', description: '', color: '#5865F2' });
  };

  const handleWarnStaff = (name: string) => {
    // Play sound locally for demo, ideally triggers bot action
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play().catch(e => console.error(e));
    alert(`Audio warning sent to ${name}`);
  };

  const handleSendReport = (staffMember: any) => {
      const reportEmbed: EmbedConfig = {
          title: `Staff Report: ${staffMember.name}`,
          description: `User ID: ${staffMember.id}\nTotal Time: ${formatTime(staffMember.totalTime)}\nCurrent Session: ${formatTime(staffMember.currentSession)}`,
          color: '#ff0000',
          footer: `Requested by ${currentUser.username}`
      }
      sendWebhookMessage(settings.webhookUrl, '', reportEmbed);
      alert(`Report for ${staffMember.name} generated.`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-red-500/20 text-red-500 rounded-lg">
          <ShieldAlert size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white">Upper Management</h2>
          <p className="text-gray-400">Advanced controls and staff oversight.</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-700 pb-1">
        <button 
          onClick={() => setActiveTab('staff')}
          className={`px-4 py-2 font-medium ${activeTab === 'staff' ? 'text-white border-b-2 border-[#5865F2]' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Staff Oversight
        </button>
        <button 
          onClick={() => setActiveTab('embed')}
          className={`px-4 py-2 font-medium ${activeTab === 'embed' ? 'text-white border-b-2 border-[#5865F2]' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Embed Builder
        </button>
      </div>

      {activeTab === 'staff' && (
        <div className="bg-[#2f3136] rounded-xl shadow-lg border border-[#202225] overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#202225] text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Staff Member</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Current Session</th>
                <th className="px-6 py-4">Total Lifetime</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-sm">
              {MOCK_STAFF.map((staff) => (
                <tr key={staff.id} className="hover:bg-[#36393f] transition">
                  <td className="px-6 py-4 font-bold text-white">{staff.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${staff.status === 'Online' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {staff.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-gray-300">{formatTime(staff.currentSession)}</td>
                  <td className="px-6 py-4 font-mono text-gray-300">{formatTime(staff.totalTime)}</td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <Button variant="warning" onClick={() => handleWarnStaff(staff.name)} title="Send Audio Warning">
                        <Mic size={14} />
                    </Button>
                    <Button variant="secondary" onClick={() => handleSendReport(staff)} title="Send Report Embed">
                        <Send size={14} />
                    </Button>
                    <Button variant="danger" onClick={() => alert('Removed role (Mock)')} title="Remove Role">
                        <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'embed' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#2f3136] p-6 rounded-xl border border-[#202225] space-y-4">
                <h3 className="font-bold text-white mb-4">Message Configuration</h3>
                <div>
                    <label className="block text-xs text-gray-400 uppercase font-bold mb-1">Title</label>
                    <input 
                        type="text" 
                        value={embedConfig.title} 
                        onChange={e => setEmbedConfig({...embedConfig, title: e.target.value})}
                        className="w-full bg-[#202225] border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-[#5865F2]"
                    />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 uppercase font-bold mb-1">Description</label>
                    <textarea 
                        value={embedConfig.description} 
                        onChange={e => setEmbedConfig({...embedConfig, description: e.target.value})}
                        rows={4}
                        className="w-full bg-[#202225] border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-[#5865F2]"
                    />
                </div>
                <div>
                    <label className="block text-xs text-gray-400 uppercase font-bold mb-1">Color (Hex)</label>
                    <div className="flex gap-2">
                        <input 
                            type="color" 
                            value={embedConfig.color} 
                            onChange={e => setEmbedConfig({...embedConfig, color: e.target.value})}
                            className="bg-transparent h-10 w-10 cursor-pointer"
                        />
                         <input 
                            type="text" 
                            value={embedConfig.color} 
                            onChange={e => setEmbedConfig({...embedConfig, color: e.target.value})}
                            className="flex-1 bg-[#202225] border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-[#5865F2]"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs text-gray-400 uppercase font-bold mb-1">Image URL (Optional)</label>
                    <input 
                        type="text" 
                        value={embedConfig.imageUrl} 
                        onChange={e => setEmbedConfig({...embedConfig, imageUrl: e.target.value})}
                        className="w-full bg-[#202225] border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-[#5865F2]"
                    />
                </div>
                <Button onClick={handleSendEmbed} className="w-full mt-4">
                    <Send size={16} /> Send to Channel
                </Button>
            </div>

            <div className="bg-[#36393f] p-6 rounded-xl border border-[#202225] flex flex-col items-center justify-center">
                <h3 className="font-bold text-gray-400 mb-4 w-full text-left text-sm uppercase">Preview</h3>
                <div className="w-full bg-[#2f3136] rounded border-l-4 p-4 max-w-sm" style={{ borderColor: embedConfig.color }}>
                    <h4 className="font-bold text-white mb-2">{embedConfig.title || 'Embed Title'}</h4>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{embedConfig.description || 'Embed description will appear here...'}</p>
                    {embedConfig.imageUrl && (
                        <img src={embedConfig.imageUrl} alt="Embed" className="mt-3 rounded w-full object-cover" />
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
