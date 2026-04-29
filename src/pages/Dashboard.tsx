import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Users,
  TrendingUp,
  Target,
  DollarSign,
  Activity,
  Zap,
  MousePointer,
  ShoppingCart,
} from 'lucide-react';
import { Layout, MetricCard, Card, PageHeader, LoadingSpinner } from '@/components';
import { useAppStore } from '@/store';
import { generateHourlyActiveUsers, generateRealtimeEvents } from '@/services';

const COLORS = ['#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

export function Dashboard() {
  const { dashboardMetrics, trendData, segments, isLoading, loadMockData } = useAppStore();
  const [hourlyUsers] = useState(generateHourlyActiveUsers());
  const [realtimeEvents, setRealtimeEvents] = useState(generateRealtimeEvents(10));
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setRealtimeEvents(generateRealtimeEvents(10));
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  
  if (isLoading) {
    return (
      <Layout>
        <div className="p-8">
          <LoadingSpinner text="加载数据中..." />
        </div>
      </Layout>
    );
  }
  
  const hourlyData = hourlyUsers.map((count, hour) => ({
    hour: `${hour}:00`,
    users: count,
  }));
  
  const segmentPieData = segments.map((segment) => ({
    name: segment.segmentName,
    value: segment.userCount,
  }));
  
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toString();
  };
  
  return (
    <Layout>
      <div className="p-8">
        <PageHeader
          title="数据概览"
          subtitle="实时监控用户行为和运营效果"
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="日活跃用户 (DAU)"
            value={formatNumber(dashboardMetrics.dau)}
            change={dashboardMetrics.dauChange}
            changeLabel="较昨日"
            icon={<Users className="w-6 h-6 text-white" />}
            gradient="from-cyan-500 to-blue-500"
            delay={0}
          />
          <MetricCard
            title="月活跃用户 (MAU)"
            value={formatNumber(dashboardMetrics.mau)}
            change={dashboardMetrics.mauChange}
            changeLabel="较上月"
            icon={<Activity className="w-6 h-6 text-white" />}
            gradient="from-purple-500 to-pink-500"
            delay={0.1}
          />
          <MetricCard
            title="转化率"
            value={`${dashboardMetrics.conversionRate}%`}
            change={dashboardMetrics.conversionChange}
            changeLabel="较上周"
            icon={<Target className="w-6 h-6 text-white" />}
            gradient="from-emerald-500 to-teal-500"
            delay={0.2}
          />
          <MetricCard
            title="总收入"
            value={`¥${formatNumber(dashboardMetrics.totalRevenue)}`}
            change={dashboardMetrics.revenueChange}
            changeLabel="较上月"
            icon={<DollarSign className="w-6 h-6 text-white" />}
            gradient="from-amber-500 to-orange-500"
            delay={0.3}
          />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card
            title="用户增长趋势"
            subtitle="最近30天活跃用户"
            className="lg:col-span-2"
            delay={0.4}
          >
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    tickFormatter={(value) => value.slice(5)}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    tickFormatter={formatNumber}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#F8FAFC' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorUsers)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
          
          <Card title="用户分群分布" delay={0.5}>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segmentPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {segmentPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                {segments.slice(0, 6).map((segment, index) => (
                  <div key={segment.segmentId} className="flex items-center gap-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span className="text-xs text-slate-400">{segment.segmentName}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card title="今日活跃用户分布" subtitle="按小时统计" delay={0.6}>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="hour"
                    stroke="#64748B"
                    tick={{ fill: '#64748B', fontSize: 10 }}
                    interval={2}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    tickFormatter={formatNumber}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="users" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          
          <Card title="实时事件流" subtitle="最近10条用户行为" delay={0.7}>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {realtimeEvents.map((event, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                      {event.event === '购买' ? (
                        <ShoppingCart className="w-4 h-4 text-emerald-400" />
                      ) : event.event === '点击' ? (
                        <MousePointer className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Zap className="w-4 h-4 text-purple-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{event.user}</p>
                      <p className="text-xs text-slate-400">{event.event}</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">{event.time}</span>
                </motion.div>
              ))}
            </div>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">活跃度提升</h3>
                <p className="text-xs text-slate-400">Agent优化效果</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-cyan-400">+28%</p>
            <p className="text-sm text-slate-400 mt-1">DAU从50万增至64万</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">转化率提升</h3>
                <p className="text-xs text-slate-400">个性化推送效果</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400">+45%</p>
            <p className="text-sm text-slate-400 mt-1">从3.2%提升至4.6%</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">人力节省</h3>
                <p className="text-xs text-slate-400">运营成本优化</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400">30%</p>
            <p className="text-sm text-slate-400 mt-1">减少2个专职运营岗位</p>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
