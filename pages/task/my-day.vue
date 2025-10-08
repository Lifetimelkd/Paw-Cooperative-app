<!--
/**
 * @description 我的一天页面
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
      <view class="header-title">
        <view class="title">我的一天</view>
        <view class="options">
          <text class="cuIcon-more"></text>
        </view>
      </view>
      
      <!-- 标签导航 -->
      <view class="tab-bar">
        <view class="tab" 
          :class="{ active: currentView === 'day' }"
          @click="switchView('day')">日</view>
        <view class="tab" 
          :class="{ active: currentView === 'week' }"
          @click="switchView('week')">周</view>
        <view class="tab" 
          :class="{ active: currentView === 'month' }"
          @click="switchView('month')">月</view>
        <view class="tab-indicator" :style="indicatorStyle"></view>
      </view>
    </view>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 日期和天气卡片 -->
      <view class="weather-card">
        <view class="date-info">
          <view class="date-text">{{ dateText }}</view>
          <view class="day-name">{{ dayName }}</view>
        </view>
        <view class="weather-mascot">
          <!-- 萨摩耶图标 -->
          <image class="mascot-image" src="/static/images/samoyed.svg" mode="aspectFit"></image>
          <view class="temperature-value">{{ temperature }}°C</view>
        </view>
      </view>
      
      <!-- 励志语 -->
      <view class="message">{{ motivationalQuote }}</view>
      
      <!-- 统计数据 -->
      <view class="stats-container">
        <view class="stat-item">
          <view class="stat-value">{{ statistics.totalCount }}</view>
          <view class="stat-label">总待办</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ statistics.uncompletedCount }}</view>
          <view class="stat-label">待完成</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ statistics.completedCount }}</view>
          <view class="stat-label">已完成</view>
        </view>
        <view class="stat-item">
          <view class="stat-value">{{ statistics.completionRate }}</view>
          <view class="stat-label">完成率</view>
        </view>
      </view>
      
      <!-- 日期选择器 -->
      <view class="date-selector">
        <view class="date-selector-text" @click="showDatePicker = true">
          {{ selectedDateText }}
        </view>
      </view>
      
      <!-- 任务卡片 -->
      <view class="task-cards" v-if="taskGroups.length > 0">
        <view class="task-card" v-for="(group, index) in taskGroups" :key="index">
          <view class="task-header">
            <view class="task-title">{{ group.title }}</view>
            <view class="task-status">
              <view class="status-dot" :class="group.statusDotClass"></view>
              <view class="status-text">{{ group.statusText }}</view>
            </view>
          </view>
          <view class="task-body">
            <view class="task-item" 
              v-for="task in group.tasks" 
              :key="task.taskId"
              @click="goToDetail(task.taskId)">
              <view class="task-checkbox" 
                :class="{ checked: task.completed === 'Y' }"
                @click.stop="toggleComplete(task)">
                <text class="cuIcon-check" v-if="task.completed === 'Y'"></text>
              </view>
              <view class="task-content" :class="{ completed: task.completed === 'Y' }">
                <view class="task-name" :class="{ completed: task.completed === 'Y' }">
                  {{ task.taskTitle }}
                </view>
                <view class="task-meta">
                  <view class="task-category">
                    <text :class="task.categoryIcon" 
                      :style="task.categoryColorStyle"></text>
                    {{ task.categoryName }}
                  </view>
                  <view class="task-time" v-if="task.taskTime">
                    <text class="cuIcon-time"></text>
                    {{ task.taskTime.substring(0, 5) }}
                  </view>
                </view>
              </view>
              <view class="task-priority" :class="task.priorityClass"></view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <text class="cuIcon-calendar empty-icon"></text>
        <view class="empty-text">今天还没有任务</view>
        <view class="empty-hint">点击下方按钮添加新任务</view>
      </view>
    </scroll-view>
    
    <!-- 浮动按钮 -->
    <view class="action-buttons">
      <view class="action-button list-button" @click="goToPlanning">
        <text class="cuIcon-list"></text>
      </view>
      <view class="action-button add-button" @click="goToAddTask">
        <text class="cuIcon-add"></text>
      </view>
    </view>
    
    <!-- 日期选择器弹窗 -->
    <picker
      v-if="showDatePicker"
      mode="date"
      :value="selectedDate"
      @change="onDateChange"
      @cancel="showDatePicker = false">
    </picker>
  </view>
</template>

<script>
import { getTodayTasks, getTasksByDate, getTasksByWeek, getTasksByMonth, completeTask, uncompleteTask } from '@/api/task'
import { toast } from '@/utils/common'

export default {
  name: 'TaskMyDay',
  data() {
    return {
      // 视图模式
      currentView: 'day', // 'day', 'week', 'month'
      indicatorStyle: { left: '31rpx' },
      
      // 日期数据
      selectedDate: this.formatDate(new Date()),
      dateText: '',
      dayName: '',
      selectedDateText: '',
      
      // 天气数据
      temperature: 25,
      
      // 励志语
      motivationalQuote: '明天还不确定，你能确定把握的就是今天。',
      
      // 统计数据
      statistics: {
        totalCount: 0,
        completedCount: 0,
        uncompletedCount: 0,
        completionRate: '0%'
      },
      
      // 任务分组
      taskGroups: [],
      
      // 日期选择器
      showDatePicker: false,
      
      // 加载状态
      loading: false
    }
  },
  
  onLoad() {
    this.initDate()
    this.loadTasks()
  },
  
  onShow() {
    // 每次显示页面时刷新数据
    this.loadTasks()
  },
  
  onPullDownRefresh() {
    this.loadTasks().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 初始化日期
     */
    initDate() {
      const now = new Date()
      this.selectedDate = this.formatDate(now)
      this.updateDateDisplay(now)
    },
    
    /**
     * 更新日期显示
     */
    updateDateDisplay(date) {
      const month = date.getMonth() + 1
      const day = date.getDate()
      this.dateText = `${month}月${day}日`
      
      const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      this.dayName = weekDays[date.getDay()]
      
      this.selectedDateText = `${month}月${day}日`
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
     * 切换视图
     */
    switchView(view) {
      this.currentView = view
      
      // 更新指示器位置
      const positions = {
        'day': '31rpx',
        'week': '143rpx',
        'month': '255rpx'
      }
      this.indicatorStyle = { left: positions[view] }
      
      // 重新加载数据
      this.loadTasks()
    },
    
    /**
     * 加载任务数据
     */
    async loadTasks() {
      try {
        this.loading = true
        
        let res
        if (this.currentView === 'day') {
          // 判断是否是今天
          const today = this.formatDate(new Date())
          if (this.selectedDate === today) {
            res = await getTodayTasks()
          } else {
            res = await getTasksByDate(this.selectedDate)
          }
        } else if (this.currentView === 'week') {
          const date = new Date(this.selectedDate)
          const year = date.getFullYear()
          const weekOfYear = this.getWeekOfYear(date)
          res = await getTasksByWeek(year, weekOfYear)
        } else if (this.currentView === 'month') {
          const date = new Date(this.selectedDate)
          const year = date.getFullYear()
          const month = date.getMonth() + 1
          res = await getTasksByMonth(year, month)
        }
        
        if (res.code === 200) {
          const data = res.data
          
          // 更新统计数据
          if (data.statistics) {
            this.statistics = {
              totalCount: data.statistics.totalCount || 0,
              completedCount: data.statistics.completedCount || 0,
              uncompletedCount: data.statistics.uncompletedCount || 0,
              completionRate: data.statistics.completionRate || '0%'
            }
          }
          
          // 处理任务数据
          if (this.currentView === 'day') {
            this.processTasksForDay(data.tasks || [])
          } else if (this.currentView === 'week') {
            this.processTasksForWeek(data.tasksByDate || {})
          } else {
            this.processTasksForMonth(data.tasksByDate || {})
          }
        }
      } catch (error) {
        console.error('加载任务数据失败：', error)
        toast('加载失败')
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 处理日视图的任务数据
     */
    processTasksForDay(tasks) {
      // 为每个任务添加样式相关属性
      tasks.forEach(task => {
        task.categoryIcon = this.getCategoryIcon(task.categoryName)
        task.categoryColorStyle = this.getCategoryColorStyle(task.categoryName)
        task.priorityClass = this.getPriorityClass(task.priority)
      })
      
      // 按分类分组
      const categoryMap = {}
      
      tasks.forEach(task => {
        const category = task.categoryName || '其他'
        if (!categoryMap[category]) {
          categoryMap[category] = []
        }
        categoryMap[category].push(task)
      })
      
      // 转换为分组数组
      this.taskGroups = Object.keys(categoryMap).map(category => {
        const tasks = categoryMap[category]
        const completedCount = tasks.filter(t => t.completed === 'Y').length
        const totalCount = tasks.length
        
        const group = {
          title: `${category}事项`,
          tasks: tasks,
          completedCount: completedCount,
          totalCount: totalCount
        }
        
        // 添加状态相关属性
        group.statusDotClass = this.getStatusDotClass(completedCount, totalCount)
        group.statusText = this.getStatusTextByCount(completedCount, totalCount)
        
        return group
      })
    },
    
    /**
     * 处理周视图的任务数据
     */
    processTasksForWeek(tasksByDate) {
      // 按日期分组
      this.taskGroups = Object.keys(tasksByDate).map(date => {
        const tasks = tasksByDate[date]
        
        // 为每个任务添加样式相关属性
        tasks.forEach(task => {
          task.categoryIcon = this.getCategoryIcon(task.categoryName)
          task.categoryColorStyle = this.getCategoryColorStyle(task.categoryName)
          task.priorityClass = this.getPriorityClass(task.priority)
        })
        
        const completedCount = tasks.filter(t => t.completed === 'Y').length
        const totalCount = tasks.length
        
        const dateObj = new Date(date)
        const month = dateObj.getMonth() + 1
        const day = dateObj.getDate()
        
        const group = {
          title: `${month}月${day}日`,
          tasks: tasks,
          completedCount: completedCount,
          totalCount: totalCount
        }
        
        // 添加状态相关属性
        group.statusDotClass = this.getStatusDotClass(completedCount, totalCount)
        group.statusText = this.getStatusTextByCount(completedCount, totalCount)
        
        return group
      })
    },
    
    /**
     * 处理月视图的任务数据
     */
    processTasksForMonth(tasksByDate) {
      this.processTasksForWeek(tasksByDate)
    },
    
    /**
     * 获取周数
     */
    getWeekOfYear(date) {
      const firstDay = new Date(date.getFullYear(), 0, 1)
      const pastDaysOfYear = (date - firstDay) / 86400000
      return Math.ceil((pastDaysOfYear + firstDay.getDay() + 1) / 7)
    },
    
    /**
     * 日期选择变化
     */
    onDateChange(e) {
      this.selectedDate = e.detail.value
      const date = new Date(this.selectedDate)
      this.updateDateDisplay(date)
      this.showDatePicker = false
      this.loadTasks()
    },
    
    /**
     * 切换任务完成状态
     */
    async toggleComplete(task) {
      try {
        if (task.completed === 'Y') {
          await uncompleteTask(task.taskId)
          task.completed = 'N'
          toast('已取消完成')
        } else {
          await completeTask(task.taskId)
          task.completed = 'Y'
          toast('已完成')
        }
        
        // 更新统计
        this.updateStatistics()
      } catch (error) {
        console.error('切换任务状态失败：', error)
        toast('操作失败')
      }
    },
    
    /**
     * 更新统计数据
     */
    updateStatistics() {
      let totalCount = 0
      let completedCount = 0
      
      this.taskGroups.forEach(group => {
        group.tasks.forEach(task => {
          totalCount++
          if (task.completed === 'Y') {
            completedCount++
          }
        })
        
        // 更新分组的统计
        group.completedCount = group.tasks.filter(t => t.completed === 'Y').length
        
        // 更新分组的状态相关属性
        group.statusDotClass = this.getStatusDotClass(group.completedCount, group.totalCount)
        group.statusText = this.getStatusTextByCount(group.completedCount, group.totalCount)
      })
      
      this.statistics.totalCount = totalCount
      this.statistics.completedCount = completedCount
      this.statistics.uncompletedCount = totalCount - completedCount
      this.statistics.completionRate = totalCount > 0 
        ? `${Math.round(completedCount / totalCount * 100)}%` 
        : '0%'
    },
    
    /**
     * 获取状态圆点类名
     */
    getStatusDotClass(completedCount, totalCount) {
      if (completedCount === 0) {
        return 'todo'
      } else if (completedCount === totalCount) {
        return 'completed'
      } else {
        return 'in-progress'
      }
    },
    
    /**
     * 获取状态文本
     */
    getStatusTextByCount(completedCount, totalCount) {
      if (completedCount === 0) {
        return '待办'
      } else if (completedCount === totalCount) {
        return '已完成'
      } else {
        return '进行中'
      }
    },
    
    /**
     * 获取分类图标
     */
    getCategoryIcon(categoryName) {
      const iconMap = {
        '生活': 'cuIcon-home',
        '工作': 'cuIcon-profile',
        '学习': 'cuIcon-read',
        '健康': 'cuIcon-appreciate',
        '社交': 'cuIcon-group',
        '其他': 'cuIcon-deliver'
      }
      return iconMap[categoryName] || 'cuIcon-deliver'
    },
    
    /**
     * 获取分类颜色样式
     */
    getCategoryColorStyle(categoryName) {
      const colorMap = {
        '生活': '#4096ff',
        '工作': '#8f44fd',
        '学习': '#fcbf29',
        '健康': '#34c759',
        '社交': '#ff375f',
        '其他': '#ff9500'
      }
      const color = colorMap[categoryName] || '#ff9500'
      return { color: color }
    },
    
    /**
     * 获取优先级类名
     */
    getPriorityClass(priority) {
      const classMap = {
        'urgent': 'priority-urgent',
        'high': 'priority-high',
        'medium': 'priority-medium',
        'low': 'priority-low'
      }
      return classMap[priority] || 'priority-medium'
    },
    
    /**
     * 跳转到任务详情
     */
    goToDetail(taskId) {
      uni.navigateTo({
        url: `/pages/task/detail?taskId=${taskId}`
      })
    },
    
    /**
     * 跳转到规划页面
     */
    goToPlanning() {
      uni.navigateBack()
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
  padding-bottom: 200rpx;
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
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  padding: 30rpx 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 40rpx 40rpx 0 0;
  margin: 0 20rpx;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.05);
}

.header-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  
  .title {
    font-size: 40rpx;
    font-weight: bold;
  }
  
  .options {
    font-size: 40rpx;
  }
}

.tab-bar {
  display: flex;
  justify-content: center;
  margin-top: 20rpx;
  position: relative;
}

.tab {
  padding: 16rpx 48rpx;
  font-size: 32rpx;
  color: rgba(91, 58, 29, 0.6);
  position: relative;
  transition: all 0.3s ease;
  
  &.active {
    color: $primary-color;
    font-weight: 500;
  }
}

.tab-indicator {
  height: 6rpx;
  width: 60rpx;
  background-color: $primary-color;
  border-radius: 3rpx;
  position: absolute;
  bottom: -16rpx;
  left: 31rpx;
  transition: left 0.3s;
}

.content-container {
  height: calc(100vh - 280rpx);
}

.weather-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 40rpx;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 0 20rpx;
  border-radius: 0;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.date-info {
  font-size: 44rpx;
  font-weight: bold;
  display: flex;
  flex-direction: column;
}

.day-name {
  margin-top: 4rpx;
  font-size: 32rpx;
  font-weight: normal;
  color: rgba(91, 58, 29, 0.7);
}

.weather-mascot {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  margin-right: -10rpx;
}

.mascot-image {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 8rpx 12rpx rgba(0, 0, 0, 0.1));
  transform: scale(1.2);
}

