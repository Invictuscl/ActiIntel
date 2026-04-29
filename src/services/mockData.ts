import {
  UserProfile,
  UserEvent,
  UserSegment,
  Campaign,
  ABTest,
  ChannelConfig,
  MessageTemplate,
  DashboardMetrics,
  TrendData,
  EventType,
  SegmentType,
  ChannelType,
} from '@/types';

const firstNames = ['张伟', '李娜', '王芳', '刘洋', '陈明', '杨丽', '赵强', '黄敏', '周杰', '吴婷', '徐磊', '孙静', '马超', '朱红', '胡军', '郭燕', '林峰', '何雪', '高峰', '梁欣'];
const lastNames = ['', '', '', '', '', '', '', '', '', ''];

function randomName(): string {
  return firstNames[Math.floor(Math.random() * firstNames.length)];
}

function randomEmail(name: string): string {
  const domains = ['qq.com', '163.com', 'gmail.com', 'outlook.com', 'sina.com'];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  const pinyin = name.charCodeAt(0).toString(16);
  return `${pinyin}${Math.floor(Math.random() * 10000)}@${domain}`;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateUsers(count: number): UserProfile[] {
  const users: UserProfile[] = [];
  const segments: SegmentType[] = ['high_value', 'active', 'dormant', 'new_user', 'churn_risk', 'potential'];
  
  for (let i = 0; i < count; i++) {
    const name = randomName();
    const registerDate = randomDate(new Date('2022-01-01'), new Date('2024-12-01'));
    const lastActive = randomDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date());
    const totalPurchases = Math.floor(Math.random() * 50);
    const totalSpent = Math.round(totalPurchases * (50 + Math.random() * 500) * 100) / 100;
    
    const activityScore = Math.floor(Math.random() * 100);
    const purchasePropensity = Math.floor(Math.random() * 100);
    const churnRisk = Math.floor(Math.random() * 100);
    const engagementLevel = Math.floor(Math.random() * 100);
    
    let segment: SegmentType = 'potential';
    if (totalSpent > 5000 && activityScore > 70) segment = 'high_value';
    else if (activityScore > 60 && churnRisk < 30) segment = 'active';
    else if (churnRisk > 50 && totalPurchases > 0) segment = 'dormant';
    else if ((Date.now() - registerDate.getTime()) < 7 * 24 * 60 * 60 * 1000) segment = 'new_user';
    else if (churnRisk > 60 && activityScore < 40) segment = 'churn_risk';
    
    users.push({
      userId: `user_${i.toString().padStart(6, '0')}`,
      name,
      email: randomEmail(name),
      phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}${i}`,
      registerDate,
      lastActive,
      totalPurchases,
      totalSpent,
      segment,
      tags: randomElement([['VIP'], ['新客'], ['活跃'], ['高消费'], ['潜力股'], []]),
      preferences: {
        preferredChannel: randomElement(['push', 'email', 'sms'] as const),
        interests: randomElement([['科技'], ['时尚'], ['美食'], ['旅游'], ['运动']]),
      },
      behaviorFeatures: {
        activityScore,
        purchasePropensity,
        churnRisk,
        engagementLevel,
      },
    });
  }
  
  return users;
}

export function generateEvents(users: UserProfile[], eventsPerUser: number): UserEvent[] {
  const events: UserEvent[] = [];
  const eventTypes: EventType[] = ['page_view', 'click', 'purchase', 'add_to_cart', 'search', 'login', 'share', 'favorite'];
  const platforms: Array<'ios' | 'android' | 'web'> = ['ios', 'android', 'web'];
  
  for (const user of users) {
    for (let i = 0; i < eventsPerUser; i++) {
      const timestamp = randomDate(
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        new Date()
      );
      
      events.push({
        eventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: user.userId,
        eventType: randomElement(eventTypes),
        timestamp,
        properties: {
          page: randomElement(['/home', '/product', '/cart', '/profile', '/search']),
          referrer: randomElement(['direct', 'search', 'social', 'email']),
        },
        deviceInfo: {
          platform: randomElement(platforms),
          os: randomElement(['iOS 17', 'Android 14', 'Windows 11', 'macOS 14']),
          browser: randomElement(['Chrome', 'Safari', 'Firefox', 'Edge']),
          screenResolution: randomElement(['1920x1080', '2560x1440', '390x844', '412x915']),
        },
        sessionId: `sess_${Math.random().toString(36).substr(2, 8)}`,
      });
    }
  }
  
  return events;
}

export function generateSegments(users: UserProfile[]): UserSegment[] {
  const segmentCounts: Record<SegmentType, number> = {
    high_value: 0,
    active: 0,
    dormant: 0,
    new_user: 0,
    churn_risk: 0,
    potential: 0,
  };
  
  for (const user of users) {
    segmentCounts[user.segment]++;
  }
  
  const segmentInfo: Record<SegmentType, { name: string; description: string; color: string }> = {
    high_value: { name: '高价值用户', description: '消费金额高、活跃度高的核心用户', color: '#8B5CF6' },
    active: { name: '活跃用户', description: '近期活跃度较高的用户', color: '#06B6D4' },
    dormant: { name: '沉睡用户', description: '曾经活跃但近期未活跃的用户', color: '#F59E0B' },
    new_user: { name: '新用户', description: '注册时间较短的新用户', color: '#10B981' },
    churn_risk: { name: '流失风险用户', description: '有流失倾向的用户', color: '#EF4444' },
    potential: { name: '潜力用户', description: '有转化潜力的用户', color: '#EC4899' },
  };
  
  return Object.entries(segmentCounts).map(([type, count]) => ({
    segmentId: type as SegmentType,
    segmentName: segmentInfo[type as SegmentType].name,
    description: segmentInfo[type as SegmentType].description,
    userCount: count,
    criteria: [],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date(),
    color: segmentInfo[type as SegmentType].color,
  }));
}

export function generateCampaigns(count: number): Campaign[] {
  const campaigns: Campaign[] = [];
  const statuses: Campaign['status'][] = ['draft', 'scheduled', 'running', 'completed', 'paused'];
  const channels: ChannelType[] = ['push', 'sms', 'email', 'in_app'];
  const names = [
    '双十一大促活动', '新用户专享优惠', '会员日特惠', '春季焕新活动',
    '618年中大促', '周年庆活动', '暑期狂欢节', '双十二活动',
  ];
  
  for (let i = 0; i < count; i++) {
    const status = randomElement(statuses);
    const sent = Math.floor(Math.random() * 100000) + 10000;
    const delivered = Math.floor(sent * (0.85 + Math.random() * 0.1));
    const opened = Math.floor(delivered * (0.1 + Math.random() * 0.3));
    const clicked = Math.floor(opened * (0.05 + Math.random() * 0.2));
    const converted = Math.floor(clicked * (0.01 + Math.random() * 0.1));
    
    campaigns.push({
      campaignId: `camp_${i.toString().padStart(4, '0')}`,
      name: names[i % names.length],
      description: '这是一个运营活动',
      targetSegment: randomElement(['high_value', 'active', 'dormant', 'new_user', 'churn_risk', 'potential']),
      channel: randomElement(channels),
      contentTemplate: {
        title: '活动标题',
        body: '活动内容描述',
        actionUrl: '/campaign',
      },
      status,
      scheduledTime: status === 'scheduled' ? new Date(Date.now() + 86400000) : undefined,
      startTime: ['running', 'completed'].includes(status) ? new Date(Date.now() - 86400000 * 3) : undefined,
      endTime: status === 'completed' ? new Date(Date.now() - 86400000) : undefined,
      budget: Math.floor(Math.random() * 50000) + 5000,
      metrics: { sent, delivered, opened, clicked, converted },
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    });
  }
  
  return campaigns;
}

export function generateABTests(count: number): ABTest[] {
  const tests: ABTest[] = [];
  const names = [
    '首页改版测试', '推送文案优化测试', '商品详情页测试', '结算流程优化测试',
    '会员权益展示测试', '搜索结果排序测试', '活动页面布局测试', '推荐算法测试',
  ];
  
  for (let i = 0; i < count; i++) {
    const sampleSize = Math.floor(Math.random() * 50000) + 10000;
    const controlConversions = Math.floor(sampleSize / 2 * 0.05);
    const treatmentConversions = Math.floor(sampleSize / 2 * (0.05 + Math.random() * 0.03));
    
    tests.push({
      testId: `test_${i.toString().padStart(4, '0')}`,
      name: names[i % names.length],
      description: '测试描述',
      controlGroup: {
        name: '对照组',
        userCount: Math.floor(sampleSize / 2),
        config: { variant: 'A' },
      },
      treatmentGroup: {
        name: '实验组',
        userCount: Math.floor(sampleSize / 2),
        config: { variant: 'B' },
      },
      sampleSize,
      startTime: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
      status: i < count - 2 ? 'completed' : 'running',
      metrics: {
        control: { impressions: sampleSize / 2, conversions: controlConversions },
        treatment: { impressions: sampleSize / 2, conversions: treatmentConversions },
        significance: 0.85 + Math.random() * 0.14,
        winner: treatmentConversions > controlConversions ? 'treatment' : 'control',
      },
    });
  }
  
  return tests;
}

export function generateChannelConfigs(): ChannelConfig[] {
  return [
    {
      channelType: 'push',
      enabled: true,
      dailyLimit: 5,
      cooldownMinutes: 60,
      provider: 'Firebase Cloud Messaging',
      config: { apiKey: 'xxx', projectId: 'xxx' },
    },
    {
      channelType: 'sms',
      enabled: true,
      dailyLimit: 3,
      cooldownMinutes: 120,
      provider: '阿里云短信',
      config: { accessKeyId: 'xxx', signName: '运营平台' },
    },
    {
      channelType: 'email',
      enabled: true,
      dailyLimit: 2,
      cooldownMinutes: 240,
      provider: 'SendGrid',
      config: { apiKey: 'xxx', fromEmail: 'noreply@example.com' },
    },
    {
      channelType: 'in_app',
      enabled: true,
      dailyLimit: 10,
      cooldownMinutes: 30,
      provider: '内部系统',
      config: {},
    },
  ];
}

export function generateMessageTemplates(): MessageTemplate[] {
  return [
    {
      templateId: 'tpl_001',
      name: '新用户欢迎',
      channel: 'push',
      subject: '欢迎加入',
      content: '欢迎加入我们的平台，{name}！新用户专享优惠已为您准备好。',
      variables: ['name'],
      createdAt: new Date('2024-01-01'),
    },
    {
      templateId: 'tpl_002',
      name: '活动通知',
      channel: 'push',
      subject: '活动提醒',
      content: '{name}，您关注的商品正在促销，限时优惠不要错过！',
      variables: ['name'],
      createdAt: new Date('2024-01-15'),
    },
    {
      templateId: 'tpl_003',
      name: '订单确认',
      channel: 'email',
      subject: '订单确认通知',
      content: '尊敬的{name}，您的订单已确认，订单号：{orderId}。',
      variables: ['name', 'orderId'],
      createdAt: new Date('2024-02-01'),
    },
    {
      templateId: 'tpl_004',
      name: '流失召回',
      channel: 'sms',
      content: '好久不见，{name}！专属优惠码：{code}，期待您的回归。',
      variables: ['name', 'code'],
      createdAt: new Date('2024-02-15'),
    },
  ];
}

export function generateDashboardMetrics(): DashboardMetrics {
  return {
    dau: 642000,
    mau: 1850000,
    dauChange: 28,
    mauChange: 15,
    conversionRate: 4.6,
    conversionChange: 45,
    retentionRate: 68.5,
    retentionChange: 12,
    totalRevenue: 12500000,
    revenueChange: 35,
    activeUsers: 128456,
    eventsToday: 12500000,
  };
}

export function generateTrendData(days: number): TrendData[] {
  const data: TrendData[] = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: 500000 + Math.floor(Math.random() * 200000),
    });
  }
  
  return data;
}

export function generateHourlyActiveUsers(): number[] {
  return Array.from({ length: 24 }, (_, hour) => {
    if (hour >= 9 && hour <= 18) {
      return 30000 + Math.floor(Math.random() * 20000);
    } else if (hour >= 20 && hour <= 23) {
      return 40000 + Math.floor(Math.random() * 30000);
    } else {
      return 5000 + Math.floor(Math.random() * 10000);
    }
  });
}

export function generateRealtimeEvents(count: number): Array<{ time: string; event: string; user: string }> {
  const events: Array<{ time: string; event: string; user: string }> = [];
  const eventTypes = ['页面浏览', '点击', '购买', '加购', '搜索', '登录', '分享', '收藏'];
  
  for (let i = 0; i < count; i++) {
    const now = new Date(Date.now() - i * 1000 * Math.random() * 10);
    events.push({
      time: now.toLocaleTimeString('zh-CN'),
      event: randomElement(eventTypes),
      user: randomName(),
    });
  }
  
  return events;
}
