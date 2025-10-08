<!--
/**
 * @description 待办总览页面 - 计划视图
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
      <view class="title">规划</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 视图切换器 -->
    <view class="view-tab-switcher">
      <view class="view-tab-container">
        <view class="view-tab active">计划</view>
        <view class="view-tab" @click="switchToTodos">任务</view>
      </view>
    </view>
    
    <!-- 日历条 -->
    <scroll-view class="calendar-bar" scroll-x>
      <view class="calendar-day" 
        v-for="(day, index) in weekDays" 
        :key="index"
        :class="{ active: currentDayIndex === index }"
        @click="selectDay(index)">
        <view class="day-name">{{ day.dayName }}</view>
        <view class="day-num">{{ day.dayNum }}</view>
        <view class="today-badge" v-if="day.isToday">今天</view>
      </view>
    </scroll-view>
    
    <!-- 分类卡片网格 -->
    <view class="categories-wrapper">
      <view class="category-card" 
        v-for="category in categoryStatistics" 
        :key="category.categoryId"
        @click="goToCategory(category)">
        <view class="category-title">
          <view class="category-dot" :style="{ backgroundColor: category.categoryColor }"></view>
          {{ category.categoryName }}
        </view>
        <view class="category-info">共{{ category.totalCount }}条清单</view>
        <view class="progress-container">
          <view class="progress-status">
            <view class="badge done">已完成 {{ category.completedCount }}</view>
            <view class="badge pending">未完成 {{ category.uncompletedCount }}</view>
          </view>
          <view class="progress-bar">
            <view class="progress-fill" 
              :class="category.className"
              :style="{ width: category.completionRate }"></view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 浮动按钮 -->
    <view class="floating-buttons">
      <view class="today-button" @click="goToMyDay">
        <text class="cuIcon-calendar"></text>
      </view>
      <view class="add-button" @click="goToAddTask">
        <text class="cuIcon-add"></text>
      </view>
    </view>
  </view>
</template>

<script>
import { getTaskOverview } from '@/api/task'
import { toast } from '@/utils/common'

export default {
  name: 'TaskPlanning',
  data() {
    return {
      // 日历数据
      weekDays: [],
      currentDayIndex: 0,
      
      // 统计数据
      categoryStatistics: [],
      totalCount: 0,
      completedCount: 0,
      uncompletedCount: 0,
      completionRate: '0%',
      
      // 加载状态
      loading: false
    }
  },
  
  onLoad() {
    this.initWeekDays()
    this.loadOverview()
  },
  
  onShow() {
    // 每次显示页面时刷新数据
    this.loadOverview()
  },
  
  onPullDownRefresh() {
    this.loadOverview().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 初始化一周的日期数据
     */
    initWeekDays() {
      const today = new Date()
      const todayDay = today.getDay() || 7 // 周日为0，转为7
      const weekNames = ['一', '二', '三', '四', '五', '六', '日']
      
      // 生成本周的日期
      this.weekDays = []
      for (let i = 1; i <= 7; i++) {
        const diff = i - todayDay
        const date = new Date(today.getTime() + diff * 24 * 60 * 60 * 1000)
        const isToday = diff === 0
        
        this.weekDays.push({
          dayName: weekNames[i - 1],
          dayNum: date.getDate(),
          date: this.formatDate(date),
          isToday: isToday
        })
        
        if (isToday) {
          this.currentDayIndex = i - 1
        }
      }
    },
    
    /**
     * 格式化日期
     */
    formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    
    /**
     * 选择日期
     */
    selectDay(index) {
      this.currentDayIndex = index
      const selectedDate = this.weekDays[index].date
      // 可以根据选择的日期筛选任务
      console.log('选择日期：', selectedDate)
    },
    
    /**
     * 加载总览数据
     */
    async loadOverview() {
      try {
        this.loading = true
        const res = await getTaskOverview()
        
        if (res.code === 200) {
          const data = res.data
          this.totalCount = data.totalCount || 0
          this.completedCount = data.completedCount || 0
          this.uncompletedCount = data.uncompletedCount || 0
          this.completionRate = data.completionRate || '0%'
          this.categoryStatistics = data.categoryStatistics || []
          
          // 确保每个分类都有颜色和类名
          this.categoryStatistics.forEach(category => {
            if (!category.categoryColor) {
              category.categoryColor = this.getCategoryColor(category.categoryName)
            }
            // 添加类名用于样式绑定
            category.className = this.getCategoryClassName(category.categoryName)
          })
        }
      } catch (error) {
        console.error('加载总览数据失败：', error)
        toast('加载失败')
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 获取分类颜色
     */
    getCategoryColor(categoryName) {
      const colorMap = {
        '生活': '#4096ff',
        '工作': '#8f44fd',
        '学习': '#fcbf29',
        '健康': '#34c759',
        '社交': '#ff375f',
        '其他': '#ff9500'
      }
      return colorMap[categoryName] || '#ff9500'
    },
    
    /**
     * 获取分类类名
     */
    getCategoryClassName(categoryName) {
      const classMap = {
        '生活': 'life',
        '工作': 'work',
        '学习': 'study',
        '健康': 'health',
        '社交': 'social',
        '其他': 'other'
      }
      return classMap[categoryName] || 'other'
    },
    
    /**
     * 切换到任务视图
     */
    switchToTodos() {
      uni.navigateTo({
        url: '/pages/task/todos'
      })
    },
    
    /**
     * 跳转到分类详情
     */
    goToCategory(category) {
      uni.navigateTo({
        url: `/pages/task/todos?categoryId=${category.categoryId}&categoryName=${category.categoryName}`
      })
    },
    
    /**
     * 跳转到我的一天
     */
    goToMyDay() {
      uni.navigateTo({
        url: '/pages/task/my-day'
      })
    },
    
    /**
     * 跳转到添加任务
     */
    goToAddTask() {
      uni.navigateTo({
        url: '/pages/task/add'
      })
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
  padding-bottom: 160rpx;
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
  }
  
  .options-button {
    font-size: 40rpx;
  }
}

.view-tab-switcher {
  background-color: $warm-color;
  display: flex;
  justify-content: center;
  padding: 20rpx 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.view-tab-container {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50rpx;
  padding: 8rpx;
  display: inline-flex;
}

.view-tab {
  padding: 16rpx 48rpx;
  border-radius: 40rpx;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  transition: all 0.3s ease;
  font-size: 28rpx;
  
  &.active {
    background: white;
    color: $warm-color;
  }
}

.calendar-bar {
  display: flex;
  padding: 40rpx 20rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  background-color: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20rpx);
  white-space: nowrap;
}

.calendar-day {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  min-width: 120rpx;
  padding: 20rpx 0;
  border-radius: 30rpx;
  margin: 0 10rpx;
  transition: all 0.3s ease;
  
  &.active {
    background-color: $blue-color;
    color: white;
  }
  
  .day-num {
    font-size: 48rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
  }
  
  .day-name {
    font-size: 28rpx;
  }
  
  .today-badge {
    background-color: $warm-color;
    color: white;
    font-size: 24rpx;
    padding: 4rpx 16rpx;
    border-radius: 20rpx;
    margin-top: 10rpx;
  }
}

.categories-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30rpx;
  padding: 40rpx;
}

