# 记账功能模块

## 功能概述

记账功能模块是爪爪合作社项目的核心业务模块之一,提供完整的个人财务管理功能。

## 已实现页面

### 1. 记账主页 (`index.vue`)
- **功能描述**: 记账主页,展示月度收支汇总和记账记录列表
- **主要功能**:
  - 月份选择器
  - 收入/支出切换
  - 月度收支汇总展示
  - 功能入口菜单(资产、统计、预算、报表)
  - 记账记录列表(按日期分组)
  - 下拉刷新、上拉加载更多
  - 浮动添加按钮

### 2. 添加记账 (`add.vue`)
- **功能描述**: 添加/编辑记账记录
- **主要功能**:
  - 收入/支出类型切换
  - 分类选择(横向滚动)
  - 金额输入(数字键盘)
  - 备注输入
  - 日期选择
  - 账户钱包选择
  - 表单验证
  - 支持编辑模式

### 3. 资产管理 (`assets.vue`)
- **功能描述**: 管理个人资产、钱包和负债
- **主要功能**:
  - 资产概览(净资产、总资产、总负债)
  - 账户钱包列表(展示余额和钱包类型)
  - 资产列表(各类资产展示)
  - 负债列表(各类负债展示)
  - 分区展开/折叠
  - 支持添加和编辑

### 4. 统计分析 (`statistics.vue`)
- **功能描述**: 财务数据统计与分析
- **主要功能**:
  - 账单总览(月支出、月收入、月结余)
  - 月份切换
  - 分类统计(饼图+列表)
  - 收入/支出类型切换
  - 趋势分析(柱状图)
  - 分类占比计算

### 5. 预算管理 (`budget.vue`)
- **功能描述**: 月度预算设置与监控
- **主要功能**:
  - 月份切换
  - 总预算设置与进度展示
  - 分类预算列表
  - 预算使用率计算
  - 预算对比图表(柱状图)
  - 预算超支警告(颜色提示)

### 6. 报表分析 (`report.vue`)
- **功能描述**: 年度财务报表与分类汇总
- **主要功能**:
  - 年度报表展示(12个月数据)
  - 年度总计计算
  - 分类汇总(收入/支出)
  - 年份切换
  - 月度数据查看

### 7. 记账详情 (`record-detail.vue`)
- **功能描述**: 查看记账记录详细信息
- **主要功能**:
  - 记账信息展示
  - 编辑记账
  - 删除记账
  - 操作菜单

### 8. 钱包编辑 (`wallet-edit.vue`)
- **功能描述**: 添加/编辑账户钱包
- **主要功能**:
  - 钱包名称设置
  - 钱包类型选择(6种)
  - 余额设置
  - 图标选择
  - 颜色选择
  - 默认钱包设置
  - 启用状态设置

### 9. 资产编辑 (`asset-edit.vue`)
- **功能描述**: 添加/编辑资产
- **主要功能**:
  - 资产名称设置
  - 资产类型选择(8种)
  - 资产金额设置
  - 备注信息

### 10. 负债编辑 (`debt-edit.vue`)
- **功能描述**: 添加/编辑负债
- **主要功能**:
  - 负债名称设置
  - 负债类型选择(6种)
  - 负债金额设置
  - 到期日期选择
  - 备注信息

### 11. 预算编辑 (`budget-edit.vue`)
- **功能描述**: 添加/编辑预算
- **主要功能**:
  - 月份选择
  - 分类选择(支出分类)
  - 预算金额设置
  - 总预算设置(不选分类)
  - 备注信息

## API接口

### 接口文件: `api/account.js`

#### 记账记录接口
- `getRecordList(params)` - 查询记账记录列表
- `getRecordDetail(recordId)` - 获取记账详情
- `addRecord(data)` - 新增记账记录
- `updateRecord(data)` - 修改记账记录
- `deleteRecord(recordIds)` - 删除记账记录
- `getRecordStatistics(params)` - 获取记账统计数据

