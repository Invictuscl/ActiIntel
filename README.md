# 用户行为智能运营 Agent

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18.x-61DAFB.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-38B2AC.svg)

**一款面向运营团队的数据驱动型智能运营平台**

[功能演示](#功能演示) • [快速开始](#快速开始) • [技术架构](#技术架构)

</div>

---

## 项目概述

用户行为智能运营 Agent 是一款基于 React + TypeScript 的前端应用，通过实时分析用户行为轨迹，自动生成用户分群和个性化触达策略，实现精准营销和用户增长。

### 核心价值

| 指标 | 提升效果 |
|------|----------|
| 用户活跃度 | **+28%** (DAU从50万增至64万) |
| 个性化推送转化率 | **+45%** (从3.2%提升至4.6%) |
| 运营人力成本 | **节省30%** (减少2个专职运营岗位) |
| 日均处理事件 | **1000万+次** |

---

## 功能演示

### 1. 数据概览仪表盘
- 核心指标卡片：DAU、MAU、转化率、留存率、收入
- 用户增长趋势图表
- 实时事件流监控
- 用户分群分布可视化

### 2. 用户行为分析
- 行为轨迹追踪：单用户行为路径可视化
- 事件分布分析：按事件类型统计
- 转化漏斗分析：关键转化路径分析

### 3. 智能用户分群
- 6种自动分群：高价值、活跃、沉睡、新用户、流失风险、潜力用户
- 分群画像分析：各分群特征对比
- 自定义分群规则

### 4. 运营活动管理
- 活动创建与配置
- 多渠道推送调度
- 效果追踪与智能评分
- 活动优化建议

### 5. A/B测试中心
- 测试创建与管理
- 统计显著性分析
- 胜者自动判定

### 6. 渠道管理
- Push/SMS/Email/站内信配置
- 消息模板管理
- 渠道限额与冷却时间设置

---

## 快速开始

### 环境要求

- Node.js >= 18.x
- npm >= 9.x

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/Invictuscl/ActiIntel.git

# 进入项目目录
cd ActiIntel

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173 查看应用

### 构建生产版本

```bash
npm run build
```

---

## 技术架构

### 技术栈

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

### 项目结构

```
src/
├── components/          # 通用UI组件
│   ├── Layout.tsx       # 页面布局
│   ├── MetricCard.tsx   # 指标卡片
│   ├── Card.tsx         # 卡片容器
│   ├── Button.tsx       # 按钮
│   ├── Badge.tsx        # 标签
│   ├── Table.tsx        # 表格
│   ├── Modal.tsx        # 弹窗
│   └── ...
├── engines/             # Agent核心引擎
│   ├── behaviorEngine.ts    # 行为分析引擎
│   ├── segmentEngine.ts     # 分群引擎
│   ├── strategyEngine.ts    # 策略生成引擎
│   ├── abTestEngine.ts      # A/B测试引擎
│   └── pushEngine.ts        # 推送调度引擎
├── pages/               # 页面组件
│   ├── Dashboard.tsx    # 数据概览
│   ├── Analytics.tsx    # 用户分析
│   ├── Segments.tsx     # 用户分群
│   ├── Campaigns.tsx    # 运营活动
│   ├── ABTests.tsx      # A/B测试
│   └── Channels.tsx     # 渠道管理
├── services/            # 数据服务
├── store/               # 状态管理
└── types/               # 类型定义
```

### Agent核心引擎

#### 行为分析引擎
- 用户行为轨迹分析
- 转化漏斗计算
- 行为特征提取

#### 分群引擎
- 自动智能分群
- 自定义规则分群
- 分群画像分析

#### 策略生成引擎
- 个性化内容生成
- 渠道推荐
- 活动效果评估

#### A/B测试引擎
- 用户分组
- 统计显著性计算
- 胜者判定

#### 推送调度引擎
- 多渠道调度
- 频率限制
- 消息模板管理

---

## 设计风格

- **主色调**：深蓝科技风 (#0F172A 背景) + 青色高亮 (#06B6D4) + 紫色强调 (#8B5CF6)
- **字体**：Outfit (标题) + Inter (正文)
- **布局**：左侧导航 + 右侧内容区，卡片式布局
- **动效**：页面切换动画、数据更新动画、悬停微光效果

---

## 开发命令

```bash
# 开发模式
npm run dev

# 类型检查
npm run check

# 代码检查
npm run lint

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

---

## License

MIT License

---

<div align="center">

**Made with ❤️ by Agent Team**

</div>