.temperature-value {
  position: absolute;
  bottom: -20rpx;
  right: -20rpx;
  background-color: $primary-color;
  color: white;
  font-size: 28rpx;
  font-weight: bold;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 149, 0, 0.3);
}

.message {
  padding: 20rpx 40rpx 30rpx;
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.7);
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 0 20rpx;
  border-radius: 0 0 40rpx 40rpx;
  text-align: center;
  font-style: italic;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.stats-container {
  display: flex;
  justify-content: space-between;
  padding: 40rpx;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 30rpx 20rpx 20rpx;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 48rpx;
  font-weight: bold;
  color: $primary-color;
}

.stat-label {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
  margin-top: 10rpx;
}

.date-selector {
  padding: 24rpx 40rpx;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 0 20rpx;
  border-radius: 40rpx 40rpx 0 0;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.date-selector-text {
  font-size: 32rpx;
  font-weight: 500;
  color: $primary-color;
  position: relative;
  padding-left: 30rpx;
  
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 6rpx;
    height: 32rpx;
    background-color: $primary-color;
    border-radius: 6rpx;
  }
}

.task-cards {
  padding: 0 20rpx 40rpx;
}

.task-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-bottom: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.task-header {
  display: flex;
  justify-content: space-between;
  padding: 30rpx 40rpx;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}

