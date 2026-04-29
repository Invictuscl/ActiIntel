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
  LineChart,
  Line,
} from 'recharts';
import {
  Plus,
  FlaskConical,
  Users,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { Layout, Card, PageHeader, Button, Badge, LoadingSpinner, Modal, Input, Select, Table } from '@/components';
import { useAppStore } from '@/store';
import { abTestEngine } from '@/engines';
import { ABTest, ABTestStatus } from '@/types';

const statusColors: Record<ABTestStatus, string> = {
  draft: 'default',
  running: 'success',
  completed: 'info',
};

const statusLabels: Record<ABTestStatus, string> = {
  draft: '草稿',
  running: '进行中',
  completed: '已完成',
};

export function ABTests() {
  const { abTests, isLoading, loadMockData, createABTest, updateABTest } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sampleSize: 10000,
    controlConfig: '',
    treatmentConfig: '',
  });
  
  useEffect(() => {
    loadMockData();
  }, [loadMockData]);
  
  const runningTests = abTests.filter(t => t.status === 'running');
  const completedTests = abTests.filter(t => t.status === 'completed');
  
  const avgSignificance = completedTests.length > 0
    ? (completedTests.reduce((sum, t) => sum + t.metrics.significance, 0) / completedTests.length * 100).toFixed(1)
    : '0';
  
  const winnerRate = completedTests.length > 0
    ? (completedTests.filter(t => t.metrics.winner === 'treatment').length / completedTests.length * 100).toFixed(0)
    : '0';
  
  const handleCreateTest = () => {
    const newTest: ABTest = {
      testId: `test_${Date.now()}`,
      name: formData.name,
      description: formData.description,
      controlGroup: {
        name: '对照组',
        userCount: Math.floor(formData.sampleSize / 2),
        config: { variant: formData.controlConfig || 'A' },
      },
      treatmentGroup: {
        name: '实验组',
        userCount: Math.floor(formData.sampleSize / 2),
        config: { variant: formData.treatmentConfig || 'B' },
      },
      sampleSize: formData.sampleSize,
      startTime: new Date(),
      status: 'running',
      metrics: {
        control: { impressions: 0, conversions: 0 },
        treatment: { impressions: 0, conversions: 0 },
        significance: 0,
        winner: 'none',
      },
    };
    
    createABTest(newTest);
    setShowCreateModal(false);
    setFormData({
      name: '',
      description: '',
      sampleSize: 10000,
      controlConfig: '',
      treatmentConfig: '',
    });
  };
  
  const handleCompleteTest = (test: ABTest) => {
    updateABTest({ ...test, status: 'completed', endTime: new Date() });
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
          title="A/B测试"
          subtitle="创建和管理A/B测试实验"
          action={
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreateModal(true)}>
              创建测试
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
                <FlaskConical className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">进行中测试</h3>
                <p className="text-xs text-slate-400">当前运行的实验</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-cyan-400">{runningTests.length}</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">已完成测试</h3>
                <p className="text-xs text-slate-400">历史实验数量</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-purple-400">{completedTests.length}</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">平均显著性</h3>
                <p className="text-xs text-slate-400">统计显著性水平</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400">{avgSignificance}%</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">实验组胜率</h3>
                <p className="text-xs text-slate-400">实验组获胜比例</p>
              </div>
            </div>
            <p className="text-3xl font-bold text-amber-400">{winnerRate}%</p>
          </motion.div>
        </div>
        
        <Card title="测试列表">
          <Table
            headers={['测试名称', '样本量', '状态', '显著性', '胜者', '操作']}
            rows={abTests.map(test => {
              const significancePercent = (test.metrics.significance * 100).toFixed(1);
              const winnerLabel = test.metrics.winner === 'treatment' ? '实验组' :
                                  test.metrics.winner === 'control' ? '对照组' : '暂无';
              
              return [
                <div key="name" className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <FlaskConical className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{test.name}</p>
                    <p className="text-xs text-slate-400">{test.testId}</p>
                  </div>
                </div>,
                <span key="sample" className="text-slate-300">{test.sampleSize.toLocaleString()}</span>,
                <Badge key="status" variant={statusColors[test.status] as 'default' | 'success' | 'info'}>
                  {statusLabels[test.status]}
                </Badge>,
                <div key="significance" className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${test.metrics.significance >= 0.95 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{ width: `${significancePercent}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400">{significancePercent}%</span>
                </div>,
                <Badge
                  key="winner"
                  variant={test.metrics.winner === 'treatment' ? 'success' : test.metrics.winner === 'control' ? 'warning' : 'default'}
                >
                  {winnerLabel}
                </Badge>,
                <div key="actions" className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTest(test)}
                  >
                    详情
                  </Button>
                  {test.status === 'running' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCompleteTest(test)}
                    >
                      结束测试
                    </Button>
                  )}
                </div>,
              ];
            })}
          />
        </Card>
      </div>
      
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="创建A/B测试"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>取消</Button>
            <Button onClick={handleCreateTest}>创建</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">测试名称</label>
            <Input
              value={formData.name}
              onChange={(v) => setFormData({ ...formData, name: v })}
              placeholder="输入测试名称"
            />
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-2">测试描述</label>
            <Input
              value={formData.description}
              onChange={(v) => setFormData({ ...formData, description: v })}
              placeholder="输入测试描述"
            />
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-2">样本量</label>
            <Input
              type="number"
              value={String(formData.sampleSize)}
              onChange={(v) => setFormData({ ...formData, sampleSize: Number(v) })}
              placeholder="输入样本量"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">对照组配置</label>
              <Input
                value={formData.controlConfig}
                onChange={(v) => setFormData({ ...formData, controlConfig: v })}
                placeholder="对照组变体名称"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">实验组配置</label>
              <Input
                value={formData.treatmentConfig}
                onChange={(v) => setFormData({ ...formData, treatmentConfig: v })}
                placeholder="实验组变体名称"
              />
            </div>
          </div>
        </div>
      </Modal>
      
      {selectedTest && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          onClick={() => setSelectedTest(null)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">{selectedTest.name}</h3>
                <p className="text-sm text-slate-400">{selectedTest.description}</p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedTest(null)}>
                关闭
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="p-6 rounded-xl bg-slate-800 border border-slate-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="font-medium text-white">对照组</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">用户数</span>
                    <span className="text-white">{selectedTest.controlGroup.userCount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">曝光数</span>
                    <span className="text-white">{selectedTest.metrics.control.impressions?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">转化数</span>
                    <span className="text-cyan-400">{selectedTest.metrics.control.conversions?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">转化率</span>
                    <span className="text-emerald-400">
                      {selectedTest.metrics.control.impressions
                        ? ((selectedTest.metrics.control.conversions / selectedTest.metrics.control.impressions) * 100).toFixed(2)
                        : '0'}%
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-6 rounded-xl bg-slate-800 border border-purple-500/30">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Target className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="font-medium text-white">实验组</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">用户数</span>
                    <span className="text-white">{selectedTest.treatmentGroup.userCount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">曝光数</span>
                    <span className="text-white">{selectedTest.metrics.treatment.impressions?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">转化数</span>
                    <span className="text-purple-400">{selectedTest.metrics.treatment.conversions?.toLocaleString() || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">转化率</span>
                    <span className="text-emerald-400">
                      {selectedTest.metrics.treatment.impressions
                        ? ((selectedTest.metrics.treatment.conversions / selectedTest.metrics.treatment.impressions) * 100).toFixed(2)
                        : '0'}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 rounded-xl bg-slate-800 mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-400">统计显著性</span>
                <span className={`text-2xl font-bold ${selectedTest.metrics.significance >= 0.95 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {(selectedTest.metrics.significance * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${selectedTest.metrics.significance >= 0.95 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                  style={{ width: `${selectedTest.metrics.significance * 100}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {selectedTest.metrics.significance >= 0.95
                  ? '结果具有统计显著性，可以做出决策'
                  : '结果暂不具有统计显著性，建议继续测试'}
              </p>
            </div>
            
            {selectedTest.metrics.winner !== 'none' && (
              <div className={`p-4 rounded-xl flex items-center gap-4 ${
                selectedTest.metrics.winner === 'treatment'
                  ? 'bg-emerald-500/10 border border-emerald-500/20'
                  : 'bg-amber-500/10 border border-amber-500/20'
              }`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  selectedTest.metrics.winner === 'treatment' ? 'bg-emerald-500/20' : 'bg-amber-500/20'
                }`}>
                  {selectedTest.metrics.winner === 'treatment' ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-white">
                    胜者：{selectedTest.metrics.winner === 'treatment' ? '实验组' : '对照组'}
                  </p>
                  <p className="text-sm text-slate-400">
                    {selectedTest.metrics.winner === 'treatment'
                      ? '实验组表现优于对照组，建议采用新方案'
                      : '对照组表现优于实验组，建议保持原方案'}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}
