import { UserProfile, UserSegment, ChannelType, Campaign, ContentTemplate } from '@/types';

interface Strategy {
  segmentId: string;
  channel: ChannelType;
  priority: number;
  content: ContentTemplate;
  scheduledTime?: Date;
}

interface ChannelRecommendation {
  primary: ChannelType;
  secondary: ChannelType[];
  reason: string;
}

export class StrategyEngine {
  generateStrategies(segment: UserSegment, users: UserProfile[]): Strategy[] {
    const strategies: Strategy[] = [];
    
    const avgPurchasePropensity = this.calculateAverage(users, 'purchasePropensity');
    const avgActivityScore = this.calculateAverage(users, 'activityScore');
    
    let primaryChannel: ChannelType = 'push';
    let priority = 5;
    
    if (segment.segmentId === 'high_value') {
      primaryChannel = 'email';
      priority = 10;
    } else if (segment.segmentId === 'dormant') {
      primaryChannel = 'sms';
      priority = 8;
    } else if (segment.segmentId === 'new_user') {
      primaryChannel = 'push';
      priority = 9;
    } else if (avgPurchasePropensity > 50) {
      primaryChannel = 'push';
      priority = 7;
    }
    
    const content = this.generateContent(segment, avgActivityScore);
    
    strategies.push({
      segmentId: segment.segmentId,
      channel: primaryChannel,
      priority,
      content,
    });
    
    return strategies;
  }

  optimizeChannel(user: UserProfile): ChannelRecommendation {
    const { behaviorFeatures, preferences } = user;
    
    let primary: ChannelType = 'push';
    const secondary: ChannelType[] = [];
    let reason = '基于用户活跃度推荐';
    
    if (behaviorFeatures.activityScore > 70) {
      primary = 'push';
      secondary.push('in_app');
      reason = '高活跃用户，推送效果最佳';
    } else if (behaviorFeatures.churnRisk > 60) {
      primary = 'email';
      secondary.push('sms');
      reason = '流失风险用户，邮件触达更有效';
    } else if (user.totalSpent > 1000) {
      primary = 'email';
      secondary.push('push');
      reason = '高消费用户，邮件转化率更高';
    } else {
      primary = 'push';
      secondary.push('in_app', 'email');
      reason = '常规用户，推送优先';
    }
    
    if (preferences.preferredChannel) {
      primary = preferences.preferredChannel as ChannelType;
      reason = '用户偏好渠道';
    }
    
    return { primary, secondary, reason };
  }

  personalizeContent(user: UserProfile, template: ContentTemplate): ContentTemplate {
    let personalizedContent = { ...template };
    
    personalizedContent.title = template.title
      .replace('{name}', user.name)
      .replace('{segment}', user.segment);
    
    personalizedContent.body = template.body
      .replace('{name}', user.name)
      .replace('{totalPurchases}', String(user.totalPurchases))
      .replace('{totalSpent}', String(Math.round(user.totalSpent)));
    
    return personalizedContent;
  }

  schedulePush(
    users: UserProfile[],
    constraints: { maxPerHour: number; preferredHours: number[] }
  ): Map<number, UserProfile[]> {
    const schedule = new Map<number, UserProfile[]>();
    const { maxPerHour, preferredHours } = constraints;
    
    let currentHourIndex = 0;
    let currentHourCount = 0;
    
    for (const user of users) {
      const hour = preferredHours[currentHourIndex % preferredHours.length];
      
      if (!schedule.has(hour)) {
        schedule.set(hour, []);
      }
      
      const hourUsers = schedule.get(hour)!;
      hourUsers.push(user);
      currentHourCount++;
      
      if (currentHourCount >= maxPerHour) {
        currentHourCount = 0;
        currentHourIndex++;
      }
    }
    
    return schedule;
  }

  private calculateAverage(users: UserProfile[], feature: keyof UserProfile['behaviorFeatures']): number {
    if (users.length === 0) return 0;
    const sum = users.reduce((acc, user) => acc + user.behaviorFeatures[feature], 0);
    return sum / users.length;
  }

  private generateContent(segment: UserSegment, avgActivityScore: number): ContentTemplate {
    const templates: Record<string, ContentTemplate> = {
      high_value: {
        title: '尊敬的{name}，专属优惠已为您准备好',
        body: '感谢您的支持！作为我们的高价值会员，您享有专属折扣特权。',
        actionUrl: '/vip-offers',
      },
      active: {
        title: '{name}，今日精选推荐',
        body: '根据您的偏好，我们为您精选了以下内容。',
        actionUrl: '/recommendations',
      },
      dormant: {
        title: '好久不见，{name}！',
        body: '我们想念您！回来即享专属优惠，期待您的回归。',
        actionUrl: '/welcome-back',
      },
      new_user: {
        title: '欢迎加入，{name}！',
        body: '新用户专享福利已到账，快来探索吧！',
        actionUrl: '/new-user-gifts',
      },
      churn_risk: {
        title: '{name}，别错过您的专属福利',
        body: '您的积分即将过期，快来使用吧！',
        actionUrl: '/points',
      },
      potential: {
        title: '{name}，为您推荐',
        body: '发现您可能感兴趣的内容，快来看看吧！',
        actionUrl: '/discover',
      },
    };
    
    return templates[segment.segmentId] || templates.active;
  }

  evaluateCampaignPerformance(campaign: Campaign): {
    score: number;
    insights: string[];
    recommendations: string[];
  } {
    const { metrics, budget } = campaign;
    const deliveryRate = metrics.delivered / metrics.sent;
    const openRate = metrics.opened / metrics.delivered;
    const clickRate = metrics.clicked / metrics.opened;
    const conversionRate = metrics.converted / metrics.clicked;
    const costPerConversion = budget / metrics.converted;
    
    const score = Math.round(
      deliveryRate * 20 + openRate * 25 + clickRate * 25 + conversionRate * 30
    );
    
    const insights: string[] = [];
    const recommendations: string[] = [];
    
    if (deliveryRate < 0.9) {
      insights.push('送达率偏低，可能存在无效联系方式');
      recommendations.push('清理用户联系方式数据');
    }
    
    if (openRate < 0.2) {
      insights.push('打开率较低，标题可能不够吸引人');
      recommendations.push('优化消息标题，增加个性化元素');
    }
    
    if (clickRate < 0.1) {
      insights.push('点击率偏低，内容与用户需求匹配度不高');
      recommendations.push('优化内容相关性，添加更明确的行动号召');
    }
    
    if (conversionRate < 0.05) {
      insights.push('转化率较低，落地页体验可能需要优化');
      recommendations.push('优化落地页设计，简化转化流程');
    }
    
    return { score, insights, recommendations };
  }
}

export const strategyEngine = new StrategyEngine();
