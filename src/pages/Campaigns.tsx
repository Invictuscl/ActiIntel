import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Plus,
  Play,
  Pause,
  Trash2,
  Send,
  Users,
  Target,
  TrendingUp,
  Eye,
  Edit,
} from 'lucide-react';
import { Layout, Card, PageHeader, Button, Badge, LoadingSpinner, Modal, Input, Select, Table } from '@/components';
import { useAppStore } from '@/store';
import { strategyEngine } from '@/engines';
import { Campaign, CampaignStatus, ChannelType } from '@/types';

const statusColors: Record<CampaignStatus, string> = {
  draft: 'default',
  scheduled: 'info',
  running: 'success',
  completed: 'default',
  paused: 'warning',
};

const statusLabels: Record<CampaignStatus, string> = {
  draft: '草稿',
  scheduled: '已排期',
  running: '进行中',
  completed: '已完成',
  paused: '已暂停',
};

const channelLabels: Record<ChannelType, string> = {
  push: 'APP推送',
  sms: '短信',
  email: '邮件',
  in_app: '站内信',
  wechat: '微信',
};

export function Campaigns() {
  const { campaigns, segments, isLoading, loadMockData, createCampaign, updateCampaign, deleteCampaign } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetSegment: '',
    channel: 'push' as ChannelType,
    title: '',
    body: '',
    budget: 10000,
  });
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  const filteredCampaigns = filterStatus === 'all' 
    ? campaigns 
    : campaigns.filter(c => c.status === filterStatus);
  
  const performanceData = campaigns.map(c => ({
    name: c.name.slice(0, 6),
    发送: c.metrics.sent,
    打开: c.metrics.opened,
    点击: c.metrics.clicked,
    转化: c.metrics.converted,
  }));
  
  const handleCreateCampaign = () => {
    const newCampaign: Campaign = {
      campaignId: `camp_${Date.now()}`,
      name: formData.name,
      description: formData.description,
      targetSegment: formData.targetSegment,
      channel: formData.channel,
      contentTemplate: {
        title: formData.title,
        body: formData.body,
      },
      status: 'draft',
      budget: formData.budget,
      metrics: { sent: 0, delivered: 0, opened: 0, clicked: 0, converted: 0 },
      createdAt: new Date(),
    };
    
    createCampaign(newCampaign);
    setShowCreateModal(false);
    setFormData({
      name: '',
      description: '',
      targetSegment: '',
      channel: 'push',
      title: '',
      body: '',
      budget: 10000,
    });
  };
  
  const handleUpdateStatus = (campaign: Campaign, status: CampaignStatus) => {
    updateCampaign({ ...campaign, status });
  };
  
  const handleDeleteCampaign = (campaignId: string) => {
    deleteCampaign(campaignId);
  };
  
  const getPerformanceScore = (campaign: Campaign) => {
    return strategyEngine.evaluateCampaignPerformance(campaign);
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
          title="运营活动"
          subtitle="管理和监控运营活动"
          action={
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreateModal(true)}>
              创建活动
            </Button>
          }
        />
        
        <div className="flex gap-4 mb-6">
          <Select
            options={[
              { value: 'all', label: '全部状态' },
              { value: 'draft', label: '草稿' },
              { value: 'scheduled', label: '已排期' },
              { value: 'running', label: '进行中' },
              { value: 'completed', label: '已完成' },
              { value: 'paused', label: '已暂停' },
            ]}
            value={filterStatus}
            onChange={setFilterStatus}
            className="w-40"
          />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Send className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">进行中活动</h3>
                <p className="text-xs text-slate-400">当前活跃的运营活动</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-cyan-400">
              {campaigns.filter(c => c.status === 'running').length}
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">总触达用户</h3>
                <p className="text-xs text-slate-400">所有活动累计触达</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400">
              {campaigns.reduce((sum, c) => sum + c.metrics.sent, 0).toLocaleString()}
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">平均转化率</h3>
                <p className="text-xs text-slate-400">所有活动平均</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400">
              {(() => {
                const totalConverted = campaigns.reduce((sum, c) => sum + c.metrics.converted, 0);
                const totalSent = campaigns.reduce((sum, c) => sum + c.metrics.sent, 0);
                return totalSent > 0 ? `${((totalConverted / totalSent) * 100).toFixed(1)}%` : '0%';
              })()}
            </p>
          </motion.div>
        </div>
        
        <Card title="活动效果对比" subtitle="各活动关键指标对比" className="mb-8">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748B" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis stroke="#64748B" tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="发送" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="打开" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="点击" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="转化" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card title="活动列表">
          <Table
            headers={['活动名称', '目标分群', '渠道', '状态', '发送数', '转化率', '操作']}
            rows={filteredCampaigns.map(campaign => {
              const conversionRate = campaign.metrics.sent > 0
                ? ((campaign.metrics.converted / campaign.metrics.sent) * 100).toFixed(1)
                : '0';
              
              return [
                <div key="name" className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                    <Target className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{campaign.name}</p>
                    <p className="text-xs text-slate-400">{campaign.campaignId}</p>
                  </div>
                </div>,
                <Badge key="segment" variant="info">{campaign.targetSegment}</Badge>,
                <span key="channel" className="text-slate-300">{channelLabels[campaign.channel]}</span>,
                <Badge key="status" variant={statusColors[campaign.status] as 'default' | 'success' | 'warning' | 'danger' | 'info'}>
                  {statusLabels[campaign.status]}
                </Badge>,
                <span key="sent" className="text-slate-300">{campaign.metrics.sent.toLocaleString()}</span>,
                <span key="conversion" className="text-emerald-400 font-medium">{conversionRate}%</span>,
                <div key="actions" className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCampaign(campaign)}
                    icon={<Eye className="w-4 h-4" />}
                  />
                  {campaign.status === 'draft' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUpdateStatus(campaign, 'running')}
                      icon={<Play className="w-4 h-4" />}
                    />
                  )}
                  {campaign.status === 'running' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUpdateStatus(campaign, 'paused')}
                      icon={<Pause className="w-4 h-4" />}
                    />
                  )}
                  {campaign.status === 'paused' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUpdateStatus(campaign, 'running')}
                      icon={<Play className="w-4 h-4" />}
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteCampaign(campaign.campaignId)}
                    icon={<Trash2 className="w-4 h-4 text-red-400" />}
                  />
                </div>,
              ];
            })}
          />
        </Card>
      </div>
      
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="创建运营活动"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>取消</Button>
            <Button onClick={handleCreateCampaign}>创建</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">活动名称</label>
              <Input
                value={formData.name}
                onChange={(v) => setFormData({ ...formData, name: v })}
                placeholder="输入活动名称"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">目标分群</label>
              <Select
                options={segments.map(s => ({ value: s.segmentId, label: s.segmentName }))}
                value={formData.targetSegment}
                onChange={(v) => setFormData({ ...formData, targetSegment: v })}
                placeholder="选择目标分群"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-2">活动描述</label>
            <Input
              value={formData.description}
              onChange={(v) => setFormData({ ...formData, description: v })}
              placeholder="输入活动描述"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">推送渠道</label>
              <Select
                options={[
                  { value: 'push', label: 'APP推送' },
                  { value: 'sms', label: '短信' },
                  { value: 'email', label: '邮件' },
                  { value: 'in_app', label: '站内信' },
                ]}
                value={formData.channel}
                onChange={(v) => setFormData({ ...formData, channel: v as ChannelType })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">预算 (元)</label>
              <Input
                type="number"
                value={String(formData.budget)}
                onChange={(v) => setFormData({ ...formData, budget: Number(v) })}
                placeholder="输入预算"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-2">消息标题</label>
            <Input
              value={formData.title}
              onChange={(v) => setFormData({ ...formData, title: v })}
              placeholder="输入消息标题"
            />
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-2">消息内容</label>
            <textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              placeholder="输入消息内容，支持变量：{name}, {segment}"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 min-h-[100px]"
            />
          </div>
        </div>
      </Modal>
      
      {selectedCampaign && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedCampaign(null)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">{selectedCampaign.name}</h3>
                <p className="text-sm text-slate-400">{selectedCampaign.description}</p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedCampaign(null)}>
                关闭
              </Button>
            </div>
            
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-slate-800">
                <p className="text-xs text-slate-400">发送数</p>
                <p className="text-xl font-bold text-white">{selectedCampaign.metrics.sent.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-800">
                <p className="text-xs text-slate-400">送达数</p>
                <p className="text-xl font-bold text-cyan-400">{selectedCampaign.metrics.delivered.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-800">
                <p className="text-xs text-slate-400">打开数</p>
                <p className="text-xl font-bold text-purple-400">{selectedCampaign.metrics.opened.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-800">
                <p className="text-xs text-slate-400">转化数</p>
                <p className="text-xl font-bold text-emerald-400">{selectedCampaign.metrics.converted.toLocaleString()}</p>
              </div>
            </div>
            
            {(() => {
              const result = getPerformanceScore(selectedCampaign);
              return (
                <div className="p-4 rounded-xl bg-slate-800 mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-slate-400">活动评分</span>
                    <span className="text-2xl font-bold text-white">{result.score}/100</span>
                  </div>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                  
                  {result.insights.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-white">洞察</p>
                      {result.insights.map((insight, i) => (
                        <p key={i} className="text-xs text-slate-400">• {insight}</p>
                      ))}
                    </div>
                  )}
                  
                  {result.recommendations.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-white">建议</p>
                      {result.recommendations.map((rec, i) => (
                        <p key={i} className="text-xs text-slate-400">• {rec}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            
            <div className="p-4 rounded-xl bg-slate-800">
              <p className="text-sm font-medium text-white mb-2">消息内容</p>
              <div className="p-4 rounded-lg bg-slate-700">
                <p className="font-medium text-white">{selectedCampaign.contentTemplate.title}</p>
                <p className="text-sm text-slate-300 mt-1">{selectedCampaign.contentTemplate.body}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}
