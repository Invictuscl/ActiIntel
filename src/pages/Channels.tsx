import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Send,
  Smartphone,
  Mail,
  MessageSquare,
  Bell,
  Settings,
  ToggleLeft,
  ToggleRight,
  Plus,
  FileText,
} from 'lucide-react';
import { Layout, Card, PageHeader, Button, Badge, LoadingSpinner, Modal, Input, Table } from '@/components';
import { useAppStore } from '@/store';
import { ChannelConfig, MessageTemplate, ChannelType } from '@/types';

const channelIcons: Record<ChannelType, React.ReactNode> = {
  push: <Smartphone className="w-5 h-5" />,
  sms: <MessageSquare className="w-5 h-5" />,
  email: <Mail className="w-5 h-5" />,
  in_app: <Bell className="w-5 h-5" />,
  wechat: <MessageSquare className="w-5 h-5" />,
};

const channelLabels: Record<ChannelType, string> = {
  push: 'APP推送',
  sms: '短信',
  email: '邮件',
  in_app: '站内信',
  wechat: '微信',
};

const channelColors: Record<ChannelType, string> = {
  push: '#06B6D4',
  sms: '#8B5CF6',
  email: '#10B981',
  in_app: '#F59E0B',
  wechat: '#22C55E',
};

export function Channels() {
  const { channelConfigs, messageTemplates, isLoading, loadMockData, updateChannelConfig } = useAppStore();
  const [selectedChannel, setSelectedChannel] = useState<ChannelConfig | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  const totalSent = messageTemplates.length * 10000;
  const deliveryRate = 92.5;
  const openRate = 28.3;
  
  const channelPieData = channelConfigs.map(c => ({
    name: channelLabels[c.channelType],
    value: c.enabled ? 1 : 0,
  }));
  
  const handleToggleChannel = (channel: ChannelConfig) => {
    updateChannelConfig(channel.channelType, { enabled: !channel.enabled });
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
          title="渠道管理"
          subtitle="配置推送渠道和消息模板"
          action={
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowTemplateModal(true)}>
              创建模板
            </Button>
          }
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                <h3 className="font-semibold text-white">已启用渠道</h3>
                <p className="text-xs text-slate-400">当前可用渠道数</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-cyan-400">
              {channelConfigs.filter(c => c.enabled).length}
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
                <FileText className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">消息模板</h3>
                <p className="text-xs text-slate-400">已创建模板数</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400">{messageTemplates.length}</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Mail className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">送达率</h3>
                <p className="text-xs text-slate-400">平均送达成功率</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400">{deliveryRate}%</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">打开率</h3>
                <p className="text-xs text-slate-400">平均消息打开率</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-amber-400">{openRate}%</p>
          </motion.div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card title="渠道配置" subtitle="管理各推送渠道">
            <div className="space-y-4">
              {channelConfigs.map((channel, index) => (
                <motion.div
                  key={channel.channelType}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${channelColors[channel.channelType]}20` }}
                    >
                      <span style={{ color: channelColors[channel.channelType] }}>
                        {channelIcons[channel.channelType]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{channelLabels[channel.channelType]}</p>
                      <p className="text-xs text-slate-400">
                        日限额: {channel.dailyLimit} | 冷却: {channel.cooldownMinutes}分钟
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Badge variant={channel.enabled ? 'success' : 'default'}>
                      {channel.enabled ? '已启用' : '已禁用'}
                    </Badge>
                    <button
                      onClick={() => handleToggleChannel(channel)}
                      className="p-2 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      {channel.enabled ? (
                        <ToggleRight className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-slate-400" />
                      )}
                    </button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedChannel(channel)}
                      icon={<Settings className="w-4 h-4" />}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
          
          <Card title="渠道使用分布" subtitle="各渠道发送占比">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelPieData.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {channelConfigs.filter(c => c.enabled).map((channel, index) => (
                      <Cell key={channel.channelType} fill={channelColors[channel.channelType]} />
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
              {channelConfigs.filter(c => c.enabled).map((channel) => (
                <div key={channel.channelType} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: channelColors[channel.channelType] }}
                  />
                  <span className="text-sm text-slate-400">{channelLabels[channel.channelType]}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
        
        <Card title="消息模板" subtitle="管理各渠道消息模板">
          <Table
            headers={['模板名称', '渠道', '内容预览', '变量', '创建时间']}
            rows={messageTemplates.map(template => [
              <div key="name" className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${channelColors[template.channel]}20` }}
                >
                  <span style={{ color: channelColors[template.channel] }} className="w-4 h-4">
                    {channelIcons[template.channel]}
                  </span>
                </div>
                <span className="font-medium text-white">{template.name}</span>
              </div>,
              <Badge key="channel" variant="info">{channelLabels[template.channel]}</Badge>,
              <span key="content" className="text-slate-300 text-sm max-w-xs truncate">
                {template.content.slice(0, 50)}...
              </span>,
              <div key="vars" className="flex gap-1">
                {template.variables.map(v => (
                  <Badge key={v} variant="default">{v}</Badge>
                ))}
              </div>,
              <span key="date" className="text-slate-400 text-sm">
                {new Date(template.createdAt).toLocaleDateString('zh-CN')}
              </span>,
            ])}
          />
        </Card>
      </div>
      
      <Modal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="创建消息模板"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowTemplateModal(false)}>取消</Button>
            <Button onClick={() => setShowTemplateModal(false)}>创建</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">模板名称</label>
            <Input
              value=""
              onChange={() => {}}
              placeholder="输入模板名称"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">推送渠道</label>
            <Input
              value=""
              onChange={() => {}}
              placeholder="选择渠道"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">消息内容</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 min-h-[100px]"
              placeholder="输入消息内容，支持变量：{name}, {segment}"
            />
          </div>
        </div>
      </Modal>
      
      {selectedChannel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedChannel(null)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="flex items-center gap-4 mb-6">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${channelColors[selectedChannel.channelType]}20` }}
              >
                <span style={{ color: channelColors[selectedChannel.channelType] }}>
                  {channelIcons[selectedChannel.channelType]}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {channelLabels[selectedChannel.channelType]}
                </h3>
                <p className="text-sm text-slate-400">渠道配置</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-800">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">服务提供商</span>
                  <span className="text-white">{selectedChannel.provider}</span>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-800">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">每日限额</span>
                  <span className="text-white">{selectedChannel.dailyLimit} 条/用户</span>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-800">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">冷却时间</span>
                  <span className="text-white">{selectedChannel.cooldownMinutes} 分钟</span>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-800">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">状态</span>
                  <Badge variant={selectedChannel.enabled ? 'success' : 'default'}>
                    {selectedChannel.enabled ? '已启用' : '已禁用'}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedChannel(null)}>
                关闭
              </Button>
              <Button onClick={() => {
                handleToggleChannel(selectedChannel);
                setSelectedChannel(null);
              }}>
                {selectedChannel.enabled ? '禁用渠道' : '启用渠道'}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}
