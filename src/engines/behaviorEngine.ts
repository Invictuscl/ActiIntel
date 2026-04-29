import { UserEvent, UserJourney, FunnelStep, UserProfile, BehaviorFeatures } from '@/types';

export class BehaviorAnalysisEngine {
  analyzeUserJourney(events: UserEvent[]): UserJourney {
    const sortedEvents = [...events].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    
    const userId = sortedEvents[0]?.userId || '';
    const firstEvent = sortedEvents[0];
    const lastEvent = sortedEvents[sortedEvents.length - 1];
    
    const duration = firstEvent && lastEvent
      ? new Date(lastEvent.timestamp).getTime() - new Date(firstEvent.timestamp).getTime()
      : 0;
    
    const path = sortedEvents.map(e => e.eventType);
    
    return {
      userId,
      events: sortedEvents,
      duration,
      path,
    };
  }

  calculateFunnel(events: UserEvent[], steps: string[]): FunnelStep[] {
    const result: FunnelStep[] = [];
    let previousCount = events.length;
    
    for (let i = 0; i < steps.length; i++) {
      const stepEvents = events.filter(e => e.eventType === steps[i]);
      const count = stepEvents.length;
      const conversionRate = previousCount > 0 ? (count / previousCount) * 100 : 0;
      
      result.push({
        name: steps[i],
        count,
        conversionRate: Math.round(conversionRate * 100) / 100,
      });
      
      previousCount = count;
    }
    
    return result;
  }

  calculateBehaviorFeatures(user: UserProfile, events: UserEvent[]): BehaviorFeatures {
    const now = new Date();
    const last7Days = events.filter(
      e => new Date(e.timestamp).getTime() > now.getTime() - 7 * 24 * 60 * 60 * 1000
    );
    
    const activityScore = Math.min(100, last7Days.length * 2);
    
    const purchaseEvents = events.filter(e => e.eventType === 'purchase');
    const purchasePropensity = purchaseEvents.length > 0 
      ? Math.min(100, (purchaseEvents.length / events.length) * 100 * 5)
      : 0;
    
    const daysSinceLastActive = Math.floor(
      (now.getTime() - new Date(user.lastActive).getTime()) / (24 * 60 * 60 * 1000)
    );
    const churnRisk = Math.min(100, daysSinceLastActive * 3);
    
    const engagementEvents = events.filter(
      e => ['click', 'share', 'favorite', 'comment'].includes(e.eventType)
    );
    const engagementLevel = Math.min(100, engagementEvents.length * 3);
    
    return {
      activityScore: Math.round(activityScore),
      purchasePropensity: Math.round(purchasePropensity),
      churnRisk: Math.round(churnRisk),
      engagementLevel: Math.round(engagementLevel),
    };
  }

  getEventDistribution(events: UserEvent[]): Record<string, number> {
    const distribution: Record<string, number> = {};
    
    for (const event of events) {
      distribution[event.eventType] = (distribution[event.eventType] || 0) + 1;
    }
    
    return distribution;
  }

  getHourlyDistribution(events: UserEvent[]): number[] {
    const hourly = new Array(24).fill(0);
    
    for (const event of events) {
      const hour = new Date(event.timestamp).getHours();
      hourly[hour]++;
    }
    
    return hourly;
  }
}

export const behaviorEngine = new BehaviorAnalysisEngine();