.category-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 40rpx;
  padding: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  min-height: 360rpx;
  
  &:active {
    transform: translateY(-4rpx);
    box-shadow: 0 24rpx 50rpx rgba(255, 149, 0, 0.15);
  }
}

.category-title {
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
}

.category-dot {
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  margin-right: 16rpx;
}

.category-info {
  font-size: 28rpx;
  color: rgba(0, 0, 0, 0.6);
  margin-bottom: 16rpx;
}

.progress-container {
  margin-top: auto;
}

.progress-status {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
  font-size: 24rpx;
}

.badge {
  display: inline-block;
  padding: 8rpx 20rpx;
  border-radius: 24rpx;
  font-size: 24rpx;
  
  &.done {
    background-color: rgba(52, 199, 89, 0.15);
    color: #34c759;
  }
  
  &.pending {
    background-color: rgba(255, 55, 95, 0.15);
    color: #ff375f;
  }
}

.progress-bar {
  height: 12rpx;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 6rpx;
  
  &.life {
    background-color: $blue-color;
  }
  
  &.work {
    background-color: $purple-color;
  }
  
  &.study {
    background-color: $yellow-color;
  }
  
  &.health {
    background-color: $green-color;
  }
  
  &.social {
    background-color: $red-color;
  }
  
  &.other {
    background-color: $warm-color;
  }
}

.floating-buttons {
  position: fixed;
  bottom: 180rpx;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 40rpx;
  z-index: 101;
}

.today-button,
.add-button {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 48rpx;
  box-shadow: 0 10rpx 30rpx rgba(255, 149, 0, 0.3);
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(0.95);
  }
}

.today-button {
  background-color: $blue-color;
}

.add-button {
  background-color: $warm-color;
}
</style>

