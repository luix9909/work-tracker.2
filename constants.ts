export const THEME_COLORS = {
  primary: '#5865F2', // Discord Blurple
  dark: '#36393f',
  darker: '#2f3136',
  darkest: '#202225',
  success: '#3ba55c',
  danger: '#ed4245',
  warning: '#faa61a',
  text: '#dcddde',
  textMuted: '#72767d'
};

// Sound for 10-minute warning
export const WARNING_SOUND_URL = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';

export const MOCK_SERVER_STATS = {
  memberCount: 12450,
  onlineCount: 3420,
  messagesToday: 15230,
  voiceActivity: 45
};

export const DEMO_USER = {
  id: '123456789',
  username: 'DemoAdmin',
  discriminator: '0000',
  avatar: 'https://picsum.photos/200',
  role: 'high_management', // Change to 'staff' to test lower perms
  totalTimeSeconds: 18000 // 5 hours initial
};