#### 记账分类接口
- `getCategoryList(params)` - 查询记账分类列表
- `getCategoryDetail(categoryId)` - 获取分类详情
- `addCategory(data)` - 新增分类
- `updateCategory(data)` - 修改分类
- `deleteCategory(categoryIds)` - 删除分类

#### 账户钱包接口
- `getWalletList(params)` - 查询钱包列表
- `getWalletDetail(walletId)` - 获取钱包详情
- `addWallet(data)` - 新增钱包
- `updateWallet(data)` - 修改钱包
- `deleteWallet(walletIds)` - 删除钱包

#### 资产管理接口
- `getAssetList(params)` - 查询资产列表
- `getAssetDetail(assetId)` - 获取资产详情
- `addAsset(data)` - 新增资产
- `updateAsset(data)` - 修改资产
- `deleteAsset(assetIds)` - 删除资产

#### 负债管理接口
- `getDebtList(params)` - 查询负债列表
- `getDebtDetail(debtId)` - 获取负债详情
- `addDebt(data)` - 新增负债
- `updateDebt(data)` - 修改负债
- `deleteDebt(debtIds)` - 删除负债

#### 预算管理接口
- `getBudgetList(params)` - 查询预算列表
- `getBudgetDetail(budgetId)` - 获取预算详情
- `addBudget(data)` - 新增预算
- `updateBudget(data)` - 修改预算
- `deleteBudget(budgetIds)` - 删除预算

#### 账单汇总接口
- `getSummaryList(params)` - 查询账单汇总列表
- `getSummaryDetail(summaryId)` - 获取账单汇总详情
- `getMonthSummary(params)` - 获取月度账单

#### 统计分析接口
- `getOverview(params)` - 获取财务概览
- `getCategoryStatistics(params)` - 获取分类统计
- `getTrendStatistics(params)` - 获取趋势分析

## 页面路由

```
/pages/account/index          - 记账主页
/pages/account/add            - 添加记账
/pages/account/record-detail  - 记账详情
/pages/account/assets         - 资产管理
/pages/account/wallet-edit    - 钱包编辑
/pages/account/asset-edit     - 资产编辑
/pages/account/debt-edit      - 负债编辑
/pages/account/statistics     - 统计分析
/pages/account/budget         - 预算管理
/pages/account/budget-edit    - 预算编辑
/pages/account/report         - 数据报表
```

## 设计规范

### 颜色方案
- **主色调**: `#ff9500` (温暖橙色)
- **收入色**: `#4096ff` (蓝色)
- **支出色**: `#ff9500` (橙色)
- **背景渐变**: `#fef6e6` → `#ffda8c`
- **卡片背景**: `rgba(255, 255, 255, 0.75)` + `backdrop-filter: blur(30rpx)`

### 图标映射

#### 收入分类图标
- 工资: `cuIcon-profile`
- 理财: `cuIcon-appreciate`
- 红包: `cuIcon-redpacket`
- 转账: `cuIcon-transfer`
- 兼职: `cuIcon-deliver`
- 奖金: `cuIcon-medal`
- 其他: `cuIcon-more`

#### 支出分类图标
- 餐饮: `cuIcon-eat`
- 购物: `cuIcon-shop`
- 交通: `cuIcon-taxi`
- 住房: `cuIcon-home`
- 旅行: `cuIcon-map`
- 医疗: `cuIcon-appreciate`
- 学习: `cuIcon-read`
- 娱乐: `cuIcon-game`
- 还款: `cuIcon-pay`
- 其他: `cuIcon-more`

#### 钱包类型图标
- 现金: `cuIcon-pay`
- 银行卡: `cuIcon-rankfill`
- 支付宝: `cuIcon-pay`
- 微信: `cuIcon-wechat`
- 信用卡: `cuIcon-card`
- 其他: `cuIcon-wallet`

## 数据流程

### 1. 添加记账流程
```
选择类型(收入/支出) → 选择分类 → 输入金额 → 选择账户 → 填写备注 → 选择日期 → 保存
```

