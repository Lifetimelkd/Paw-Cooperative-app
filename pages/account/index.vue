<!--
/**
 * @description 记账主页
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
      <view class="title">记账</view>
      <view class="nav-buttons">
        <view class="filter-button" @click="showFilterPanel = true">
          <text class="cuIcon-filter"></text>
        </view>
        <view class="options-button">
          <text class="cuIcon-more"></text>
        </view>
      </view>
    </view>
    
    <!-- 月份选择器 -->
    <picker
      mode="date"
      fields="month"
      :value="currentYearMonth"
      @change="onMonthChange">
      <view class="month-selector">
        <text class="cuIcon-calendar"></text>
        <text class="month-display">{{ currentYear }}/{{ formatMonth(currentMonth) }}</text>
        <text class="cuIcon-unfold"></text>
      </view>
    </picker>
    
    <!-- 收支切换 -->
    <view class="summary-tabs">
      <view class="tab" 
        :class="{ active: currentTab === 'expense' }"
        @click="switchTab('expense')">支出</view>
      <view class="tab" 
        :class="{ active: currentTab === 'income' }"
        @click="switchTab('income')">收入</view>
    </view>
    
    <!-- 金额显示 -->
    <view class="summary-values">
      <view class="summary-value">
        <view class="value">{{ currentTab === 'expense' ? summary.totalExpense : summary.totalIncome }}</view>
      </view>
      <view class="summary-value">
        <view class="value">{{ summary.balance }}</view>
      </view>
    </view>
    
    <!-- 功能菜单 -->
    <view class="feature-menu">
      <view class="feature-item" @click="goToAssets">
        <view class="feature-icon assets">
          <text class="cuIcon-pay"></text>
        </view>
        <view class="feature-label">资产</view>
      </view>
      <view class="feature-item" @click="goToStatistics">
        <view class="feature-icon statistics">
          <text class="cuIcon-rank"></text>
        </view>
        <view class="feature-label">统计</view>
      </view>
      <view class="feature-item" @click="goToBudget">
        <view class="feature-icon budget">
          <text class="cuIcon-moneybag"></text>
        </view>
        <view class="feature-label">预算</view>
      </view>
      <view class="feature-item" @click="goToReport">
        <view class="feature-icon report">
          <text class="cuIcon-form"></text>
        </view>
        <view class="feature-label">报表</view>
      </view>
    </view>
    
    <scroll-view class="content-container" scroll-y @scrolltolower="loadMore">
      <!-- 记账记录列表 -->
      <view class="record-list" v-if="recordList.length > 0">
        <view class="record-group" v-for="(group, index) in groupedRecords" :key="index">
          <view class="group-header">
            <view class="group-date">{{ group.date }}</view>
            <view class="group-amount" :style="{ color: Number(group.totalAmount || 0) >= 0 ? '#34c759' : '#ff3b30' }">
              {{ Number(group.totalAmount || 0) >= 0 ? '+' : '' }}{{ Number(group.totalAmount || 0).toFixed(2) }}
            </view>
          </view>
          
          <view class="record-item" 
            v-for="record in group.records" 
            :key="record.recordId"
            @click="goToRecordDetail(record.recordId)">
            <view class="record-icon" :style="record.iconStyle">
              <text class="icon-text">{{ getCategoryEmoji(record.categoryName) }}</text>
            </view>
            <view class="record-info">
              <view class="record-category">{{ record.categoryName }}</view>
              <view class="record-wallet" v-if="record.walletName">
                <text class="cuIcon-wallet"></text>
                {{ record.walletName }}
              </view>
            </view>
            <view class="record-amount" :class="{ expense: record.recordType === 'expense', income: record.recordType === 'income' }">
              {{ record.recordType === 'expense' ? '-' : '+' }}{{ Number(record.amount || 0).toFixed(2) }}
            </view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else-if="!loading">
        <view class="empty-icon">
          <text class="cuIcon-deliver"></text>
        </view>
        <view class="empty-text">暂无记账数据</view>
      </view>
      
      <!-- 加载提示 -->
      <view class="loading-more" v-if="loading">
        <text class="cuIcon-loading2 loading-icon"></text>
        <text>加载中...</text>
      </view>
    </scroll-view>
    
    <!-- 浮动按钮 -->
    <view class="add-button" @click="goToAdd">
      <text class="cuIcon-add"></text>
    </view>
    
    <!-- 筛选面板 -->
    <view class="filter-mask" v-if="showFilterPanel" @click="showFilterPanel = false"></view>
    <view class="filter-panel" :class="{ show: showFilterPanel }">
      <view class="filter-header">
        <view class="filter-title">筛选</view>
        <view class="filter-close" @click="showFilterPanel = false">
          <text class="cuIcon-close"></text>
        </view>
      </view>
      
      <view class="filter-content">
        <!-- 分类筛选 -->
        <view class="filter-section">
          <view class="filter-label">分类</view>
          <view class="filter-chips">
            <view 
              class="filter-chip" 
              :class="{ active: filterCategoryId === null }"
              @click="selectCategory(null)">
              全部
            </view>
            <view 
              class="filter-chip" 
              v-for="category in categoryList" 
              :key="category.categoryId"
              :class="{ active: filterCategoryId === category.categoryId }"
              @click="selectCategory(category.categoryId)">
              {{ category.categoryName }}
            </view>
          </view>
        </view>
        
        <!-- 账户筛选 -->
        <view class="filter-section">
          <view class="filter-label">账户</view>
          <view class="filter-chips">
            <view 
              class="filter-chip" 
              :class="{ active: filterWalletId === null }"
              @click="selectWallet(null)">
              全部
            </view>
            <view 
              class="filter-chip" 
              v-for="wallet in walletList" 
              :key="wallet.walletId"
              :class="{ active: filterWalletId === wallet.walletId }"
              @click="selectWallet(wallet.walletId)">
              {{ wallet.walletName }}
            </view>
          </view>
        </view>
      </view>
      
      <view class="filter-footer">
        <view class="filter-reset" @click="resetFilter">重置</view>
        <view class="filter-confirm" @click="applyFilter">确定</view>
      </view>
    </view>
  </view>
</template>

<script>
import { getRecordList, getMonthSummary, getCategoryList, getWalletList } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountIndex',
  data() {
    return {
      // 当前标签页
      currentTab: 'expense', // 'expense' 或 'income'
      
      // 日期相关
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth() + 1,
      currentYearMonth: '',
      
      // 汇总数据
      summary: {
        totalIncome: '0.00',
        totalExpense: '0.00',
        balance: '0.00'
      },
      
      // 记账记录列表
      recordList: [],
      
      // 分页
      pageNum: 1,
      pageSize: 20,
      total: 0,
      finished: false,
      
      // 加载状态
      loading: false,
      
      // 筛选相关
      showFilterPanel: false,
      filterCategoryId: null,
      filterWalletId: null,
      categoryList: [],
      walletList: []
    }
  },
  
  computed: {
    /**
     * 按日期分组的记录
     */
    groupedRecords() {
      const groups = {}
      
      this.recordList.forEach(record => {
        const dateKey = record.recordDate
        if (!groups[dateKey]) {
          groups[dateKey] = {
            date: this.formatGroupDate(dateKey),
            records: [],
            totalAmount: 0
          }
        }
        
        groups[dateKey].records.push(record)
        
        // 计算当天总金额（收入为正，支出为负）
        const amount = Number(record.amount) || 0
        groups[dateKey].totalAmount += record.recordType === 'income' ? amount : -amount
      })
      
      // 转换为数组并排序
      return Object.keys(groups)
        .sort((a, b) => new Date(b) - new Date(a))
        .map(key => groups[key])
    }
  },
  
  onLoad() {
    try {
      console.log('记账主页 onLoad 开始')
      this.currentYearMonth = `${this.currentYear}-${String(this.currentMonth).padStart(2, '0')}`
      this.loadFilterData()
      this.loadData()
      console.log('记账主页 onLoad 完成')
    } catch (error) {
      console.error('记账主页 onLoad 错误:', error)
    }
  },
  
  onShow() {
    try {
      console.log('记账主页 onShow')
      // 不在 onShow 时刷新，避免重复加载
      // this.refreshData()
    } catch (error) {
      console.error('记账主页 onShow 错误:', error)
    }
  },
  
  onPullDownRefresh() {
    this.refreshData().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 切换标签页
     */
    switchTab(tab) {
      this.currentTab = tab
      // 切换标签时重置筛选并重新加载分类数据
      this.resetFilter()
      this.loadFilterData()
      this.refreshData()
    },
    
    /**
     * 月份选择变化
     */
    onMonthChange(e) {
      const [year, month] = e.detail.value.split('-')
      this.currentYear = parseInt(year)
      this.currentMonth = parseInt(month)
      this.currentYearMonth = e.detail.value
      this.refreshData()
    },
    
    /**
     * 刷新数据
     */
    async refreshData() {
      this.pageNum = 1
      this.finished = false
      this.recordList = []
      await this.loadData()
    },
    
    /**
     * 加载数据
     */
    async loadData() {
      if (this.loading || this.finished) return
      
      try {
        this.loading = true
        
        // 构建查询参数
        const queryParams = {
          pageNum: this.pageNum,
          pageSize: this.pageSize,
          recordType: this.currentTab,
          year: this.currentYear,
          month: this.currentMonth
        }
        
        // 添加筛选参数
        if (this.filterCategoryId) {
          queryParams.categoryId = this.filterCategoryId
        }
        if (this.filterWalletId) {
          queryParams.walletId = this.filterWalletId
        }
        
        // 并行加载汇总数据和记录列表
        const [summaryRes, recordsRes] = await Promise.all([
          getMonthSummary({
            year: this.currentYear,
            month: this.currentMonth
          }),
          getRecordList(queryParams)
        ])
        
        // 更新汇总数据
        if (summaryRes.code === 200 && summaryRes.data) {
          this.summary = {
            totalIncome: Number(summaryRes.data.totalIncome || 0).toFixed(2),
            totalExpense: Number(summaryRes.data.totalExpense || 0).toFixed(2),
            balance: Number(summaryRes.data.balance || 0).toFixed(2)
          }
        }
        
        // 更新记录列表
        if (recordsRes.code === 200) {
          const records = recordsRes.rows || []
          
          // 为每条记录添加样式相关属性
          records.forEach(record => {
            record.iconStyle = this.getIconStyle(record.recordType)
          })
          
          this.recordList = [...this.recordList, ...records]
          this.total = recordsRes.total || 0
          
          if (records.length < this.pageSize) {
            this.finished = true
          }
        }
      } catch (error) {
        console.error('加载数据失败：', error)
        // 设置默认值
        this.summary = {
          totalIncome: '0.00',
          totalExpense: '0.00',
          balance: '0.00'
        }
        if (this.pageNum === 1) {
          this.recordList = []
        }
        this.finished = true
        
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 加载更多
     */
    loadMore() {
      if (!this.finished && !this.loading) {
        this.pageNum++
        this.loadData()
      }
    },
    
    /**
     * 获取图标样式
     */
    getIconStyle(recordType) {
      const color = recordType === 'income' ? '#4096ff' : '#ff9500'
      return {
        backgroundColor: `${color}15`,
        color: color
      }
    },
    
    /**
     * 格式化月份
     */
    formatMonth(month) {
      return String(month).padStart(2, '0')
    },
    
    /**
     * 格式化分组日期
     */
    formatGroupDate(dateStr) {
      const date = new Date(dateStr)
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)
      
      if (date.toDateString() === today.toDateString()) {
        return '今天'
      } else if (date.toDateString() === yesterday.toDateString()) {
        return '昨天'
      } else {
        const month = date.getMonth() + 1
        const day = date.getDate()
        return `${month}月${day}日`
      }
    },
    
    /**
     * 跳转到记录详情
     */
    goToRecordDetail(recordId) {
      uni.navigateTo({
        url: `/pages/account/record-detail?id=${recordId}`
      })
    },
    
    /**
     * 跳转到添加记账
     */
    goToAdd() {
      uni.navigateTo({
        url: '/pages/account/add'
      })
    },
    
    /**
     * 跳转到资产
     */
    goToAssets() {
      uni.navigateTo({
        url: '/pages/account/assets'
      })
    },
    
    /**
     * 跳转到统计
     */
    goToStatistics() {
      uni.navigateTo({
        url: '/pages/account/statistics'
      })
    },
    
    /**
     * 跳转到预算
     */
    goToBudget() {
      uni.navigateTo({
        url: '/pages/account/budget'
      })
    },
    
    /**
     * 跳转到报表
     */
    goToReport() {
      uni.navigateTo({
        url: '/pages/account/report'
      })
    },
    
    /**
     * 获取分类Emoji图标
     */
    getCategoryEmoji(categoryName) {
      const emojiMap = {
        // 收入分类
        '工资': '💰',
        '理财': '💹',
        '红包': '🧧',
        '转账': '💸',
        '兼职': '🛠',
        '奖金': '🏆',
        '投资': '📈',
        '其他': '💵',
        // 支出分类
        '餐饮': '🍽',
        '购物': '🛍',
        '交通': '🚗',
        '住房': '🏠',
        '旅行': '✈️',
        '医疗': '💊',
        '学习': '📚',
        '娱乐': '🎮',
        '还款': '💳',
        '教育': '📖',
        '通讯': '📱'
      }
      return emojiMap[categoryName] || '📌'
    },
    
    /**
     * 加载筛选数据（分类和账户）
     */
    async loadFilterData() {
      try {
        const [categoryRes, walletRes] = await Promise.all([
          getCategoryList({ 
            status: '0',
            categoryType: this.currentTab
          }),
          getWalletList({ status: '0' })
        ])
        
        if (categoryRes.code === 200) {
          this.categoryList = categoryRes.rows || []
        }
        
        if (walletRes.code === 200) {
          this.walletList = walletRes.rows || []
        }
      } catch (error) {
        console.error('加载筛选数据失败：', error)
      }
    },
    
    /**
     * 选择分类
     */
    selectCategory(categoryId) {
      this.filterCategoryId = categoryId
    },
    
    /**
     * 选择账户
     */
    selectWallet(walletId) {
      this.filterWalletId = walletId
    },
    
    /**
     * 重置筛选
     */
    resetFilter() {
      this.filterCategoryId = null
      this.filterWalletId = null
    },
    
    /**
     * 应用筛选
     */
    applyFilter() {
      this.showFilterPanel = false
      this.refreshData()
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
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
    flex: 1;
  }
  
  .nav-buttons {
    display: flex;
    align-items: center;
    gap: 24rpx;
  }
  
  .filter-button,
  .options-button {
    font-size: 40rpx;
    width: 60rpx;
    text-align: center;
    
    &:active {
      opacity: 0.7;
    }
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

.summary-tabs {
  display: flex;
  background-color: $warm-color;
  padding: 0 40rpx;
}

.tab {
  color: rgba(255, 255, 255, 0.7);
  padding: 20rpx 0;
  width: 50%;
  text-align: center;
  font-size: 32rpx;
  border-bottom: 6rpx solid transparent;
  transition: all 0.3s ease;
  
  &.active {
    color: white;
    border-bottom-color: white;
    font-weight: 500;
  }
}

.summary-values {
  display: flex;
  background-color: $warm-color;
  color: white;
  padding: 20rpx 40rpx 40rpx;
  justify-content: space-around;
}

.summary-value {
  text-align: center;
}

.value {
  font-size: 56rpx;
  font-weight: bold;
}

.feature-menu {
  display: flex;
  justify-content: space-around;
  padding: 40rpx;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 30rpx 20rpx;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.feature-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: white;
  background-color: $warm-color;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(0.95);
  }
}

.feature-label {
  font-size: 28rpx;
  color: $text-color;
}

.content-container {
  height: calc(100vh - 550rpx);
  padding: 0 20rpx 40rpx;
}

.record-list {
  padding-bottom: 100rpx;
}

.record-group {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-bottom: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}

.group-date {
  font-size: 32rpx;
  font-weight: 600;
  color: $text-color;
}

.group-amount {
  font-size: 32rpx;
  font-weight: 600;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  transition: background-color 0.2s ease;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background-color: rgba(255, 255, 255, 0.5);
  }
}

.record-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 32rpx;
  
  .icon-text {
    font-size: 44rpx;
    line-height: 1;
  }
}

