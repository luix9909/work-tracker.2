import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Layout/Navbar';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { TimeTracker } from './pages/TimeTracker';
import { AdminPanel } from './pages/AdminPanel';
import { Alert, AlertType } from './components/ui/Alert';
import { Button } from './components/ui/Button';
import { 
  DiscordUser, 
  SessionLog, 
  TimerStatus, 
  UserRole 
} from './types';
import { DEMO_USER, MOCK_SERVER_STATS, WARNING_SOUND_URL } from './constants';
import { sendWebhookMessage, formatTime } from './services/discordService';
import { Settings } from 'lucide-react';

export default function App() {
  // State
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null);
  
  // Timer State
  const [timerStatus, setTimerStatus] = useState<TimerStatus>(TimerStatus.IDLE);
  const [currentSessionTime, setCurrentSessionTime] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionLog[]>([]);

  // Settings
  const [settings, setSettings] = useState({
    webhookUrl: 'https://discord.com/api/webhooks/1444444487219679364/ZZJcgslKbMNl4y80lrbpoxo8G0ORLkOp3Q-1WmIFxBUEyW6qxBrU8hlX4VFmrklCCHCq', // In a real app, load from DB. Here user inputs it.
    clientId: '1444436322147242134',
    guildId: '1431304799042670612',
    requiredRoleId: '1431304799059579036'
  });
  const [showSettings, setShowSettings] = useState(false);

  // Refs for intervals
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialization
  useEffect(() => {
    // Check for existing session in localStorage
    const savedUser = localStorage.getItem('user');
    const savedHistory = localStorage.getItem('history');
    const savedSettings = localStorage.getItem('settings');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedHistory) setSessionHistory(JSON.parse(savedHistory));
    if (savedSettings) setSettings(JSON.parse(savedSettings));

    // Initialize Audio
    audioRef.current = new Audio(WARNING_SOUND_URL);
  }, []);

  // Save Settings
  useEffect(() => {
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [settings]);

  // Timer Logic
  useEffect(() => {
    if (timerStatus === TimerStatus.RUNNING) {
      timerRef.current = setInterval(() => {
        setCurrentSessionTime(prev => {
          const newTime = prev + 1;
          
          // 10 Minute Warning (Every 600 seconds)
          if (newTime > 0 && newTime % 600 === 0) {
            showAlert('warning', "You've been logged in for another 10 minutes. Don't forget to logout if you're done!");
            if (audioRef.current) audioRef.current.play().catch(e => console.error("Audio play failed", e));
          }
          
          return newTime;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerStatus]);

  // Helpers
  const showAlert = (type: AlertType, message: string) => {
    setAlert({ type, message });
  };

  const handleLogin = () => {
    // REAL LOGIC (Implied): Redirect to Discord OAuth
    if(settings.clientId) {
        const redirectUri = encodeURIComponent(window.location.origin);
        const url = `https://discord.com/api/oauth2/authorize?client_id=${settings.clientId}&redirect_uri=${redirectUri}&response_type=token&scope=identify%20guilds`;
        window.location.href = url;
    } else {
        showAlert('error', "No Client ID set in settings for Real Login. Use Simulation Mode.");
    }
  };

  const handleDemoLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      const loggedUser = { ...DEMO_USER, role: UserRole.HIGH_MANAGEMENT };
      setUser(loggedUser);
      localStorage.setItem('user', JSON.stringify(loggedUser));
      setCurrentPage('dashboard');
      setIsLoading(false);
      showAlert('success', `Welcome back, ${loggedUser.username}!`);
      
      // Send login webhook
      sendWebhookMessage(
        settings.webhookUrl, 
        `**${loggedUser.username}** has logged into the Staff Portal.`
      );
    }, 1500);
  };

  const handleLogout = () => {
    if (timerStatus === TimerStatus.RUNNING || timerStatus === TimerStatus.PAUSED) {
      showAlert('error', "You must stop your shift before logging out!");
      return;
    }
    
    // Send logout webhook (generic)
    if(user) {
        sendWebhookMessage(
            settings.webhookUrl,
            `**${user.username}** has logged out.`
        );
    }

    setUser(null);
    localStorage.removeItem('user');
    setCurrentPage('login');
    showAlert('info', "Logged out successfully.");
  };

  // Timer Handlers
  const startTimer = () => {
    setTimerStatus(TimerStatus.RUNNING);
    setStartTime(Date.now());
    showAlert('success', "Shift started. Time is being recorded.");
    
    if (user) {
      sendWebhookMessage(
        settings.webhookUrl,
        `🟢 **${user.username}** started a shift.`,
        undefined,
        user.username,
        user.avatar
      );
    }
  };

  const pauseTimer = () => {
    setTimerStatus(TimerStatus.PAUSED);
    showAlert('info', "Timer paused.");
  };

  const resumeTimer = () => {
    setTimerStatus(TimerStatus.RUNNING);
    showAlert('success', "Timer resumed.");
  };

  const stopTimer = () => {
    if (!user) return;

    setTimerStatus(TimerStatus.IDLE);
    const duration = currentSessionTime;
    
    // Update User Total Time
    const updatedUser = { ...user, totalTimeSeconds: user.totalTimeSeconds + duration };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Create Log
    const newLog: SessionLog = {
      id: Date.now().toString(),
      userId: user.id,
      startTime: startTime || Date.now(),
      endTime: Date.now(),
      durationSeconds: duration,
      date: new Date().toLocaleDateString()
    };
    
    const newHistory = [...sessionHistory, newLog];
    setSessionHistory(newHistory);
    localStorage.setItem('history', JSON.stringify(newHistory));

    // Reset Timer
    setCurrentSessionTime(0);
    setStartTime(null);

    // Alert & Webhook
    showAlert('success', "Shift ended. Time saved successfully.");
    sendWebhookMessage(
      settings.webhookUrl,
      `🔴 **${user.username}** ended their shift.`,
      {
        title: "Shift Summary",
        description: `**User:** <@${user.id}>\n**Duration:** ${formatTime(duration)}\n**Total Lifetime:** ${formatTime(updatedUser.totalTimeSeconds)}`,
        color: "#ed4245"
      },
      user.username,
      user.avatar
    );
  };

  // Settings Page Render
  const renderSettings = () => (
     <div className="p-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
        <h2 className="text-3xl font-bold text-white mb-6">Application Settings</h2>
        <div className="bg-[#2f3136] p-6 rounded-lg shadow-lg border border-[#202225] space-y-4">
            <div>
                <label className="block text-gray-400 text-sm font-bold mb-2">Discord Webhook URL</label>
                <input 
                    type="text"
                    value={settings.webhookUrl}
                    onChange={(e) => setSettings({...settings, webhookUrl: e.target.value})}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="w-full bg-[#202225] text-white p-2 rounded border border-gray-700"
                />
                <p className="text-xs text-gray-500 mt-1">Required for logging start/stop events and sending reports.</p>
            </div>
             <div>
                <label className="block text-gray-400 text-sm font-bold mb-2">Discord Client ID (Optional)</label>
                <input 
                    type="text"
                    value={settings.clientId}
                    onChange={(e) => setSettings({...settings, clientId: e.target.value})}
                    placeholder="123456789..."
                    className="w-full bg-[#202225] text-white p-2 rounded border border-gray-700"
                />
                <p className="text-xs text-gray-500 mt-1">Set this to use real Discord OAuth instead of Simulation Mode.</p>
            </div>
            <Button onClick={() => setShowSettings(false)}>Save & Close</Button>
        </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-[#36393f] font-sans text-gray-100 flex flex-col">
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      
      {user && currentPage !== 'login' && (
        <Navbar 
          user={user} 
          totalTime={user.totalTimeSeconds + (timerStatus === TimerStatus.RUNNING ? currentSessionTime : 0)} 
          onLogout={handleLogout} 
          currentPage={showSettings ? 'settings' : currentPage}
          onNavigate={(page) => {
              if(page === 'settings') setShowSettings(true);
              else {
                  setShowSettings(false);
                  setCurrentPage(page);
              }
          }}
        />
      )}

      <main className="flex-1 overflow-x-hidden">
        {currentPage === 'login' && (
          <Login onLogin={handleLogin} onDemoLogin={handleDemoLogin} isLoading={isLoading} />
        )}

        {currentPage !== 'login' && showSettings && renderSettings()}

        {currentPage !== 'login' && !showSettings && (
            <>
                {currentPage === 'dashboard' && <Dashboard stats={MOCK_SERVER_STATS} />}
                
                {currentPage === 'tracker' && (
                <TimeTracker 
                    status={timerStatus}
                    currentSessionTime={currentSessionTime}
                    totalTime={user ? user.totalTimeSeconds : 0}
                    sessionHistory={sessionHistory}
                    onStart={startTimer}
                    onPause={pauseTimer}
                    onResume={resumeTimer}
                    onStop={stopTimer}
                />
                )}
                
                {currentPage === 'admin' && user?.role === UserRole.HIGH_MANAGEMENT && (
                <AdminPanel currentUser={user} settings={settings} />
                )}
                
                {currentPage === 'admin' && user?.role !== UserRole.HIGH_MANAGEMENT && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center p-8 bg-red-500/10 rounded-xl border border-red-500">
                            <h2 className="text-2xl font-bold text-red-500 mb-2">Access Denied</h2>
                            <p>You do not have the required permissions (High Management) to view this page.</p>
                        </div>
                    </div>
                )}
            </>
        )}
      </main>
    </div>
  );
}
