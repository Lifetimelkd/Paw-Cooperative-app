<!--
/**
 * @description 任务列表页面 - 任务视图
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
      <view class="title">规划</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 视图切换器 -->
    <view class="view-tab-switcher">
      <view class="view-tab-container">
        <view class="view-tab" @click="switchToPlanning">计划</view>
        <view class="view-tab active">任务</view>
      </view>
    </view>
    
    <!-- 分类过滤器 -->
    <scroll-view class="category-filters" scroll-x>
      <view class="category-filter" 
        :class="{ active: currentCategoryId === null }"
        @click="filterByCategory(null)">
        全部
      </view>
      <view class="category-filter" 
        v-for="category in categories" 
        :key="category.categoryId"
        :class="{ active: currentCategoryId === category.categoryId }"
        @click="filterByCategory(category.categoryId)">
        {{ category.categoryName }}
      </view>
    </scroll-view>
    
    <!-- 任务列表 -->
    <scroll-view class="task-list" scroll-y @scrolltolower="loadMore">
      <view class="task-item" 
        v-for="task in taskList" 
        :key="task.taskId"
        @click="goToDetail(task.taskId)">
        <view class="task-checkbox" 
          :class="{ checked: task.completed === 'Y' }"
          @click.stop="toggleComplete(task)">
          <text class="cuIcon-check" v-if="task.completed === 'Y'"></text>
        </view>
        <view class="task-content">
          <view class="task-title">{{ task.taskTitle }}</view>
          <view class="task-meta">
            <view class="task-category">
              <text :class="task.categoryIcon"></text>
              <text class="category-text">{{ task.categoryName }}</text>
            </view>
            <view class="task-date" v-if="task.taskDate">
              <text class="cuIcon-calendar"></text>
              <text class="date-text">{{ formatDate(task.taskDate, task.taskTime) }}</text>
            </view>
          </view>
        </view>
        <view class="task-priority" :class="task.priorityClass"></view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-if="!loading && taskList.length === 0">
        <text class="cuIcon-box empty-icon"></text>
        <view class="empty-text">暂无任务</view>
        <view class="empty-hint">点击下方按钮添加新任务</view>
      </view>
      
      <!-- 加载提示 -->
      <view class="loading-more" v-if="loading">
        <text class="cuIcon-loading2 loading-icon"></text>
        <text>加载中...</text>
      </view>
      
      <view class="no-more" v-if="!loading && finished && taskList.length > 0">
        没有更多了
      </view>
    </scroll-view>
    
    <!-- 添加按钮 -->
    <view class="add-button" @click="goToAddTask">
      <text class="cuIcon-add"></text>
    </view>
  </view>
</template>

<script>
import { getTaskList, getCategoryList, completeTask, uncompleteTask } from '@/api/task'
import { toast } from '@/utils/common'

export default {
  name: 'TaskTodos',
  data() {
    return {
      // 分类数据
      categories: [],
      currentCategoryId: null,
      currentCategoryName: '全部',
      
      // 任务列表
      taskList: [],
      
      // 分页参数
      pageNum: 1,
      pageSize: 20,
      loading: false,
      finished: false
    }
  },
  
  onLoad(options) {
    // 从URL参数获取分类ID
    if (options.categoryId) {
      this.currentCategoryId = parseInt(options.categoryId)
      this.currentCategoryName = options.categoryName || '全部'
    }
    
    this.loadCategories()
    this.loadTasks()
  },
  
  onPullDownRefresh() {
    this.pageNum = 1
    this.finished = false
    this.loadTasks().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 加载分类列表
     */
    async loadCategories() {
      try {
        const res = await getCategoryList()
        if (res.code === 200) {
          this.categories = res.rows || []
        }
      } catch (error) {
        console.error('加载分类列表失败：', error)
      }
    },
    
    /**
     * 加载任务列表
     */
    async loadTasks(isLoadMore = false) {
      if (this.loading || this.finished) return
      
      try {
        this.loading = true
        
        const params = {
          pageNum: this.pageNum,
          pageSize: this.pageSize
        }
        
        if (this.currentCategoryId) {
          params.categoryId = this.currentCategoryId
        }
        
        const res = await getTaskList(params)
        
        if (res.code === 200) {
          const newData = res.rows || []
          
          // 为每个任务添加图标类名和优先级类名
          newData.forEach(task => {
            task.categoryIcon = this.getCategoryIcon(task.categoryName)
            task.priorityClass = this.getPriorityClass(task.priority)
          })
          
          if (isLoadMore) {
            this.taskList = [...this.taskList, ...newData]
          } else {
            this.taskList = newData
          }
          
          // 判断是否还有更多数据
          if (newData.length < this.pageSize) {
            this.finished = true
          }
        }
      } catch (error) {
        console.error('加载任务列表失败：', error)
        toast('加载失败')
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 加载更多
     */
    loadMore() {
      if (!this.loading && !this.finished) {
        this.pageNum++
        this.loadTasks(true)
      }
    },
    
    /**
     * 按分类过滤
     */
    filterByCategory(categoryId) {
      this.currentCategoryId = categoryId
      this.pageNum = 1
      this.finished = false
      this.taskList = []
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
      } catch (error) {
        console.error('切换任务状态失败：', error)
        toast('操作失败')
      }
    },
    
    /**
     * 格式化日期
     */
    formatDate(date, time) {
      if (!date) return ''
      
      const today = new Date()
      const taskDate = new Date(date)
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
      
      // 判断是今天、明天还是其他日期
      let dateStr = ''
      if (this.isSameDay(taskDate, today)) {
        dateStr = '今天'
      } else if (this.isSameDay(taskDate, tomorrow)) {
        dateStr = '明天'
      } else {
        const month = taskDate.getMonth() + 1
        const day = taskDate.getDate()
        dateStr = `${month}月${day}日`
      }
      
      // 添加时间
      if (time) {
        const timeParts = time.split(':')
        dateStr += ` ${timeParts[0]}:${timeParts[1]}`
      }
      
      return dateStr
    },
    
    /**
     * 判断是否同一天
     */
    isSameDay(date1, date2) {
      return date1.getFullYear() === date2.getFullYear() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getDate() === date2.getDate()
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
     * 返回上一页
     */
    goBack() {
      uni.navigateBack()
    },
    
    /**
     * 切换到计划视图
     */
    switchToPlanning() {
      uni.navigateBack()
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
  display: flex;
  flex-direction: column;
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

.category-filters {
  display: flex;
  padding: 24rpx 32rpx;
  background-color: white;
  white-space: nowrap;
}

.category-filter {
  display: inline-block;
  padding: 16rpx 32rpx;
  background-color: #F3F4F6;
  border-radius: 40rpx;
  font-size: 28rpx;
  margin-right: 16rpx;
  transition: all 0.2s ease;
  
  &.active {
    background-color: $warm-color;
    color: white;
  }
}

.task-list {
  flex: 1;
  padding: 32rpx;
  padding-bottom: 200rpx;
}

.task-item {
  background: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  transition: all 0.2s ease;
  
  &:active {
    transform: translateY(-2rpx);
    box-shadow: 0 12rpx 30rpx rgba(255, 149, 0, 0.15);
  }
}

.task-checkbox {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 4rpx solid $warm-color;
  margin-right: 32rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &.checked {
    background-color: $warm-color;
    color: white;
  }
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-title {
  font-size: 32rpx;
  font-weight: 500;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-meta {
  display: flex;
  font-size: 24rpx;
  color: #6B7280;
  align-items: center;
}

.task-category {
  display: flex;
  align-items: center;
  margin-right: 24rpx;
  
  .category-text {
    margin-left: 8rpx;
  }
}

.task-date {
  display: flex;
  align-items: center;
  
  .date-text {
    margin-left: 8rpx;
  }
}

.task-priority {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  margin-left: 24rpx;
  flex-shrink: 0;
  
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

.no-more {
  text-align: center;
  padding: 40rpx;
  font-size: 28rpx;
  color: #9CA3AF;
}

.add-button {
  position: fixed;
  bottom: 180rpx;
  right: 40rpx;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, $warm-color, $warm-color-light);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  box-shadow: 0 8rpx 24rpx rgba(255, 149, 0, 0.3);
  z-index: 101;
  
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
</style>