.record-info {
  flex: 1;
}

.record-category {
  font-size: 32rpx;
  font-weight: 500;
  color: $text-color;
  margin-bottom: 8rpx;
}

.record-wallet {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.record-amount {
  font-size: 36rpx;
  font-weight: 600;
  
  &.expense {
    color: #ff3b30;
  }
  
  &.income {
    color: #34c759;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 48rpx;
  text-align: center;
  
  .empty-icon {
    font-size: 128rpx;
    color: #9CA3AF;
    margin-bottom: 32rpx;
  }
  
  .empty-text {
    font-size: 32rpx;
    color: #6B7280;
  }
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  font-size: 28rpx;
  color: #9CA3AF;
  
  .loading-icon {
    margin-right: 16rpx;
    animation: rotate 1s linear infinite;
  }
}

.add-button {
  position: fixed;
  bottom: 180rpx;
  right: 40rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $warm-color, $warm-color-light);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
  z-index: 101;
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(0.95);
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 筛选面板样式
.filter-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.filter-panel {
  position: fixed;
  right: -600rpx;
  top: 0;
  bottom: 0;
  width: 600rpx;
  background-color: white;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  transition: right 0.3s ease;
  
  &.show {
    right: 0;
  }
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  background-color: $warm-color;
  color: white;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.filter-title {
  font-size: 36rpx;
  font-weight: 600;
}

.filter-close {
  font-size: 40rpx;
  padding: 10rpx;
  
  &:active {
    opacity: 0.7;
  }
}

.filter-content {
  flex: 1;
  overflow-y: auto;
  padding: 40rpx;
}

.filter-section {
  margin-bottom: 48rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.filter-label {
  font-size: 32rpx;
  font-weight: 600;
  color: $text-color;
  margin-bottom: 24rpx;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.filter-chip {
  padding: 16rpx 32rpx;
  border-radius: 40rpx;
  background-color: #f5f5f5;
  color: $text-color;
  font-size: 28rpx;
  transition: all 0.2s ease;
  
  &:active {
    opacity: 0.7;
  }
  
  &.active {
    background-color: $warm-color;
    color: white;
  }
}

.filter-footer {
  display: flex;
  padding: 30rpx 40rpx;
  gap: 20rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.filter-reset,
.filter-confirm {
  flex: 1;
  padding: 24rpx;
  border-radius: 16rpx;
  text-align: center;
  font-size: 32rpx;
  font-weight: 500;
  transition: opacity 0.2s ease;
  
  &:active {
    opacity: 0.7;
  }
}

.filter-reset {
  background-color: #f5f5f5;
  color: $text-color;
}

.filter-confirm {
  background-color: $warm-color;
  color: white;
}
</style>

