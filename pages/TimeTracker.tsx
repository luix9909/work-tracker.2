import React, { useEffect } from 'react';
import { TimerStatus, SessionLog } from '../types';
import { formatTime } from '../services/discordService';
import { Play, Pause, Square, Save, History, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface TimeTrackerProps {
  status: TimerStatus;
  currentSessionTime: number;
  totalTime: number;
  sessionHistory: SessionLog[];
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export const TimeTracker: React.FC<TimeTrackerProps> = ({
  status,
  currentSessionTime,
  totalTime,
  sessionHistory,
  onStart,
  onPause,
  onResume,
  onStop
}) => {
  
  // Calculate stroke dasharray for the circular progress (just visual flair)
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  // Let's make it pulse or fill based on seconds
  const progress = (currentSessionTime % 60) / 60;
  const dashoffset = circumference - progress * circumference;

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 h-[calc(100vh-80px)]">
      {/* Left Panel: Active Timer */}
      <div className="flex-1 bg-[#2f3136] rounded-xl shadow-2xl p-8 flex flex-col items-center justify-center border border-[#202225] relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-[#202225]">
          <div 
            className={`h-full transition-all duration-1000 ${status === TimerStatus.RUNNING ? 'bg-green-500 w-full animate-pulse' : status === TimerStatus.PAUSED ? 'bg-yellow-500 w-1/2' : 'bg-gray-500 w-0'}`} 
          />
        </div>

        <h2 className="text-2xl font-bold text-gray-300 mb-8 uppercase tracking-widest">Current Session</h2>

        <div className="relative mb-12 group">
           {/* Visual Ring */}
           <svg className="transform -rotate-90 w-72 h-72">
            <circle
              cx="144"
              cy="144"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-[#202225]"
            />
            <circle
              cx="144"
              cy="144"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={status === TimerStatus.IDLE ? circumference : dashoffset}
              className={`transition-all duration-1000 ${status === TimerStatus.RUNNING ? 'text-green-500' : status === TimerStatus.PAUSED ? 'text-yellow-500' : 'text-gray-500'}`}
            />
          </svg>
          
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
             <span className={`text-5xl font-mono font-bold ${status === TimerStatus.RUNNING ? 'text-white' : 'text-gray-400'}`}>
               {formatTime(currentSessionTime)}
             </span>
             <p className="text-sm text-gray-500 mt-2 font-bold tracking-wider">{status}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          {status === TimerStatus.IDLE ? (
            <Button onClick={onStart} variant="success" className="col-span-2 py-4 text-lg shadow-[0_0_20px_rgba(59,165,92,0.3)]">
              <Play className="mr-2" /> Start Shift
            </Button>
          ) : (
            <>
              {status === TimerStatus.RUNNING ? (
                <Button onClick={onPause} variant="warning" className="py-4 text-lg">
                  <Pause className="mr-2" /> Pause
                </Button>
              ) : (
                <Button onClick={onResume} variant="success" className="py-4 text-lg">
                  <Play className="mr-2" /> Resume
                </Button>
              )}
              
              <Button onClick={onStop} variant="danger" className="py-4 text-lg shadow-[0_0_20px_rgba(237,66,69,0.3)]">
                <Square className="mr-2" /> End Shift
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Right Panel: Stats & History */}
      <div className="lg:w-96 flex flex-col gap-6">
        {/* Total Time Card */}
        <div className="bg-[#2f3136] rounded-xl p-6 border border-[#202225] shadow-lg">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-purple-500/20 text-purple-400 rounded-lg">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-xs uppercase font-bold">Lifetime Stats</p>
              <h3 className="text-2xl font-bold text-white">{formatTime(totalTime)}</h3>
            </div>
          </div>
        </div>

        {/* History List */}
        <div className="bg-[#2f3136] rounded-xl p-6 border border-[#202225] shadow-lg flex-1 overflow-hidden flex flex-col">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <History size={18} /> Session History
          </h3>
          
          <div className="overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-[#202225] scrollbar-track-transparent flex-1">
            {sessionHistory.length === 0 ? (
              <p className="text-gray-500 text-center text-sm py-4">No sessions recorded yet.</p>
            ) : (
              sessionHistory.slice().reverse().map((session) => (
                <div key={session.id} className="bg-[#202225] p-3 rounded border border-gray-800 hover:border-gray-600 transition-colors">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-gray-500 font-mono">{session.date}</span>
                    <span className="text-green-400 font-mono font-bold text-sm">{formatTime(session.durationSeconds)}</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                    <div className="bg-[#5865F2] h-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
