import { UserProfile, UserSegment, SegmentType, SegmentCriteria } from '@/types';

interface SegmentRule {
  type: SegmentType;
  name: string;
  description: string;
  color: string;
  evaluate: (user: UserProfile) => boolean;
}

const segmentRules: SegmentRule[] = [
  {
    type: 'high_value',
    name: '高价值用户',
    description: '消费金额高、活跃度高的核心用户',
    color: '#8B5CF6',
    evaluate: (user) => 
      user.totalSpent > 5000 && user.behaviorFeatures.activityScore > 70,
  },
  {
    type: 'active',
    name: '活跃用户',
    description: '近期活跃度较高的用户',
    color: '#06B6D4',
    evaluate: (user) => 
      user.behaviorFeatures.activityScore > 60 && user.behaviorFeatures.churnRisk < 30,
  },
  {
    type: 'dormant',
    name: '沉睡用户',
    description: '曾经活跃但近期未活跃的用户',
    color: '#F59E0B',
    evaluate: (user) => 
      user.behaviorFeatures.churnRisk > 50 && user.totalPurchases > 0,
  },
  {
    type: 'new_user',
    name: '新用户',
    description: '注册时间较短的新用户',
    color: '#10B981',
    evaluate: (user) => {
      const daysSinceRegister = Math.floor(
        (Date.now() - new Date(user.registerDate).getTime()) / (24 * 60 * 60 * 1000)
      );
      return daysSinceRegister <= 7;
    },
  },
  {
    type: 'churn_risk',
    name: '流失风险用户',
    description: '有流失倾向的用户',
    color: '#EF4444',
    evaluate: (user) => 
      user.behaviorFeatures.churnRisk > 60 && user.behaviorFeatures.activityScore < 40,
  },
  {
    type: 'potential',
    name: '潜力用户',
    description: '有转化潜力的用户',
    color: '#EC4899',
    evaluate: (user) => 
      user.behaviorFeatures.purchasePropensity > 40 && user.totalPurchases < 3,
  },
];

export class SegmentEngine {
  autoSegment(users: UserProfile[]): Map<SegmentType, UserProfile[]> {
    const segments = new Map<SegmentType, UserProfile[]>();
    
    for (const rule of segmentRules) {
      segments.set(rule.type, []);
    }
    
    for (const user of users) {
      for (const rule of segmentRules) {
        if (rule.evaluate(user)) {
          const segmentUsers = segments.get(rule.type) || [];
          segmentUsers.push(user);
          segments.set(rule.type, segmentUsers);
          break;
        }
      }
    }
    
    return segments;
  }

  getSegmentInfo(type: SegmentType): Omit<UserSegment, 'userCount' | 'criteria' | 'createdAt' | 'updatedAt'> {
    const rule = segmentRules.find(r => r.type === type);
    return {
      segmentId: type,
      segmentName: rule?.name || type,
      description: rule?.description || '',
      color: rule?.color || '#6B7280',
    };
  }

  applyCustomRules(users: UserProfile[], criteria: SegmentCriteria[]): UserProfile[] {
    return users.filter(user => {
      return criteria.every(criterion => {
        const value = this.getNestedValue(user, criterion.dimension);
        
        switch (criterion.operator) {
          case 'eq':
            return value === criterion.value;
          case 'gt':
            return Number(value) > Number(criterion.value);
          case 'lt':
            return Number(value) < Number(criterion.value);
          case 'between':
            const [min, max] = criterion.value as [number, number];
            return Number(value) >= min && Number(value) <= max;
          case 'in':
            return (criterion.value as unknown[]).includes(value);
          default:
            return false;
        }
      });
    });
  }

  private getNestedValue(obj: unknown, path: string): unknown {
    return path.split('.').reduce((current, key) => {
      if (current && typeof current === 'object' && key in current) {
        return (current as Record<string, unknown>)[key];
      }
      return undefined;
    }, obj);
  }

  getSegmentStats(users: UserProfile[]): Record<SegmentType, number> {
    const segments = this.autoSegment(users);
    const stats: Record<string, number> = {};
    
    segments.forEach((users, type) => {
      stats[type] = users.length;
    });
    
    return stats as Record<SegmentType, number>;
  }

  getAllSegmentRules(): SegmentRule[] {
    return segmentRules;
  }
}

export const segmentEngine = new SegmentEngine();
