<!--
/**
 * @description 数据报表页面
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
      <view class="title">数据报表</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 年份选择器 -->
    <picker
      mode="date"
      fields="year"
      :value="currentYear + '-01'"
      @change="onYearChange">
      <view class="year-selector-picker">
        <text class="cuIcon-calendar"></text>
        <text class="year-display">{{ currentYear }}年</text>
        <text class="cuIcon-unfold"></text>
      </view>
    </picker>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 年度报表 -->
      <view class="report-card">
        <view class="report-header">
          <view class="report-title">年度报表</view>
        </view>
        
        <!-- 表格头部 -->
        <view class="table-header">
          <view class="table-cell time">时间</view>
          <view class="table-cell">收入</view>
          <view class="table-cell">支出</view>
          <view class="table-cell">结余</view>
        </view>
        
        <!-- 总计行 -->
        <view class="table-row row-total">
          <view class="table-cell time">总计</view>
          <view class="table-cell income-value">{{ Number(yearTotal.totalIncome || 0).toFixed(2) }}</view>
          <view class="table-cell expense-value">{{ Number(yearTotal.totalExpense || 0).toFixed(2) }}</view>
          <view class="table-cell balance-value">{{ Number(yearTotal.balance || 0).toFixed(2) }}</view>
        </view>
        
        <!-- 月度数据 -->
        <view class="table-row" 
          v-for="month in monthlyData" 
          :key="month.month"
          @click="goToMonthDetail(month.month)">
          <view class="table-cell time">{{ month.month }}月</view>
          <view class="table-cell income-value">{{ Number(month.income || 0).toFixed(2) }}</view>
          <view class="table-cell expense-value">{{ Number(month.expense || 0).toFixed(2) }}</view>
          <view class="table-cell balance-value">{{ Number(month.balance || 0).toFixed(2) }}</view>
        </view>
      </view>
      
      <!-- 分类汇总 -->
      <view class="report-card">
        <view class="report-header">
          <view class="report-title">分类汇总（{{ currentYear }}年）</view>
        </view>
        
        <!-- 收入/支出切换 -->
        <view class="type-tabs">
          <view class="type-tab" 
            :class="{ active: reportType === 'income' }"
            @click="switchType('income')">收入</view>
          <view class="type-tab" 
            :class="{ active: reportType === 'expense' }"
            @click="switchType('expense')">支出</view>
        </view>
        
        <!-- 分类列表 -->
        <view class="category-list">
          <view class="category-row" 
            v-for="(category, index) in categoryData" 
            :key="index">
            <view class="category-info">
              <view class="category-rank">{{ index + 1 }}</view>
              <view class="category-name">{{ category.categoryName }}</view>
            </view>
            <view class="category-amount" 
              :class="{ 'income-value': reportType === 'income', 'expense-value': reportType === 'expense' }">
              {{ Number(category.amount || 0).toFixed(2) }}
            </view>
          </view>
          
          <view class="empty-hint" v-if="categoryData.length === 0">
            <text class="cuIcon-info"></text>
            暂无数据
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getYearReport, getYearCategoryStatistics } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountReport',
  data() {
    return {
      // 当前年份
      currentYear: new Date().getFullYear(),
      
      // 报表类型
      reportType: 'expense', // 'income', 'expense'
      
      // 月度数据
      monthlyData: [],
      
      // 年度总计
      yearTotal: {
        totalIncome: 0,
        totalExpense: 0,
        balance: 0
      },
      
      // 分类数据
      categoryData: [],
      
      // 加载状态
      loading: false
    }
  },
  
  onLoad() {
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
        
        // 并行加载数据
        await Promise.all([
          this.loadYearReport(),
          this.loadCategoryReport()
        ])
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
     * 加载年度报表
     */
    async loadYearReport() {
      try {
        // 初始化12个月的数据
        const months = Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          income: 0,
          expense: 0,
          balance: 0
        }))
        
        // 使用新的年度报表接口，一次性获取12个月的数据
        const res = await getYearReport({
          year: this.currentYear
        })
        
        if (res.code === 200 && res.data) {
          // 更新有数据的月份
          res.data.forEach(summary => {
            const monthIndex = summary.summaryMonth - 1
            if (monthIndex >= 0 && monthIndex < 12) {
              months[monthIndex] = {
                month: summary.summaryMonth,
                income: Number(summary.totalIncome) || 0,
                expense: Number(summary.totalExpense) || 0,
                balance: Number(summary.balance) || 0
              }
            }
          })
          
          // 计算年度总计
          this.yearTotal = {
            totalIncome: months.reduce((sum, m) => sum + (Number(m.income) || 0), 0),
            totalExpense: months.reduce((sum, m) => sum + (Number(m.expense) || 0), 0),
            balance: months.reduce((sum, m) => sum + (Number(m.balance) || 0), 0)
          }
        }
        
        this.monthlyData = months
      } catch (error) {
        console.error('加载年度报表失败：', error)
        this.monthlyData = Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          income: 0,
          expense: 0,
          balance: 0
        }))
      }
    },
    
    /**
     * 加载分类报表（年度汇总）
     */
    async loadCategoryReport() {
      try {
        // 使用新的年度分类汇总接口，一次性获取年度数据
        const res = await getYearCategoryStatistics({
          year: this.currentYear,
          recordType: this.reportType
        })
        
        if (res.code === 200 && res.data) {
          // 只显示前10名
          this.categoryData = res.data
            .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
            .slice(0, 10)
        } else {
          this.categoryData = []
        }
      } catch (error) {
        console.error('加载分类报表失败：', error)
        this.categoryData = []
      }
    },
    
    /**
     * 年份选择器变化
     */
    onYearChange(e) {
      const selectedDate = e.detail.value
      this.currentYear = parseInt(selectedDate.split('-')[0])
      this.loadData()
    },
    
    /**
     * 切换报表类型
     */
    switchType(type) {
      this.reportType = type
      this.loadCategoryReport()
    },
    
    /**
     * 跳转到月度详情
     */
    goToMonthDetail(month) {
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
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

.year-selector-picker {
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
  
  .year-display {
    font-size: 36rpx;
  }
  
  .cuIcon-unfold {
    font-size: 28rpx;
  }
}

.content-container {
  height: calc(100vh - 188rpx);
  padding: 0 20rpx 40rpx;
  overflow-y: auto;
}

.report-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.report-header {
  background-color: $warm-color;
  color: white;
  padding: 30rpx 40rpx;
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.report-title {
  font-size: 32rpx;
  font-weight: 600;
}

.table-header {
  display: flex;
  align-items: center;
  padding: 24rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  font-size: 28rpx;
  font-weight: 500;
  color: $text-color;
  background-color: rgba(255, 149, 0, 0.05);
}

.table-cell {
  flex: 1;
  text-align: center;
  
  &.time {
    text-align: left;
    flex: 1.5;
  }
}

.table-row {
  display: flex;
  align-items: center;
  padding: 24rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
  font-size: 28rpx;
  transition: background-color 0.2s ease;
  
  &:active {
    background-color: rgba(255, 149, 0, 0.03);
  }
  
  &:last-child {
    border-bottom: none;
  }
  
  &.row-total {
    font-weight: 500;
    background-color: rgba(255, 149, 0, 0.08);
  }
}

.income-value {
  color: #34c759;
}

.expense-value {
  color: #ff3b30;
}

.balance-value {
  color: $warm-color;
}

.type-tabs {
  display: flex;
  padding: 20rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  gap: 20rpx;
}

.type-tab {
  padding: 16rpx 32rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  background-color: transparent;
  color: $text-color;
  transition: all 0.2s ease;
  
  &.active {
    background-color: $warm-color;
    color: white;
  }
}

.category-list {
  padding: 20rpx 40rpx;
}

.category-row {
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
  gap: 20rpx;
}

.category-rank {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: rgba(255, 149, 0, 0.1);
  color: $warm-color;
  font-size: 24rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-name {
  font-size: 28rpx;
  color: $text-color;
}

.category-amount {
  font-size: 28rpx;
  font-weight: 500;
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
</style>

