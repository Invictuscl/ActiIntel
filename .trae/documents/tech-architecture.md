# 用户行为智能运营 Agent - 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层 Frontend Layer"
        UI[React UI Components]
        State[Zustand State Management]
        Charts[Recharts Visualization]
        Router[React Router]
    end
    
    subgraph "数据层 Data Layer"
        Mock[Mock Data Service]
        LocalStorage[Local Storage]
        IndexedDB[IndexedDB Cache]
    end
    
    subgraph "Agent核心 Agent Core"
        BehaviorEngine[行为分析引擎]
        SegmentEngine[分群引擎]
        StrategyEngine[策略生成引擎]
        ABTestEngine[A/B测试引擎]
        PushEngine[推送调度引擎]
    end
    
    UI --> State
    State --> Router
    UI --> Charts
    State --> BehaviorEngine
    State --> SegmentEngine
    State --> StrategyEngine
    State --> ABTestEngine
    State --> PushEngine
    BehaviorEngine --> Mock
    SegmentEngine --> Mock
    StrategyEngine --> Mock
    ABTestEngine --> Mock
    PushEngine --> Mock
    Mock --> LocalStorage
    Mock --> IndexedDB
```

## 2. 技术选型

### 2.1 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.x | UI框架 |
| TypeScript | 5.x | 类型安全 |
| Vite | 5.x | 构建工具 |
| Tailwind CSS | 3.x | 样式框架 |
| Zustand | 4.x | 状态管理 |
| React Router | 6.x | 路由管理 |
| Recharts | 2.x | 图表可视化 |
| Framer Motion | 11.x | 动画库 |
| Lucide React | 0.x | 图标库 |
| date-fns | 3.x | 日期处理 |

### 2.2 初始化工具

- **Vite + React + TypeScript Template**

### 2.3 后端服务

- **无后端**：使用 Mock 数据模拟所有后端接口，数据存储在 LocalStorage 和 IndexedDB

## 3. 路由定义

| 路由路径 | 页面名称 | 功能描述 |
|----------|----------|----------|
| `/` | 数据概览 | 重定向到仪表盘 |
| `/dashboard` | 数据概览 | 核心指标展示、实时监控 |
| `/analytics` | 用户分析 | 行为轨迹、事件分析、漏斗分析 |
| `/segments` | 用户分群 | 分群列表、分群画像、分群对比 |
| `/campaigns` | 运营活动 | 活动管理、活动创建、效果追踪 |
| `/ab-tests` | A/B测试 | 测试列表、测试详情、统计分析 |
| `/channels` | 渠道管理 | 渠道配置、消息模板、发送记录 |

## 4. 数据模型定义

### 4.1 用户事件模型

```typescript
interface UserEvent {
  eventId: string;
  userId: string;
  eventType: 'page_view' | 'click' | 'purchase' | 'add_to_cart' | 'search' | 'login' | 'share' | 'favorite';
  timestamp: Date;
  properties: Record<string, any>;
  deviceInfo: {
    platform: 'ios' | 'android' | 'web';
    os: string;
    browser?: string;
    screenResolution: string;
  };
  sessionId: string;
}
```

### 4.2 用户画像模型

```typescript
interface UserProfile {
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
  preferences: Record<string, any>;
  behaviorFeatures: {
    activityScore: number;
    purchasePropensity: number;
    churnRisk: number;
    engagementLevel: number;
  };
}
```

### 4.3 用户分群模型

```typescript
interface UserSegment {
  segmentId: string;
  segmentName: string;
  description: string;
  userCount: number;
  criteria: {
    dimension: string;
    operator: 'eq' | 'gt' | 'lt' | 'between' | 'in';
    value: any;
  }[];
  createdAt: Date;
  updatedAt: Date;
}
```

### 4.4 运营活动模型

```typescript
interface Campaign {
  campaignId: string;
  name: string;
  description: string;
  targetSegment: string;
  channel: 'push' | 'sms' | 'email' | 'in_app';
  contentTemplate: {
    title: string;
    body: string;
    imageUrl?: string;
    actionUrl?: string;
  };
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'paused';
  scheduledTime?: Date;
  startTime?: Date;
  endTime?: Date;
  metrics: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    converted: number;
  };
  createdAt: Date;
}
```

### 4.5 A/B测试模型

```typescript
interface ABTest {
  testId: string;
  name: string;
  description: string;
  controlGroup: {
    name: string;
    userCount: number;
    config: Record<string, any>;
  };
  treatmentGroup: {
    name: string;
    userCount: number;
    config: Record<string, any>;
  };
  sampleSize: number;
  startTime: Date;
  endTime?: Date;
  status: 'draft' | 'running' | 'completed';
  metrics: {
    control: { [key: string]: number };
    treatment: { [key: string]: number };
    significance: number;
    winner: 'control' | 'treatment' | 'none';
  };
}
```

## 5. Agent核心引擎设计

### 5.1 行为分析引擎

```typescript
class BehaviorAnalysisEngine {
  analyzeUserJourney(events: UserEvent[]): UserJourney;
  calculateFunnel(steps: FunnelStep[]): FunnelResult;
  detectAnomalies(metrics: Metric[]): Anomaly[];
  predictChurnRisk(user: UserProfile): number;
}
```

### 5.2 分群引擎

```typescript
class SegmentEngine {
  autoSegment(users: UserProfile[]): UserSegment[];
  applyCustomRules(users: UserProfile[], rules: SegmentRule[]): UserSegment[];
  getSegmentProfile(segment: UserSegment): SegmentProfile;
  compareSegments(segments: UserSegment[]): SegmentComparison;
}
```

### 5.3 策略生成引擎

```typescript
class StrategyEngine {
  generateStrategies(segment: UserSegment): Strategy[];
  optimizeChannel(user: UserProfile): ChannelRecommendation;
  personalizeContent(user: UserProfile, template: string): string;
  schedulePush(users: UserProfile[], constraints: PushConstraints): Schedule;
}
```

### 5.4 A/B测试引擎

```typescript
class ABTestEngine {
  createTest(config: ABTestConfig): ABTest;
  assignUserToGroup(userId: string, test: ABTest): 'control' | 'treatment';
  calculateSignificance(test: ABTest): SignificanceResult;
  determineWinner(test: ABTest): 'control' | 'treatment' | 'none';
}
```

### 5.5 推送调度引擎

```typescript
class PushEngine {
  schedulePush(message: PushMessage): ScheduleResult;
  selectOptimalChannel(user: UserProfile): ChannelType;
  checkRateLimit(userId: string, channel: ChannelType): boolean;
  trackDelivery(messageId: string): DeliveryStatus;
}
```

## 6. 状态管理设计

```typescript
interface AppState {
  // 用户数据
  users: UserProfile[];
  currentUser: UserProfile | null;
  