### 2. 数据统计流程
```
选择月份 → 加载汇总数据 → 加载分类统计 → 加载趋势数据 → 展示图表
```

### 3. 预算管理流程
```
选择月份 → 加载预算列表 → 加载实际支出 → 计算使用率 → 展示进度条
```

## 技术特性

### 1. 响应式设计
- 所有尺寸使用 `rpx` 单位
- 支持不同屏幕尺寸自动适配

### 2. 交互优化
- 使用 `:active` 伪类提供点击反馈
- 平滑过渡动画
- 毛玻璃效果(backdrop-filter)

### 3. 性能优化
- 列表分页加载
- 并行API请求(Promise.all)
- 计算属性缓存

### 4. 数据预处理
- 样式相关属性在数据加载时附加
- 避免在模板中调用方法

## 已完成功能（V1.0）

- [x] 记账主页
- [x] 添加/编辑记账
- [x] 记账记录详情页
- [x] 资产管理页面
- [x] 钱包添加/编辑功能
- [x] 资产添加/编辑功能
- [x] 负债添加/编辑功能
- [x] 统计分析页面
- [x] 预算管理页面
- [x] 预算添加/编辑功能
- [x] 报表分析页面

## 待实现功能

### V1.1 计划
- [ ] 分类管理功能
- [ ] 数据导出功能
- [ ] 账单周期性提醒
- [ ] 图片附件上传

### V2.0 计划
- [ ] 图表可视化增强(使用uCharts)
- [ ] 智能记账识别
- [ ] 财务目标规划
- [ ] 投资收益分析
- [ ] 家庭账本共享

## 使用示例

### 调用API示例

```javascript
import { getRecordList, addRecord } from '@/api/account'

// 查询记账列表
const res = await getRecordList({
  pageNum: 1,
  pageSize: 20,
  recordType: 'expense',
  year: 2025,
  month: 10
})

// 添加记账记录
const res = await addRecord({
  categoryId: 1,
  recordType: 'expense',
  amount: 38.50,
  walletId: 1,
  recordDate: '2025-10-03',
  remark: '午餐'
})
```

### 页面跳转示例

```javascript
// 跳转到添加记账
uni.navigateTo({
  url: '/pages/account/add'
})

// 跳转到记账详情
uni.navigateTo({
  url: '/pages/account/record-detail?id=1'
})

// 跳转到编辑记账
uni.navigateTo({
  url: '/pages/account/add?id=1'
})

// 跳转到钱包编辑
uni.navigateTo({
  url: '/pages/account/wallet-edit?id=1'
})

// 跳转到资产编辑
uni.navigateTo({
  url: '/pages/account/asset-edit?id=1'
})

// 跳转到负债编辑
uni.navigateTo({
  url: '/pages/account/debt-edit?id=1'
})

// 跳转到预算编辑
uni.navigateTo({
  url: '/pages/account/budget-edit?id=1'
})

// 跳转到统计分析
uni.navigateTo({
  url: '/pages/account/statistics'
})

// 跳转到报表分析
uni.navigateTo({
  url: '/pages/account/report'
})
```

## 注意事项

1. **权限控制**: 所有接口都需要登录认证,请在请求头中携带Token
2. **数据关联**: 记账记录会自动关联当前登录用户
3. **逻辑删除**: 删除操作为逻辑删除,不会真正删除数据
4. **金额精度**: 金额字段保留两位小数
5. **预算计算**: 预算使用率自动计算(已使用金额 / 预算金额 × 100%)
6. **统计实时性**: 统计分析数据实时计算

## 开发者信息

- **模块名称**: account (记账功能)
- **开发日期**: 2025-10-03
- **最后更新**: 2025-10-03
- **版本**: v1.0
- **状态**: 已完成核心功能

## 相关文档

- [后端接口文档](../../../ruoyi-vue-plus/ruoyi-modules/paw-account/README.md)
- [前端开发规范](../../../docs/爪爪合作社-前端开发规范.md)
- [项目计划书](../../../docs/爪爪合作社-项目计划书.md)



