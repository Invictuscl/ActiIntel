export type EventType = 
  | 'page_view' 
  | 'click' 
  | 'purchase' 
  | 'add_to_cart' 
  | 'search' 
  | 'login' 
  | 'share' 
  | 'favorite'
  | 'logout'
  | 'comment';

export type ChannelType = 'push' | 'sms' | 'email' | 'in_app' | 'wechat';

export type SegmentType = 
  | 'high_value' 
  | 'active' 
  | 'dormant' 
  | 'new_user' 
  | 'churn_risk' 
  | 'potential';

export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'completed' | 'paused';

export type ABTestStatus = 'draft' | 'running' | 'completed';

export interface DeviceInfo {
  platform: 'ios' | 'android' | 'web';
  os: string;
  browser?: string;
  screenResolution: string;
}

export interface UserEvent {
  eventId: string;
  userId: string;
  eventType: EventType;
  timestamp: Date;
  properties: Record<string, unknown>;
  deviceInfo: DeviceInfo;
  sessionId: string;
}

export interface BehaviorFeatures {
  activityScore: number;
  purchasePropensity: number;
  churnRisk: number;
  engagementLevel: number;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  registerDate: Date;
  lastActive: Date;
  totalPurchases: number;
  totalSpent: number;
  segment: SegmentType;
  tags: string[];
  preferences: Record<string, unknown>;
  behaviorFeatures: BehaviorFeatures;
}

export interface SegmentCriteria {
  dimension: string;
  operator: 'eq' | 'gt' | 'lt' | 'between' | 'in';
  value: unknown;
}

export interface UserSegment {
  segmentId: string;
  segmentName: string;
  description: string;
  userCount: number;
  criteria: SegmentCriteria[];
  createdAt: Date;
  updatedAt: Date;
  color?: string;
}

export interface ContentTemplate {
  title: string;
  body: string;
  imageUrl?: string;
  actionUrl?: string;
}

export interface CampaignMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  converted: number;
}

export interface Campaign {
  campaignId: string;
  name: string;
  description: string;
  targetSegment: string;
  channel: ChannelType;
  contentTemplate: ContentTemplate;
  status: CampaignStatus;
  scheduledTime?: Date;
  startTime?: Date;
  endTime?: Date;
  budget: number;
  metrics: CampaignMetrics;
  createdAt: Date;
}

export interface ABTestGroup {
  name: string;
  userCount: number;
  config: Record<string, unknown>;
}

export interface ABTestMetrics {
  control: Record<string, number>;
  treatment: Record<string, number>;
  significance: number;
  winner: 'control' | 'treatment' | 'none';
}

export interface ABTest {
  testId: string;
  name: string;
  description: string;
  controlGroup: ABTestGroup;
  treatmentGroup: ABTestGroup;
  sampleSize: number;
  startTime: Date;
  endTime?: Date;
  status: ABTestStatus;
  metrics: ABTestMetrics;
}

export interface PushMessage {
  messageId: string;
  userId: string;
  channel: ChannelType;
  title: string;
  content: string;
  scheduledTime?: Date;
  sentTime?: Date;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  campaignId?: string;
  abTestGroup?: string;
  metadata: Record<string, unknown>;
}

export interface ChannelConfig {
  channelType: ChannelType;
  enabled: boolean;
  dailyLimit: number;
  cooldownMinutes: number;
  provider: string;
  config: Record<string, unknown>;
}

export interface MessageTemplate {
  templateId: string;
  name: string;
  channel: ChannelType;
  subject?: string;
  content: string;
  variables: string[];
  createdAt: Date;
}

export interface DashboardMetrics {
  dau: number;
  mau: number;
  dauChange: number;
  mauChange: number;
  conversionRate: number;
  conversionChange: number;
  retentionRate: number;
  retentionChange: number;
  totalRevenue: number;
  revenueChange: number;
  activeUsers: number;
  eventsToday: number;
}

export interface TrendData {
  date: string;
  value: number;
}

export interface FunnelStep {
  name: string;
  count: number;
  conversionRate: number;
}

export interface UserJourney {
  userId: string;
  events: UserEvent[];
  duration: number;
  path: string[];
}

export interface AgentMetrics {
  totalEventsProcessed: number;
  totalUsersAnalyzed: number;
  totalCampaignsCreated: number;
  totalMessagesSent: number;
  averageConversionRate: number;
  averageResponseTimeMs: number;
  activeUsersIncrease: number;
  costSavings: number;
}
