import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell,
} from 'recharts';
import {
  Search,
  Filter,
  User,
  Eye,
  ArrowRight,
  MousePointer,
  ShoppingCart,
  Heart,
  Share2,
  LogIn,
} from 'lucide-react';
import { Layout, Card, PageHeader, Input, Button, Badge, LoadingSpinner, Table } from '@/components';
import { useAppStore } from '@/store';
import { behaviorEngine } from '@/engines';
import { UserProfile, EventType } from '@/types';

const eventIcons: Record<EventType, React.ReactNode> = {
  page_view: <Eye className="w-4 h-4" />,
  click: <MousePointer className="w-4 h-4" />,
  purchase: <ShoppingCart className="w-4 h-4" />,
  add_to_cart: <ShoppingCart className="w-4 h-4" />,
  search: <Search className="w-4 h-4" />,
  login: <LogIn className="w-4 h-4" />,
  logout: <LogIn className="w-4 h-4" />,
  share: <Share2 className="w-4 h-4" />,
  favorite: <Heart className="w-4 h-4" />,
  comment: <MousePointer className="w-4 h-4" />,
};

const eventColors: Record<EventType, string> = {
  page_view: '#06B6D4',
  click: '#8B5CF6',
  purchase: '#10B981',
  add_to_cart: '#F59E0B',
  search: '#EC4899',
  login: '#3B82F6',
  logout: '#6B7280',
  share: '#14B8A6',
  favorite: '#EF4444',
  comment: '#F97316',
};

export function Analytics() {
  const { users, events, isLoading, loadMockData } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  const eventDistribution = useMemo(() => {
    const distribution = behaviorEngine.getEventDistribution(events);
    return Object.entries(distribution).map(([type, count]) => ({
      type,
      count,
      fill: eventColors[type as EventType] || '#6B7280',
    }));
  }, [events]);
  
  const funnelData = useMemo(() => {
    const steps = ['page_view', 'search', 'add_to_cart', 'purchase'];
    return behaviorEngine.calculateFunnel(events, steps).map((step, index, arr) => ({
      ...step,
      fill: index === 0 ? '#06B6D4' : index === arr.length - 1 ? '#10B981' : '#8B5CF6',
      name: step.name === 'page_view' ? '浏览页面' :
            step.name === 'search' ? '搜索商品' :
            step.name === 'add_to_cart' ? '加入购物车' :
            step.name === 'purchase' ? '完成购买' : step.name,
    }));
  }, [events]);
  
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users.slice(0, 20);
    return users.filter(
      u => u.name.includes(searchQuery) || 
           u.email.includes(searchQuery) ||
           u.userId.includes(searchQuery)
    ).slice(0, 20);
  }, [users, searchQuery]);
  
  const userJourney = useMemo(() => {
    if (!selectedUser) return null;
    const userEvents = events.filter(e => e.userId === selectedUser.userId);
    return behaviorEngine.analyzeUserJourney(userEvents);
  }, [selectedUser, events]);
  
  if (isLoading) {
    return (
      <Layout>
        <div className="p-8">
          <LoadingSpinner text="加载数据中..." />
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="用户分析"
          subtitle="分析用户行为轨迹和转化漏斗"
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card title="事件分布" subtitle="按事件类型统计">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eventDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#64748B" tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="type"
                    stroke="#64748B"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {eventDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          
          <Card title="转化漏斗" subtitle="用户转化路径分析">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <FunnelChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Funnel
                    dataKey="count"
                    data={funnelData}
                    isAnimationActive
                  >
                    <LabelList
                      position="right"
                      fill="#F8FAFC"
                      stroke="none"
                      dataKey="name"
                    />
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {funnelData.map((step, index) => (
                <div key={index} className="text-center">
                  <p className="text-sm text-slate-400">{step.name}</p>
                  <p className="text-lg font-semibold text-white">{step.count.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">转化率 {step.conversionRate}%</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
        
        <Card title="用户列表" subtitle="点击查看用户行为轨迹" className="mb-8">
          <div className="mb-4 flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索用户姓名、邮箱或ID..."
                className="pl-10"
              />
            </div>
            <Button variant="secondary" icon={<Filter className="w-4 h-4" />}>
              筛选
            </Button>
          </div>
          
          <Table
            headers={['用户', '邮箱', '分群', '活跃度', '消费金额', '操作']}
            rows={filteredUsers.map(user => [
              <div key="user" className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full bg-slate-700"
                />
                <div>
                  <p className="font-medium text-white">{user.name}</p>
                  <p className="text-xs text-slate-400">{user.userId}</p>
                </div>
              </div>,
              <span key="email" className="text-slate-300">{user.email}</span>,
              <Badge key="segment" variant="info">{user.segment}</Badge>,
              <div key="activity" className="flex items-center gap-2">
                <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                    style={{ width: `${user.behaviorFeatures.activityScore}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400">{user.behaviorFeatures.activityScore}</span>
              </div>,
              <span key="spent" className="text-slate-300">¥{user.totalSpent.toLocaleString()}</span>,
              <Button
                key="action"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedUser(user)}
                icon={<Eye className="w-4 h-4" />}
              >
                查看轨迹
              </Button>,
            ])}
          />
        </Card>
        
        {selectedUser && userJourney && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              onClick={e => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedUser.avatar}
                    alt={selectedUser.name}
                    className="w-12 h-12 rounded-full bg-slate-700"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-white">{selectedUser.name}</h3>
                    <p className="text-sm text-slate-400">用户行为轨迹</p>
                  </div>
                </div>
                <Button variant="ghost" onClick={() => setSelectedUser(null)}>
                  关闭
                </Button>
              </div>
              
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-slate-800">
                  <p className="text-xs text-slate-400">活跃度</p>
                  <p className="text-xl font-bold text-cyan-400">{selectedUser.behaviorFeatures.activityScore}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800">
                  <p className="text-xs text-slate-400">购买倾向</p>
                  <p className="text-xl font-bold text-purple-400">{selectedUser.behaviorFeatures.purchasePropensity}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800">
                  <p className="text-xs text-slate-400">流失风险</p>
                  <p className="text-xl font-bold text-red-400">{selectedUser.behaviorFeatures.churnRisk}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800">
                  <p className="text-xs text-slate-400">参与度</p>
                  <p className="text-xl font-bold text-emerald-400">{selectedUser.behaviorFeatures.engagementLevel}</p>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-700" />
                <div className="space-y-4">
                  {userJourney.events.slice(0, 20).map((event, index) => (
                    <motion.div
                      key={event.eventId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pl-10"
                    >
                      <div
                        className="absolute left-2.5 top-3 w-3 h-3 rounded-full"
                        style={{ backgroundColor: eventColors[event.eventType] }}
                      />
                      <div className="p-4 rounded-xl bg-slate-800 border border-slate-700">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${eventColors[event.eventType]}20` }}
                            >
                              {eventIcons[event.eventType]}
                            </div>
                            <span className="font-medium text-white">{event.eventType}</span>
                          </div>
                          <span className="text-xs text-slate-400">
                            {new Date(event.timestamp).toLocaleString('zh-CN')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-400">
                          <span>平台: {event.deviceInfo.platform}</span>
                          <span>会话: {event.sessionId}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
