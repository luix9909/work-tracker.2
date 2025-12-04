import { EmbedConfig, DiscordUser } from '../types';

export const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const sendWebhookMessage = async (webhookUrl: string, content: string, embed?: EmbedConfig, username?: string, avatarUrl?: string) => {
  if (!webhookUrl) {
    console.warn("No Webhook URL configured");
    return;
  }

  const payload: any = {
    username: username || "Staff Manager Bot",
    avatar_url: avatarUrl,
    content: content
  };

  if (embed) {
    payload.embeds = [{
      title: embed.title,
      description: embed.description,
      color: parseInt(embed.color.replace('#', ''), 16),
      image: embed.imageUrl ? { url: embed.imageUrl } : undefined,
      footer: embed.footer ? { text: embed.footer } : undefined,
      timestamp: new Date().toISOString()
    }];
  }

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.error("Failed to send webhook", error);
  }
};
