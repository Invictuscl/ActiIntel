import { UserProfile, PushMessage, ChannelType, ChannelConfig, MessageTemplate } from '@/types';

interface ScheduleResult {
  success: boolean;
  scheduledTime?: Date;
  error?: string;
}

interface DeliveryStatus {
  messageId: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  timestamp: Date;
  details?: string;
}

export class PushEngine {
  private channels: Map<ChannelType, ChannelConfig> = new Map();
  private messageQueue: PushMessage[] = [];
  private sentMessages: Map<string, DeliveryStatus> = new Map();

  constructor() {
    this.initializeChannels();
  }

  private initializeChannels(): void {
    const defaultConfigs: ChannelConfig[] = [
      {
        channelType: 'push',
        enabled: true,
        dailyLimit: 5,
        cooldownMinutes: 60,
        provider: 'fcm',
        config: {},
      },
      {
        channelType: 'sms',
        enabled: true,
        dailyLimit: 3,
        cooldownMinutes: 120,
        provider: 'twilio',
        config: {},
      },
      {
        channelType: 'email',
        enabled: true,
        dailyLimit: 2,
        cooldownMinutes: 240,
        provider: 'sendgrid',
        config: {},
      },
      {
        channelType: 'in_app',
        enabled: true,
        dailyLimit: 10,
        cooldownMinutes: 30,
        provider: 'internal',
        config: {},
      },
    ];
    
    for (const config of defaultConfigs) {
      this.channels.set(config.channelType, config);
    }
  }

  schedulePush(message: PushMessage): ScheduleResult {
    const channelConfig = this.channels.get(message.channel);
    
    if (!channelConfig) {
      return { success: false, error: '未知的推送渠道' };
    }
    
    if (!channelConfig.enabled) {
      return { success: false, error: '该推送渠道已禁用' };
    }
    
    const scheduledTime = message.scheduledTime || new Date(Date.now() + 60000);
    
    this.messageQueue.push({
      ...message,
      scheduledTime,
      status: 'pending',
    });
    
    this.sentMessages.set(message.messageId, {
      messageId: message.messageId,
      status: 'pending',
      timestamp: new Date(),
    });
    
    return { success: true, scheduledTime };
  }

  selectOptimalChannel(user: UserProfile): ChannelType {
    const { behaviorFeatures } = user;
    
    if (behaviorFeatures.activityScore > 70) {
      return 'push';
    } else if (behaviorFeatures.churnRisk > 60) {
      return 'email';
    } else if (user.totalSpent > 1000) {
      return 'email';
    } else {
      return 'push';
    }
  }

  checkRateLimit(userId: string, channel: ChannelType): boolean {
    const channelConfig = this.channels.get(channel);
    if (!channelConfig) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayMessages = this.messageQueue.filter(
      m => m.userId === userId && 
           m.channel === channel && 
           m.scheduledTime && 
           new Date(m.scheduledTime) >= today
    );
    
    return todayMessages.length < channelConfig.dailyLimit;
  }

  trackDelivery(messageId: string): DeliveryStatus {
    const status = this.sentMessages.get(messageId);
    if (!status) {
      return {
        messageId,
        status: 'failed',
        timestamp: new Date(),
        details: '消息不存在',
      };
    }
    return status;
  }

  updateDeliveryStatus(messageId: string, status: DeliveryStatus['status'], details?: string): void {
    this.sentMessages.set(messageId, {
      messageId,
      status,
      timestamp: new Date(),
      details,
    });
  }

  getChannelConfig(channel: ChannelType): ChannelConfig | undefined {
    return this.channels.get(channel);
  }

  updateChannelConfig(channel: ChannelType, config: Partial<ChannelConfig>): void {
    const existing = this.channels.get(channel);
    if (existing) {
      this.channels.set(channel, { ...existing, ...config });
    }
  }

  getPendingMessages(): PushMessage[] {
    return this.messageQueue.filter(m => m.status === 'pending');
  }

  processQueue(): { processed: number; failed: number } {
    let processed = 0;
    let failed = 0;
    
    const now = new Date();
    const toProcess = this.messageQueue.filter(
      m => m.status === 'pending' && 
           m.scheduledTime && 
           new Date(m.scheduledTime) <= now
    );
    
    for (const message of toProcess) {
      const success = this.sendMessage(message);
      if (success) {
        processed++;
        this.updateDeliveryStatus(message.messageId, 'sent');
      } else {
        failed++;
        this.updateDeliveryStatus(message.messageId, 'failed', '发送失败');
      }
    }
    
    return { processed, failed };
  }

  private sendMessage(message: PushMessage): boolean {
    return Math.random() > 0.1;
  }

  createMessageFromTemplate(
    template: MessageTemplate,
    userId: string,
    variables: Record<string, string>
  ): PushMessage {
    let content = template.content;
    
    for (const [key, value] of Object.entries(variables)) {
      content = content.replace(new RegExp(`{${key}}`, 'g'), value);
    }
    
    return {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      channel: template.channel,
      title: template.subject || '',
      content,
      status: 'pending',
      metadata: {},
    };
  }

  getChannelStats(): Record<ChannelType, { sent: number; delivered: number; failed: number }> {
    const stats: Record<string, { sent: number; delivered: number; failed: number }> = {};
    
    this.channels.forEach((_, channel) => {
      stats[channel] = { sent: 0, delivered: 0, failed: 0 };
    });
    
    this.sentMessages.forEach((status, _) => {
      const message = this.messageQueue.find(m => m.messageId === status.messageId);
      if (message && stats[message.channel]) {
        if (status.status === 'sent') stats[message.channel].sent++;
        if (status.status === 'delivered') stats[message.channel].delivered++;
        if (status.status === 'failed') stats[message.channel].failed++;
      }
    });
    
    return stats as Record<ChannelType, { sent: number; delivered: number; failed: number }>;
  }
}

export const pushEngine = new PushEngine();
