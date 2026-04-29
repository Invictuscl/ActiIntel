import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import {
  Plus,
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Activity,
} from 'lucide-react';
import { Layout, Card, PageHeader, Button, Badge, LoadingSpinner, Modal, Input, Select } from '@/components';
import { useAppStore } from '@/store';
import { segmentEngine } from '@/engines';
import { UserSegment, SegmentType } from '@/types';

const COLORS = ['#8B5CF6', '#06B6D4', '#F59E0B', '#10B981', '#EF4444', '#EC4899'];

export function Segments() {
  const { users, segments, isLoading, loadMockData, createSegment } = useAppStore();
  const [selectedSegment, setSelectedSegment] = useState<UserSegment | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSegmentName, setNewSegmentName] = useState('');
  const [newSegmentDesc, setNewSegmentDesc] = useState('');
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  const segmentStats = segmentEngine.getSegmentStats(users);
  
  const segmentPieData = segments.map((segment) => ({
    name: segment.segmentName,
    value: segment.userCount,
  }));
  
  const getSegmentUsers = (segmentId: SegmentType) => {
    return users.filter(u => u.segment === segmentId);
  };
  
  const getSegmentProfile = (segmentId: SegmentType) => {
    const segmentUsers = getSegmentUsers(segmentId);
    if (segmentUsers.length === 0) return null;
    
    const avgActivity = segmentUsers.reduce((sum, u) => sum + u.behaviorFeatures.activityScore, 0) / segmentUsers.length;
    const avgPurchase = segmentUsers.reduce((sum, u) => sum + u.behaviorFeatures.purchasePropensity, 0) / segmentUsers.length;
    const avgChurn = segmentUsers.reduce((sum, u) => sum + u.behaviorFeatures.churnRisk, 0) / segmentUsers.length;
    const avgEngagement = segmentUsers.reduce((sum, u) => sum + u.behaviorFeatures.engagementLevel, 0) / segmentUsers.length;
    const avgSpent = segmentUsers.reduce((sum, u) => sum + u.totalSpent, 0) / segmentUsers.length;
    const avgPurchases = segmentUsers.reduce((sum, u) => sum + u.totalPurchases, 0) / segmentUsers.length;
    
    return {
      avgActivity: Math.round(avgActivity),
      avgPurchase: Math.round(avgPurchase),
      avgChurn: Math.round(avgChurn),
      avgEngagement: Math.round(avgEngagement),
      avgSpent: Math.round(avgSpent),
      avgPurchases: Math.round(avgPurchases * 10) / 10,
    };
  };
  
  const radarData = selectedSegment ? (() => {
    const profile = getSegmentProfile(selectedSegment.segmentId as SegmentType);
    if (!profile) return [];
    return [
      { subject: '活跃度', A: profile.avgActivity, fullMark: 100 },
      { subject: '购买倾向', A: profile.avgPurchase, fullMark: 100 },
      { subject: '参与度', A: profile.avgEngagement, fullMark: 100 },
      { subject: '留存度', A: 100 - profile.avgChurn, fullMark: 100 },
    ];
  })() : [];
  
  const handleCreateSegment = () => {
    if (!newSegmentName) return;
    
    const newSegment: UserSegment = {
      segmentId: `custom_${Date.now()}`,
      segmentName: newSegmentName,
      description: newSegmentDesc,
      userCount: 0,
      criteria: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
    
    createSegment(newSegment);
    setShowCreateModal(false);
    setNewSegmentName('');
    setNewSegmentDesc('');
  };
  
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
          title="用户分群"
          subtitle="智能用户分群与画像分析"
          action={
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreateModal(true)}>
              创建分群
            </Button>
          }
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {segments.map((segment, index) => {
            const profile = getSegmentProfile(segment.segmentId as SegmentType);
            return (
              <motion.div
                key={segment.segmentId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedSegment(segment)}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${segment.color || COLORS[index]}20` }}
                    >
                      <Target className="w-5 h-5" style={{ color: segment.color || COLORS[index] }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{segment.segmentName}</h3>
                      <p className="text-xs text-slate-400">{segment.description}</p>
                    </div>
                  </div>
                  <Badge variant="default">{segment.userCount.toLocaleString()}</Badge>
                </div>
                
                {profile && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="flex items-center gap-2 mb-1">
                        <Activity className="w-3 h-3 text-cyan-400" />
                        <span className="text-xs text-slate-400">活跃度</span>
                      </div>
                      <p className="text-lg font-semibold text-white">{profile.avgActivity}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/50">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-3 h-3 text-emerald-400" />
                        <span className="text-xs text-slate-400">平均消费</span>
                      </div>
                      <p className="text-lg font-semibold text-white">¥{profile.avgSpent}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="分群分布" subtitle="用户在各分群的占比">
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
            </div>
            <div className="flex flex-wrap gap-3 justify-center mt-4">
              {segments.map((segment, index) => (
                <div key={segment.segmentId} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-slate-400">{segment.segmentName}</span>
                </div>
              ))}
            </div>
          </Card>
          
          <Card title="分群对比" subtitle="各分群关键指标对比">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={[
                  { subject: '活跃度', ...Object.fromEntries(segments.slice(0, 4).map((s, i) => [s.segmentName, getSegmentProfile(s.segmentId as SegmentType)?.avgActivity || 0])) },
                  { subject: '购买倾向', ...Object.fromEntries(segments.slice(0, 4).map((s, i) => [s.segmentName, getSegmentProfile(s.segmentId as SegmentType)?.avgPurchase || 0])) },
                  { subject: '参与度', ...Object.fromEntries(segments.slice(0, 4).map((s, i) => [s.segmentName, getSegmentProfile(s.segmentId as SegmentType)?.avgEngagement || 0])) },
                  { subject: '留存度', ...Object.fromEntries(segments.slice(0, 4).map((s, i) => [s.segmentName, 100 - (getSegmentProfile(s.segmentId as SegmentType)?.avgChurn || 0)])) },
                ]}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <PolarRadiusAxis tick={{ fill: '#64748B', fontSize: 10 }} />
                {segments.slice(0, 4).map((segment, index) => (
                  <Radar
                    key={segment.segmentId}
                    name={segment.segmentName}
                    dataKey={segment.segmentName}
                    stroke={COLORS[index]}
                    fill={COLORS[index]}
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                ))}
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                />
              </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
      
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="创建新分群"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>取消</Button>
            <Button onClick={handleCreateSegment}>创建</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">分群名称</label>
            <Input
              value={newSegmentName}
              onChange={setNewSegmentName}
              placeholder="输入分群名称"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">分群描述</label>
            <Input
              value={newSegmentDesc}
              onChange={setNewSegmentDesc}
              placeholder="输入分群描述"
            />
          </div>
        </div>
      </Modal>
      
      {selectedSegment && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedSegment(null)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl w-full"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${selectedSegment.color}20` }}
                >
                  <Users className="w-5 h-5" style={{ color: selectedSegment.color }} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{selectedSegment.segmentName}</h3>
                  <p className="text-sm text-slate-400">{selectedSegment.description}</p>
                </div>
              </div>
              <Button variant="ghost" onClick={() => setSelectedSegment(null)}>
                关闭
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                    <PolarRadiusAxis tick={{ fill: '#64748B', fontSize: 10 }} />
                    <Radar
                      name={selectedSegment.segmentName}
                      dataKey="A"
                      stroke={selectedSegment.color}
                      fill={selectedSegment.color}
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-4">
                {(() => {
                  const profile = getSegmentProfile(selectedSegment.segmentId as SegmentType);
                  if (!profile) return null;
                  return (
                    <>
                      <div className="p-4 rounded-xl bg-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">用户数量</span>
                          <span className="text-xl font-bold text-white">{selectedSegment.userCount.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">平均消费</span>
                          <span className="text-xl font-bold text-white">¥{profile.avgSpent}</span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">平均购买次数</span>
                          <span className="text-xl font-bold text-white">{profile.avgPurchases}</span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">流失风险</span>
                          <span className="text-xl font-bold text-red-400">{profile.avgChurn}%</span>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}
