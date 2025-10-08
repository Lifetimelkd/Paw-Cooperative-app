<!--
/**
 * @description 统计分析页面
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
      <view class="title">账单统计</view>
      <picker
        mode="date"
        fields="month"
        :value="globalYearMonth"
        @change="onGlobalDateChange">
        <view class="date-picker-button">
          <text class="cuIcon-calendar"></text>
        </view>
      </picker>
    </view>
    
    <!-- 全局日期选择器 -->
    <picker
      mode="date"
      fields="month"
      :value="globalYearMonth"
      @change="onGlobalDateChange">
      <view class="global-date-selector">
        <text class="cuIcon-calendar"></text>
        <text class="date-text">{{ globalYear }}/{{ formatMonth(globalMonth) }}</text>
        <text class="cuIcon-unfold"></text>
      </view>
    </picker>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 账单总览 -->
      <view class="stats-card">
        <view class="stats-header">
          <view class="section-title">账单总览</view>
        </view>
        
        <view class="tabs">
          <view class="tab" 
            :class="{ active: currentTab === 'expense' }"
            @click="switchTab('expense')">月支出</view>
          <view class="tab" 
            :class="{ active: currentTab === 'income' }"
            @click="switchTab('income')">月收入</view>
          <view class="tab" 
            :class="{ active: currentTab === 'balance' }"
            @click="switchTab('balance')">月结余</view>
        </view>
        
        <view class="overview-value">
          <text class="value">{{ currentTabValue }}</text>
        </view>
      </view>
      
      <!-- 分类统计 -->
      <view class="stats-card">
        <view class="stats-header">
          <view class="section-title">分类统计</view>
          <view class="type-selector">
            <view class="type-button" 
              :class="{ active: statsType === 'income' }"
              @click="switchStatsType('income')">收入</view>
            <view class="type-button" 
              :class="{ active: statsType === 'expense' }"
              @click="switchStatsType('expense')">支出</view>
          </view>
        </view>
        
        <!-- 饼图（简化展示） -->
        <view class="chart-container">
          <view class="pie-chart">
            <view class="pie-center">
              <view class="center-label">总{{ statsType === 'income' ? '收入' : '支出' }}</view>
              <view class="center-value">{{ categoryTotalAmount.toFixed(2) }}</view>
            </view>
          </view>
        </view>
        
        <!-- 分类列表 -->
        <view class="category-list">
          <view class="category-item" 
            v-for="(item, index) in categoryStatistics" 
            :key="index">
            <view class="category-info">
              <view class="category-color" :style="{ backgroundColor: item.color }"></view>
              <text class="category-name">{{ item.categoryName }}</text>
            </view>
            <view class="category-data">
              <text class="category-amount">{{ Number(item.amount || 0).toFixed(2) }}</text>
              <text class="category-percentage">{{ Number(item.percentage || 0).toFixed(1) }}%</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 趋势分析 -->
      <view class="stats-card">
        <view class="stats-header">
          <view class="section-title">趋势分析</view>
        </view>
        
        <!-- 折线图（简化展示） -->
        <view class="trend-chart">
          <view class="trend-item" 
            v-for="(item, index) in trendData" 
            :key="index">
            <view class="trend-bar-group">
              <view class="trend-bar income" 
                :style="{ height: item.incomeHeight + '%' }"></view>
              <view class="trend-bar expense" 
                :style="{ height: item.expenseHeight + '%' }"></view>
            </view>
            <view class="trend-label">{{ item.label }}</view>
          </view>
        </view>
        
        <view class="chart-legend">
          <view class="legend-item">
            <view class="legend-color income"></view>
            <text>收入</text>
          </view>
          <view class="legend-item">
            <view class="legend-color expense"></view>
            <text>支出</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getMonthSummary, getStatistics } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountStatistics',
  data() {
    return {
      // 全局日期（统一使用）
      globalYear: new Date().getFullYear(),
      globalMonth: new Date().getMonth() + 1,
      globalYearMonth: '',
      
      // 当前标签
      currentTab: 'expense', // 'expense', 'income', 'balance'
      
      // 统计类型
      statsType: 'expense', // 'expense', 'income'
      
      // 汇总数据
      summary: {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0
      },
      
      // 分类统计（当前显示的）
      categoryStatistics: [],
      
      // 所有分类统计（包含收入和支出）
      allCategoryStatistics: [],
      
      // 趋势数据
      trendData: [],
      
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
     * 当前标签的值
     */
    currentTabValue() {
      if (this.currentTab === 'expense') {
        return Number(this.summary.totalExpense || 0).toFixed(2)
      } else if (this.currentTab === 'income') {
        return Number(this.summary.totalIncome || 0).toFixed(2)
      } else {
        return Number(this.summary.balance || 0).toFixed(2)
      }
    },
    
    /**
     * 分类总金额
     */
    categoryTotalAmount() {
      return this.categoryStatistics.reduce((sum, item) => {
        const amount = Number(item.amount) || 0
        return sum + amount
      }, 0)
    }
  },
  
  onLoad() {
    // 初始化全局日期选择器的值
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    this.globalYearMonth = `${year}-${month}`
    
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
     * 加载数据（统一使用全局日期加载所有模块数据）
     */
    async loadData() {
      try {
        this.loading = true
        
        const params = {
          year: this.globalYear,
          month: this.globalMonth
        }
        
        // 并行加载数据
        const [summaryRes, statisticsRes] = await Promise.all([
          getMonthSummary(params),
          getStatistics(params)
        ])
        
        console.log('账单总览数据:', summaryRes)
        console.log('统计数据:', statisticsRes)
        
        // 更新汇总数据（优先使用 summaryRes，如果没有则使用 statisticsRes）
        if (summaryRes.code === 200 && summaryRes.data) {
          this.summary = {
            totalIncome: Number(summaryRes.data.totalIncome) || 0,
            totalExpense: Number(summaryRes.data.totalExpense) || 0,
            balance: Number(summaryRes.data.balance) || 0
          }
          console.log('使用summaryRes数据:', this.summary)
        } else if (statisticsRes.code === 200 && statisticsRes.data) {
          // 如果 summaryRes 没有数据，使用 statisticsRes 的汇总数据
          this.summary = {
            totalIncome: Number(statisticsRes.data.totalIncome) || 0,
            totalExpense: Number(statisticsRes.data.totalExpense) || 0,
            balance: Number(statisticsRes.data.balance) || 0
          }
          console.log('使用statisticsRes数据:', this.summary)
        } else {
          // 如果都没有数据，设置默认值
          this.summary = {
            totalIncome: 0,
            totalExpense: 0,
            balance: 0
          }
          console.log('使用默认值:', this.summary)
        }
        
        // 更新完整的统计数据
        if (statisticsRes.code === 200 && statisticsRes.data) {
          // 存储完整的分类统计数据
          this.allCategoryStatistics = statisticsRes.data.categoryList || []
          
          // 根据当前选择的类型筛选分类统计
          this.updateCategoryStatistics()
          
          // 更新趋势数据
          const trendList = statisticsRes.data.trendList || []
          const maxAmount = Math.max(
            ...trendList.map(item => Math.max(Number(item.income) || 0, Number(item.expense) || 0)),
            1
          )
          
          this.trendData = trendList.slice(0, 7).map(item => {
            const income = Number(item.income) || 0
            const expense = Number(item.expense) || 0
            return {
              label: this.formatTrendLabel(item.date),
              income: income,
              expense: expense,
              incomeHeight: maxAmount > 0 ? (income / maxAmount * 100) : 0,
              expenseHeight: maxAmount > 0 ? (expense / maxAmount * 100) : 0
            }
          })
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
     * 格式化趋势标签
     */
    formatTrendLabel(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}/${date.getDate()}`
    },
    
    /**
     * 全局日期选择变化（影响所有模块）
     */
    onGlobalDateChange(e) {
      const [year, month] = e.detail.value.split('-')
      this.globalYear = parseInt(year)
      this.globalMonth = parseInt(month)
      this.globalYearMonth = e.detail.value
      
      // 重新加载所有数据
      this.loadData()
    },
    
    /**
     * 切换标签
     */
    switchTab(tab) {
      this.currentTab = tab
    },
    
    /**
     * 更新分类统计（根据当前选择的类型筛选）
     */
    updateCategoryStatistics() {
      const filteredCategories = this.allCategoryStatistics.filter(item => item.recordType === this.statsType)
      this.categoryStatistics = filteredCategories.map((item, index) => ({
        ...item,
        amount: Number(item.amount) || 0,
        percentage: Number(item.percentage) || 0,
        color: this.categoryColors[index % this.categoryColors.length]
      }))
    },
    
    /**
     * 切换统计类型
     */
    switchStatsType(type) {
      this.statsType = type
      // 从已加载的数据中筛选
      this.updateCategoryStatistics()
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
  .date-picker-button {
    font-size: 40rpx;
    width: 60rpx;
  }
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
    flex: 1;
  }
}

.global-date-selector {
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
  
  .date-text {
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

.stats-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.stats-header {
  background-color: $warm-color;
  color: white;
  padding: 30rpx 40rpx;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
}


.tabs {
  display: flex;
  padding: 20rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.tab {
  padding: 16rpx 32rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  margin-right: 20rpx;
  background-color: transparent;
  color: $text-color;
  transition: all 0.2s ease;
  
  &.active {
    background-color: $warm-color;
    color: white;
  }
}

.overview-value {
  padding: 40rpx;
  text-align: center;
  
  .value {
    font-size: 56rpx;
    font-weight: bold;
    color: $warm-color;
  }
}

.type-selector {
  display: flex;
  gap: 16rpx;
}

.type-button {
  padding: 12rpx 32rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  background-color: rgba(255, 255, 255, 0.5);
  color: white;
  transition: all 0.2s ease;
  
  &.active {
    background-color: white;
    color: $warm-color;
  }
}

.chart-container {
  height: 400rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.pie-chart {
  width: 300rpx;
  height: 300rpx;
  border-radius: 50%;
  background: conic-gradient(
    #ff9500 0% 35%, 
    #ffb340 35% 60%, 
    #ffc773 60% 80%, 
    #ffdb9e 80% 100%
  );
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pie-center {
  width: 180rpx;
  height: 180rpx;
  background-color: white;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.center-label {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
  margin-bottom: 8rpx;
}

.center-value {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-color;
}

.category-list {
  padding: 30rpx 40rpx;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  
  &:last-child {
    border-bottom: none;
  }
}

.category-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.category-color {
  width: 24rpx;
  height: 24rpx;
  border-radius: 4rpx;
}

.category-name {
  font-size: 28rpx;
  color: $text-color;
}

.category-data {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.category-amount {
  font-size: 28rpx;
  font-weight: 500;
  color: $text-color;
}

.category-percentage {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
}

.trend-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 300rpx;
  padding: 40rpx;
}

.trend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.trend-bar-group {
  display: flex;
  align-items: flex-end;
  gap: 8rpx;
  height: 200rpx;
  margin-bottom: 16rpx;
}

.trend-bar {
  width: 20rpx;
  border-radius: 10rpx 10rpx 0 0;
  min-height: 10rpx;
  
  &.income {
    background-color: #34c759;
  }
  
  &.expense {
    background-color: #ff3b30;
  }
}

.trend-label {
  font-size: 20rpx;
  color: rgba(91, 58, 29, 0.7);
}

.chart-legend {
  display: flex;
  justify-content: center;
  padding: 0 40rpx 40rpx;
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
  
  &.income {
    background-color: #34c759;
  }
  
  &.expense {
    background-color: #ff3b30;
  }
}
</style>