.task-title {
  font-size: 32rpx;
  font-weight: 600;
}

.task-status {
  display: flex;
  align-items: center;
}

.status-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  margin-right: 12rpx;
  
  &.todo {
    background-color: $blue-color;
  }
  
  &.in-progress {
    background-color: $yellow-color;
  }
  
  &.completed {
    background-color: $green-color;
  }
}

.status-text {
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.7);
}

.task-body {
  padding: 30rpx 40rpx;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  
  &:last-child {
    border-bottom: none;
  }
}

.task-checkbox {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 4rpx solid #ddd;
  margin-right: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &.checked {
    background-color: $green-color;
    border-color: $green-color;
    color: white;
  }
}

.task-content {
  flex: 1;
  transition: opacity 0.3s ease;
  
  &.completed {
    opacity: 0.7;
  }
}

.task-name {
  font-weight: 500;
  margin-bottom: 6rpx;
  font-size: 30rpx;
  
  &.completed {
    text-decoration: line-through;
    color: #9ca3af;
  }
}

.task-meta {
  display: flex;
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
}

.task-category {
  display: flex;
  align-items: center;
  margin-right: 20rpx;
}

.task-time {
  display: flex;
  align-items: center;
}

.task-priority {
  width: 6rpx;
  height: 80rpx;
  border-radius: 6rpx;
  margin-left: 24rpx;
  
  &.priority-urgent {
    background-color: #DC2626;
  }
  
  &.priority-high {
    background-color: $red-color;
  }
  
  &.priority-medium {
    background-color: $yellow-color;
  }
  
  &.priority-low {
    background-color: $green-color;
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
    margin-bottom: 16rpx;
  }
  
  .empty-hint {
    font-size: 28rpx;
    color: #9CA3AF;
  }
}

.action-buttons {
  position: fixed;
  bottom: 180rpx;
  right: 40rpx;
  display: flex;
  flex-direction: column;
  gap: 30rpx;
  z-index: 101;
}

.action-button {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background-color: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
  transition: transform 0.2s ease;
  font-size: 40rpx;
  
  &:active {
    transform: scale(0.95);
  }
}

.list-button {
  background-color: $blue-color;
  box-shadow: 0 8rpx 30rpx rgba(64, 150, 255, 0.3);
}
</style>