  // 分群数据
  segments: UserSegment[];
  activeSegment: UserSegment | null;
  
  // 活动数据
  campaigns: Campaign[];
  activeCampaign: Campaign | null;
  
  // A/B测试
  abTests: ABTest[];
  activeTest: ABTest | null;
  
  // UI状态
  sidebarCollapsed: boolean;
  theme: 'dark' | 'light';
  
  // Actions
  loadMockData: () => Promise<void>;
  createCampaign: (campaign: Campaign) => void;
  updateSegment: (segment: UserSegment) => void;
}
```

## 7. 项目目录结构

```
user-behavior-agent/
├── src/
│   ├── components/
│   │   ├── common/          # 通用组件
│   │   ├── dashboard/       # 仪表盘组件
│   │   ├── analytics/       # 分析组件
│   │   ├── segments/        # 分群组件
│   │   ├── campaigns/       # 活动组件
│   │   └── abtests/         # A/B测试组件
│   ├── engines/             # Agent核心引擎
│   │   ├── behaviorEngine.ts
│   │   ├── segmentEngine.ts
│   │   ├── strategyEngine.ts
│   │   ├── abTestEngine.ts
│   │   └── pushEngine.ts
│   ├── hooks/               # 自定义Hooks
│   ├── store/               # Zustand状态管理
│   ├── services/            # Mock数据服务
│   ├── types/               # TypeScript类型定义
│   ├── utils/               # 工具函数
│   ├── pages/               # 页面组件
│   ├── App.tsx
│   └── main.tsx
├── public/
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```
