<!--
/**
 * @description 预算管理页面
 * @author Paw Cooperative Team
 * @date 2025-10-03
 */
-->
<template>
  <view class="page-container">
    <!-- 背景渐变 -->
    <view class="bg-blur"></view>
    
    <!-- 导航栏 -->
    <view class="nav-header">
      <view class="back-button" @click="goBack">
        <text class="cuIcon-back"></text>
      </view>
      <view class="title">月账单预算</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 月份选择器 -->
    <picker
      mode="date"
      fields="month"
      :value="currentYearMonth"
      @change="onDateChange">
      <view class="month-selector">
        <text class="cuIcon-calendar"></text>
        <text class="month-display">{{ currentYear }}/{{ formatMonth(currentMonth) }}</text>
        <text class="cuIcon-unfold"></text>
      </view>
    </picker>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 总预算卡片 -->
      <view class="budget-card total-budget">
        <view class="budget-header" @click="editTotalBudget">
          <view class="budget-title">
            <text class="cuIcon-pay"></text>
            月预算总额
          </view>
          <view class="budget-edit">
            <text>设置</text>
            <text class="cuIcon-right"></text>
          </view>
        </view>
        
        <view class="budget-body">
          <view class="budget-amount">
            <text class="amount-label">预算金额</text>
            <text class="amount-value">{{ Number(totalBudget || 0).toFixed(2) }}</text>
          </view>
          
          <view class="budget-progress">
            <view class="progress-bar">
              <view class="progress-fill" 
                :class="{ warning: Number(usageRate || 0) >= 80 && Number(usageRate || 0) < 100, danger: Number(usageRate || 0) >= 100 }"
                :style="{ width: Math.min(Number(usageRate || 0), 100) + '%' }"></view>
            </view>
            <view class="progress-info">
              <text class="used-amount">已使用 {{ Number(totalUsed || 0).toFixed(2) }}</text>
              <text class="usage-rate">{{ Number(usageRate || 0).toFixed(1) }}%</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 分类预算列表 -->
      <view class="budget-card category-budgets">
        <view class="budget-header">
          <view class="budget-title">
            <text class="cuIcon-list"></text>
            分类预算
          </view>
          <view class="budget-add" @click="addBudget">
            <text class="cuIcon-add"></text>
            添加
          </view>
        </view>
        
        <view class="budget-body">
          <view class="budget-item" 
            v-for="budget in categoryBudgetList" 
            :key="budget.budgetId"
            @click="editBudget(budget)">
            <view class="item-header">
              <view class="category-name">
                <text class="category-icon" :style="{ color: budget.color }">●</text>
                {{ budget.categoryName }}
              </view>
              <view class="budget-amount-small">{{ Number(budget.budgetAmount || 0).toFixed(2) }}</view>
            </view>
            
            <view class="item-progress">
              <view class="progress-bar-small">
                <view class="progress-fill-small" 
                  :class="{ warning: Number(budget.usageRate || 0) >= 80 && Number(budget.usageRate || 0) < 100, danger: Number(budget.usageRate || 0) >= 100 }"
                  :style="{ width: Math.min(Number(budget.usageRate || 0), 100) + '%' }"></view>
              </view>
              <view class="progress-text">
                <text class="used-text">{{ Number(budget.usedAmount || 0).toFixed(2) }}</text>
                <text class="rate-text">{{ Number(budget.usageRate || 0).toFixed(1) }}%</text>
              </view>
            </view>
          </view>
          
          <view class="empty-hint" v-if="categoryBudgetList.length === 0">
            <text class="cuIcon-info"></text>
            暂无预算设置，点击右上角添加预算
          </view>
        </view>
      </view>
      
      <!-- 预算对比图表 -->
      <view class="budget-card chart-card">
        <view class="budget-header">
          <view class="budget-title">
            <text class="cuIcon-rank"></text>
            预算对比
          </view>
        </view>
        
        <view class="budget-body">
          <view class="chart">
            <view class="axis-y">
              <text>{{ Number(maxChartValue || 0).toFixed(0) }}</text>
              <text>{{ (Number(maxChartValue || 0) * 0.8).toFixed(0) }}</text>
              <text>{{ (Number(maxChartValue || 0) * 0.6).toFixed(0) }}</text>
              <text>{{ (Number(maxChartValue || 0) * 0.4).toFixed(0) }}</text>
              <text>{{ (Number(maxChartValue || 0) * 0.2).toFixed(0) }}</text>
              <text>0</text>
            </view>
            
            <view class="grid-line" style="top: 20%;"></view>
            <view class="grid-line" style="top: 40%;"></view>
            <view class="grid-line" style="top: 60%;"></view>
            <view class="grid-line" style="top: 80%;"></view>
            
            <view class="bar-container">
              <view class="bar-group">
                <view class="bar expense" 
                  :style="{ height: chartData.expenseHeight + '%' }"></view>
              </view>
              <view class="bar-group">
                <view class="bar budget" 
                  :style="{ height: chartData.budgetHeight + '%' }"></view>
              </view>
            </view>
            
            <view class="axis-x">
              <text>月支出</text>
              <text>月预算</text>
            </view>
          </view>
          
          <view class="chart-legend">
            <view class="legend-item">
              <view class="legend-color expense"></view>
              <text>月支出</text>
            </view>
            <view class="legend-item">
              <view class="legend-color budget"></view>
              <text>月预算</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getBudgetList, getMonthSummary } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountBudget',
  data() {
    return {
      // 日期
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth() + 1,
      currentYearMonth: '', // 用于picker
      
      // 预算列表
      budgetList: [],
      
      // 汇总数据
      summary: {
        totalExpense: 0
      },
      
      // 预设的颜色列表
      categoryColors: [
        '#ff9500', '#ffb340', '#ffc773', '#ffdb9e',
        '#4096ff', '#5ac8fa', '#34c759', '#ff3b30',
        '#8f44fd', '#fcbf29', '#ff375f', '#00d0bd'
      ],
      
      // 加载状态
      loading: false
    }
  },
  
  computed: {
    /**
     * 总预算项
     */
    totalBudgetItem() {
      return this.budgetList.find(b => !b.categoryId)
    },
    
    /**
     * 总预算
     */
    totalBudget() {
      return this.totalBudgetItem ? (Number(this.totalBudgetItem.budgetAmount) || 0) : 0
    },
    
    /**
     * 分类预算列表（过滤掉总预算）
     */
    categoryBudgetList() {
      return this.budgetList.filter(b => b.categoryId)
    },
    
    /**
     * 已使用总额（从总预算项中获取）
     */
    totalUsed() {
      // 优先使用总预算项中的 usedAmount
      if (this.totalBudgetItem) {
        return Number(this.totalBudgetItem.usedAmount) || 0
      }
      // 如果没有总预算项，则使用汇总数据中的总支出
      return Number(this.summary.totalExpense) || 0
    },
    
    /**
     * 使用率
     */
    usageRate() {
      // 优先使用总预算项中的 usageRate
      if (this.totalBudgetItem && this.totalBudgetItem.usageRate !== undefined) {
        return Number(this.totalBudgetItem.usageRate) || 0
      }
      // 否则自己计算
      const budget = Number(this.totalBudget) || 0
      const used = Number(this.totalUsed) || 0
      if (budget === 0) return 0
      return (used / budget) * 100
    },
    
    /**
     * 图表最大值
     */
    maxChartValue() {
      return Math.max(this.totalUsed, this.totalBudget, 1000)
    },
    
    /**
     * 图表数据
     */
    chartData() {
      const maxValue = this.maxChartValue
      return {
        expenseHeight: maxValue > 0 ? (this.totalUsed / maxValue * 100) : 0,
        budgetHeight: maxValue > 0 ? (this.totalBudget / maxValue * 100) : 0
      }
    }
  },
  
  onLoad() {
    // 初始化日期选择器的值
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    this.currentYearMonth = `${year}-${month}`
    
    this.loadData()
  },
  
  onShow() {
    this.loadData()
  },
  
  onPullDownRefresh() {
    this.loadData().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 加载数据
     */
    async loadData() {
      try {
        this.loading = true
        
        const params = {
          budgetYear: this.currentYear,
          budgetMonth: this.currentMonth
        }
        
        // 并行加载预算列表和汇总数据
        const [budgetRes, summaryRes] = await Promise.all([
          getBudgetList(params),
          getMonthSummary({
            year: this.currentYear,
            month: this.currentMonth
          })
        ])
        
        // 更新预算列表
        if (budgetRes.code === 200) {
          this.budgetList = (budgetRes.rows || []).map((item, index) => ({
            ...item,
            budgetAmount: Number(item.budgetAmount) || 0,
            usedAmount: Number(item.usedAmount) || 0,
            usageRate: Number(item.usageRate) || 0,
            color: this.categoryColors[index % this.categoryColors.length]
          }))
        }
        
        // 更新汇总数据
        if (summaryRes.code === 200 && summaryRes.data) {
          this.summary = {
            totalExpense: Number(summaryRes.data.totalExpense) || 0
          }
        }
      } catch (error) {
        console.error('加载数据失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 格式化月份
     */
    formatMonth(month) {
      return String(month).padStart(2, '0')
    },
    
    /**
     * 日期变化
     */
    onDateChange(e) {
      const [year, month] = e.detail.value.split('-')
      this.currentYear = parseInt(year)
      this.currentMonth = parseInt(month)
      this.currentYearMonth = e.detail.value
      this.loadData()
    },
    
    /**
     * 编辑总预算
     */
    editTotalBudget() {
      if (this.totalBudgetItem) {
        // 如果已有总预算，则编辑（传递isTotal=1标识这是总预算）
        uni.navigateTo({
          url: `/pages/account/budget-edit?id=${this.totalBudgetItem.budgetId}&isTotal=1`
        })
      } else {
        // 如果没有总预算，则新增（传递isTotal=1标识这是总预算）
        uni.navigateTo({
          url: '/pages/account/budget-edit?isTotal=1'
        })
      }
    },
    
    /**
     * 添加预算
     */
    addBudget() {
      uni.navigateTo({
        url: '/pages/account/budget-edit'
      })
    },
    
    /**
     * 编辑预算
     */
    editBudget(budget) {
      uni.navigateTo({
        url: `/pages/account/budget-edit?id=${budget.budgetId}`
      })
    },
    
    /**
     * 返回
     */
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/static/scss/variables.scss';

.page-container {
  min-height: 100vh;
  background: linear-gradient(to bottom, $bg-gradient-start, $bg-gradient-end);
  position: relative;
}

.bg-blur {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, $bg-gradient-start, $bg-gradient-end);
  z-index: -1;
}

.nav-header {
  background-color: $warm-color;
  backdrop-filter: blur(40rpx);
  padding: 30rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.15);
  
  .back-button,
  .options-button {
    font-size: 40rpx;
    width: 60rpx;
  }
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
  }
}

.month-selector {
  background-color: $warm-color;
  color: white;
  padding: 20rpx 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  font-size: 32rpx;
  font-weight: 500;
  
  .cuIcon-calendar {
    font-size: 36rpx;
  }
  
  .month-display {
    font-size: 36rpx;
  }
  
  .cuIcon-unfold {
    font-size: 28rpx;
  }
}

.content-container {
  height: calc(100vh - 180rpx);
  padding: 0 20rpx 40rpx;
  overflow-y: auto;
}

.budget-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.budget-header {
  background-color: $warm-color;
  color: white;
  padding: 30rpx 40rpx;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.budget-title {
  font-size: 32rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.budget-edit,
.budget-add {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  opacity: 0.9;
}

.budget-body {
  padding: 40rpx;
}

.budget-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.amount-label {
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.7);
}

.amount-value {
  font-size: 48rpx;
  font-weight: bold;
  color: $text-color;
}

.budget-progress {
  margin-top: 20rpx;
}

.progress-bar {
  height: 16rpx;
  border-radius: 8rpx;
  background-color: #f0f0f0;
  overflow: hidden;
  margin-bottom: 16rpx;
}

.progress-fill {
  height: 100%;
  background-color: $warm-color;
  border-radius: 8rpx;
  transition: width 0.3s ease;
  
  &.warning {
    background-color: #ffa940;
  }
  
  &.danger {
    background-color: #ff7875;
  }
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
}

.budget-item {
  padding: 30rpx 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    opacity: 0.7;
  }
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.category-name {
  font-size: 28rpx;
  font-weight: 500;
  color: $text-color;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.category-icon {
  font-size: 24rpx;
}

.budget-amount-small {
  font-size: 28rpx;
  font-weight: 500;
  color: $text-color;
}

.item-progress {
  margin-top: 12rpx;
}

.progress-bar-small {
  height: 12rpx;
  border-radius: 6rpx;
  background-color: #f0f0f0;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.progress-fill-small {
  height: 100%;
  background-color: $warm-color;
  border-radius: 6rpx;
  transition: width 0.3s ease;
  
  &.warning {
    background-color: #ffa940;
  }
  
  &.danger {
    background-color: #ff7875;
  }
}

.progress-text {
  display: flex;
  justify-content: space-between;
  font-size: 20rpx;
  color: rgba(91, 58, 29, 0.7);
}

.empty-hint {
  text-align: center;
  padding: 60rpx 40rpx;
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  
  .cuIcon-info {
    font-size: 64rpx;
  }
}

.chart {
  height: 400rpx;
  background-color: white;
  border-radius: 20rpx;
  padding: 40rpx;
  position: relative;
  margin-bottom: 30rpx;
}

.axis-y {
  position: absolute;
  left: 0;
  top: 40rpx;
  height: calc(100% - 120rpx);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 20rpx;
  color: rgba(91, 58, 29, 0.7);
  padding-right: 20rpx;
}

.grid-line {
  position: absolute;
  left: 100rpx;
  right: 40rpx;
  height: 1px;
  background-color: rgba(0, 0, 0, 0.05);
}

.bar-container {
  position: absolute;
  bottom: 80rpx;
  left: 100rpx;
  right: 40rpx;
  height: calc(100% - 120rpx - 80rpx);
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
}

.bar {
  width: 60rpx;
  border-radius: 20rpx 20rpx 0 0;
  min-height: 20rpx;
  
  &.expense {
    background-color: #ff3b30;
  }
  
  &.budget {
    background-color: #5ac8fa;
  }
}

.bar-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 40rpx;
}

.axis-x {
  position: absolute;
  bottom: 40rpx;
  left: 100rpx;
  right: 40rpx;
  display: flex;
  justify-content: space-around;
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
  
  text {
    flex: 1;
    text-align: center;
  }
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 40rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 24rpx;
  color: $text-color;
}

.legend-color {
  width: 24rpx;
  height: 24rpx;
  border-radius: 4rpx;
  
  &.expense {
    background-color: #ff3b30;
  }
  
  &.budget {
    background-color: #5ac8fa;
  }
}
</style>

