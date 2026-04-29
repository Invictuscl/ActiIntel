import { create } from 'zustand';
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
} from '@/types';
import {
  generateUsers,
  generateEvents,
  generateSegments,
  generateCampaigns,
  generateABTests,
  generateChannelConfigs,
  generateMessageTemplates,
  generateDashboardMetrics,
  generateTrendData,
} from '@/services';

interface AppState {
  users: UserProfile[];
  events: UserEvent[];
  segments: UserSegment[];
  campaigns: Campaign[];
  abTests: ABTest[];
  channelConfigs: ChannelConfig[];
  messageTemplates: MessageTemplate[];
  dashboardMetrics: DashboardMetrics;
  trendData: TrendData[];
  
  currentUser: UserProfile | null;
  activeSegment: UserSegment | null;
  activeCampaign: Campaign | null;
  activeTest: ABTest | null;
  
  sidebarCollapsed: boolean;
  theme: 'dark' | 'light';
  isLoading: boolean;
  
  loadMockData: () => Promise<void>;
  setCurrentUser: (user: UserProfile | null) => void;
  setActiveSegment: (segment: UserSegment | null) => void;
  setActiveCampaign: (campaign: Campaign | null) => void;
  setActiveTest: (test: ABTest | null) => void;
  toggleSidebar: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  
  createCampaign: (campaign: Campaign) => void;
  updateCampaign: (campaign: Campaign) => void;
  deleteCampaign: (campaignId: string) => void;
  
  createABTest: (test: ABTest) => void;
  updateABTest: (test: ABTest) => void;
  
  createSegment: (segment: UserSegment) => void;
  updateSegment: (segment: UserSegment) => void;
  
  updateChannelConfig: (channelType: ChannelConfig['channelType'], config: Partial<ChannelConfig>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  users: [],
  events: [],
  segments: [],
  campaigns: [],
  abTests: [],
  channelConfigs: [],
  messageTemplates: [],
  dashboardMetrics: {
    dau: 0,
    mau: 0,
    dauChange: 0,
    mauChange: 0,
    conversionRate: 0,
    conversionChange: 0,
    retentionRate: 0,
    retentionChange: 0,
    totalRevenue: 0,
    revenueChange: 0,
    activeUsers: 0,
    eventsToday: 0,
  },
  trendData: [],
  
  currentUser: null,
  activeSegment: null,
  activeCampaign: null,
  activeTest: null,
  
  sidebarCollapsed: false,
  theme: 'dark',
  isLoading: true,
  
  loadMockData: async () => {
    set({ isLoading: true });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = generateUsers(1000);
    const events = generateEvents(users, 20);
    const segments = generateSegments(users);
    const campaigns = generateCampaigns(12);
    const abTests = generateABTests(6);
    const channelConfigs = generateChannelConfigs();
    const messageTemplates = generateMessageTemplates();
    const dashboardMetrics = generateDashboardMetrics();
    const trendData = generateTrendData(30);
    
    set({
      users,
      events,
      segments,
      campaigns,
      abTests,
      channelConfigs,
      messageTemplates,
      dashboardMetrics,
      trendData,
      isLoading: false,
    });
  },
  
  setCurrentUser: (user) => set({ currentUser: user }),
  setActiveSegment: (segment) => set({ activeSegment: segment }),
  setActiveCampaign: (campaign) => set({ activeCampaign: campaign }),
  setActiveTest: (test) => set({ activeTest: test }),
  
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setTheme: (theme) => set({ theme }),
  
  createCampaign: (campaign) => set((state) => ({
    campaigns: [...state.campaigns, campaign],
  })),
  
  updateCampaign: (campaign) => set((state) => ({
    campaigns: state.campaigns.map(c => 
      c.campaignId === campaign.campaignId ? campaign : c
    ),
  })),
  
  deleteCampaign: (campaignId) => set((state) => ({
    campaigns: state.campaigns.filter(c => c.campaignId !== campaignId),
  })),
  
  createABTest: (test) => set((state) => ({
    abTests: [...state.abTests, test],
  })),
  
  updateABTest: (test) => set((state) => ({
    abTests: state.abTests.map(t => 
      t.testId === test.testId ? test : t
    ),
  })),
  
  createSegment: (segment) => set((state) => ({
    segments: [...state.segments, segment],
  })),
  
  updateSegment: (segment) => set((state) => ({
    segments: state.segments.map(s => 
      s.segmentId === segment.segmentId ? segment : s
    ),
  })),
  
  updateChannelConfig: (channelType, config) => set((state) => ({
    channelConfigs: state.channelConfigs.map(c => 
      c.channelType === channelType ? { ...c, ...config } : c
    ),
  })),
}));

export const useUsers = () => useAppStore(state => state.users);
export const useEvents = () => useAppStore(state => state.events);
export const useSegments = () => useAppStore(state => state.segments);
export const useCampaigns = () => useAppStore(state => state.campaigns);
export const useABTests = () => useAppStore(state => state.abTests);
export const useDashboardMetrics = () => useAppStore(state => state.dashboardMetrics);
export const useTheme = () => useAppStore(state => state.theme);
export const useSidebarCollapsed = () => useAppStore(state => state.sidebarCollapsed);
