<!--
/**
 * @description 任务详情页面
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
      <view class="title">任务详情</view>
      <view class="options-button" @click="showMoreOptions">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <scroll-view class="detail-container" scroll-y v-if="taskDetail">
      <!-- 任务头部 -->
      <view class="task-header">
        <view class="task-category-icon" :style="categoryIconBgStyle">
          <text :class="categoryIconClass" :style="categoryIconColorStyle"></text>
        </view>
        <view class="task-title-area">
          <view class="task-title">{{ taskDetail.taskTitle }}</view>
          <view class="task-category" :style="categoryColorStyle">
            <text>{{ taskDetail.categoryName }}</text>
          </view>
          <view class="status-badge" :class="statusBadgeClass">
            {{ statusText }}
          </view>
        </view>
      </view>
      
      <!-- 描述卡片 -->
      <view class="detail-card" v-if="taskDetail.taskDesc">
        <view class="detail-section">
          <view class="section-title">描述</view>
          <view class="section-content">{{ taskDetail.taskDesc }}</view>
        </view>
      </view>
      
      <!-- 基本信息卡片 -->
      <view class="detail-card">
        <!-- 计划时间 -->
        <view class="detail-section" v-if="taskDetail.taskDate">
          <view class="section-title">计划时间</view>
          <view class="section-content task-date">
            <view class="date-icon">
              <text class="cuIcon-calendar"></text>
            </view>
            <view>{{ formatDateTime() }}</view>
          </view>
        </view>
        
        <!-- 优先级 -->
        <view class="detail-section">
          <view class="section-title">优先级</view>
          <view class="section-content">
            <text :style="priorityColorStyle">{{ priorityText }}</text>
          </view>
        </view>
        
        <!-- 完成进度 -->
        <view class="detail-section" v-if="subTasks.length > 0">
          <view class="section-title">完成进度</view>
          <view class="progress-container">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: progressPercent }"></view>
            </view>
            <view class="progress-text">
              <view>{{ progressPercent }}</view>
              <view>完成 {{ completedSubCount }}/{{ subTasks.length }} 子任务</view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 子任务卡片 -->
      <view class="detail-card" v-if="subTasks.length > 0">
        <view class="detail-section">
          <view class="section-title">子任务</view>
          <view class="subtasks-list">
            <view class="subtask-item" 
              v-for="subTask in subTasks" 
              :key="subTask.subId">
              <view class="subtask-checkbox" 
                :class="{ checked: subTask.completed === 'Y' }"
                @click="toggleSubTask(subTask)">
                <text class="cuIcon-check" v-if="subTask.completed === 'Y'"></text>
              </view>
              <view class="subtask-text" :class="{ completed: subTask.completed === 'Y' }">
                {{ subTask.subTitle }}
              </view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 备注卡片 -->
      <view class="detail-card" v-if="notes.length > 0">
        <view class="detail-section">
          <view class="section-title">备注</view>
          <view class="notes-list">
            <view class="note-item" v-for="note in notes" :key="note.noteId">
              <view class="note-content">{{ note.noteContent }}</view>
              <view class="note-time">{{ formatNoteTime(note.createTime) }}</view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 按钮组 -->
      <view class="action-buttons">
        <view class="edit-button" @click="editTask">编辑任务</view>
        <view class="complete-button" @click="toggleComplete">
          {{ taskDetail.completed === 'Y' ? '取消完成' : '标记为完成' }}
        </view>
      </view>
      
      <!-- 删除按钮 -->
      <view class="bottom-actions">
        <view class="delete-task" @click="deleteTask">删除任务</view>
      </view>
    </scroll-view>
    
    <!-- 加载状态 -->
    <view class="loading-state" v-else>
      <text class="cuIcon-loading2 loading-icon"></text>
      <view class="loading-text">加载中...</view>
    </view>
  </view>
</template>

<script>
import { 
  getTaskFullDetail, 
  completeTask, 
  uncompleteTask, 
  deleteTask,
  completeSubTask,
  uncompleteSubTask 
} from '@/api/task'
import { toast } from '@/utils/common'

export default {
  name: 'TaskDetail',
  data() {
    return {
      taskId: null,
      taskDetail: null,
      subTasks: [],
      notes: [],
      reminders: [],
      loading: false
    }
  },
  
  computed: {
    /**
     * 计算已完成的子任务数量
     */
    completedSubCount() {
      return this.subTasks.filter(sub => sub.completed === 'Y').length
    },
    
    /**
     * 计算进度百分比
     */
    progressPercent() {
      if (this.subTasks.length === 0) return '0%'
      return `${Math.round(this.completedSubCount / this.subTasks.length * 100)}%`
    },
    
    /**
     * 分类图标类名
     */
    categoryIconClass() {
      if (!this.taskDetail) return 'cuIcon-deliver'
      return this.getCategoryIcon()
    },
    
    /**
     * 分类图标背景样式
     */
    categoryIconBgStyle() {
      if (!this.taskDetail) return {}
      return { backgroundColor: this.getCategoryBgColor() }
    },
    
    /**
     * 分类图标颜色样式
     */
    categoryIconColorStyle() {
      if (!this.taskDetail) return {}
      return { color: this.getCategoryColor() }
    },
    
    /**
     * 分类颜色样式
     */
    categoryColorStyle() {
      if (!this.taskDetail) return {}
      return { color: this.getCategoryColor() }
    },
    
    /**
     * 状态徽章类名
     */
    statusBadgeClass() {
      if (!this.taskDetail) return 'pending'
      return this.getStatusClass()
    },
    
    /**
     * 状态文本
     */
    statusText() {
      if (!this.taskDetail) return '待办'
      return this.getStatusText()
    },
    
    /**
     * 优先级颜色样式
     */
    priorityColorStyle() {
      if (!this.taskDetail) return {}
      return { color: this.getPriorityColor() }
    },
    
    /**
     * 优先级文本
     */
    priorityText() {
      if (!this.taskDetail) return '中'
      return this.getPriorityText()
    }
  },
  
  onLoad(options) {
    if (options.taskId) {
      this.taskId = options.taskId
      this.loadDetail()
    }
  },
  
  onPullDownRefresh() {
    this.loadDetail().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 加载任务详情
     */
    async loadDetail() {
      try {
        this.loading = true
        const res = await getTaskFullDetail(this.taskId)
        
        if (res.code === 200) {
          const data = res.data
          this.taskDetail = data.task || data
          this.subTasks = data.subTasks || []
          this.notes = data.notes || []
          this.reminders = data.reminders || []
        }
      } catch (error) {
        console.error('加载任务详情失败：', error)
        toast('加载失败')
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 格式化日期时间
     */
    formatDateTime() {
      if (!this.taskDetail.taskDate) return ''
      
      const date = this.taskDetail.taskDate
      const time = this.taskDetail.taskTime
      
      // 解析日期
      const dateObj = new Date(date)
      const year = dateObj.getFullYear()
      const month = dateObj.getMonth() + 1
      const day = dateObj.getDate()
      
      let result = `${year}年${month}月${day}日`
      
      // 添加时间
      if (time) {
        const timeParts = time.split(':')
        result += ` ${timeParts[0]}:${timeParts[1]}`
      }
      
      return result
    },
    
    /**
     * 格式化备注时间
     */
    formatNoteTime(time) {
      if (!time) return ''
      
      const date = new Date(time)
      const month = date.getMonth() + 1
      const day = date.getDate()
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      
      return `${month}月${day}日 ${hours}:${minutes}`
    },
    
    /**
     * 获取状态类名
     */
    getStatusClass() {
      if (this.taskDetail.completed === 'Y') {
        return 'completed'
      } else if (this.subTasks.length > 0 && this.completedSubCount > 0) {
        return 'in-progress'
      } else {
        return 'pending'
      }
    },
    
    /**
     * 获取状态文本
     */
    getStatusText() {
      if (this.taskDetail.completed === 'Y') {
        return '已完成'
      } else if (this.subTasks.length > 0 && this.completedSubCount > 0) {
        return '进行中'
      } else {
        return '待办'
      }
    },
    
    /**
     * 获取分类图标
     */
    getCategoryIcon() {
      const iconMap = {
        '生活': 'cuIcon-home',
        '工作': 'cuIcon-profile',
        '学习': 'cuIcon-read',
        '健康': 'cuIcon-appreciate',
        '社交': 'cuIcon-group',
        '其他': 'cuIcon-deliver'
      }
      return iconMap[this.taskDetail.categoryName] || 'cuIcon-deliver'
    },
    
    /**
     * 获取分类颜色
     */
    getCategoryColor() {
      const colorMap = {
        '生活': '#4096ff',
        '工作': '#8f44fd',
        '学习': '#fcbf29',
        '健康': '#34c759',
        '社交': '#ff375f',
        '其他': '#ff9500'
      }
      return colorMap[this.taskDetail.categoryName] || '#ff9500'
    },
    
    /**
     * 获取分类背景颜色
     */
    getCategoryBgColor() {
      const color = this.getCategoryColor()
      // 将颜色转换为rgba格式，透明度为0.1
      return color + '1a'
    },
    
    /**
     * 获取优先级文本
     */
    getPriorityText() {
      const textMap = {
        'urgent': '紧急',
        'high': '高',
        'medium': '中',
        'low': '低'
      }
      return textMap[this.taskDetail.priority] || '中'
    },
    
    /**
     * 获取优先级颜色
     */
    getPriorityColor() {
      const colorMap = {
        'urgent': '#DC2626',
        'high': '#ff375f',
        'medium': '#fcbf29',
        'low': '#34c759'
      }
      return colorMap[this.taskDetail.priority] || '#fcbf29'
    },
    
    /**
     * 切换任务完成状态
     */
    async toggleComplete() {
      try {
        if (this.taskDetail.completed === 'Y') {
          await uncompleteTask(this.taskId)
          this.taskDetail.completed = 'N'
          toast('已取消完成')
        } else {
          await completeTask(this.taskId)
          this.taskDetail.completed = 'Y'
          toast('已完成')
        }
      } catch (error) {
        console.error('切换任务状态失败：', error)
        toast('操作失败')
      }
    },
    
    /**
     * 切换子任务状态
     */
    async toggleSubTask(subTask) {
      try {
        if (subTask.completed === 'Y') {
          await uncompleteSubTask(subTask.subId)
          subTask.completed = 'N'
        } else {
          await completeSubTask(subTask.subId)
          subTask.completed = 'Y'
        }
      } catch (error) {
        console.error('切换子任务状态失败：', error)
        toast('操作失败')
      }
    },
    
    /**
     * 编辑任务
     */
    editTask() {
      uni.navigateTo({
        url: `/pages/task/add?taskId=${this.taskId}`
      })
    },
    
    /**
     * 删除任务
     */
    deleteTask() {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这个任务吗？此操作不可恢复。',
        confirmColor: '#ff375f',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              await deleteTask(this.taskId)
              uni.hideLoading()
              
              toast('删除成功')
              
              // 延迟返回
              setTimeout(() => {
                uni.navigateBack()
              }, 1000)
            } catch (error) {
              uni.hideLoading()
              console.error('删除任务失败：', error)
              toast('删除失败')
            }
          }
        }
      })
    },
    
    /**
     * 显示更多选项
     */
    showMoreOptions() {
      uni.showActionSheet({
        itemList: ['编辑任务', '删除任务'],
        success: (res) => {
          if (res.tapIndex === 0) {
            this.editTask()
          } else if (res.tapIndex === 1) {
            this.deleteTask()
          }
        }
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

.detail-container {
  height: calc(100vh - 110rpx);
  padding: 40rpx;
}

.task-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 50rpx;
}

.task-category-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 24rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 30rpx;
  font-size: 44rpx;
}

.task-title-area {
  flex: 1;
}

.task-title {
  font-size: 44rpx;
  font-weight: 600;
  color: $text-color;
  margin-bottom: 10rpx;
}

.task-category {
  font-size: 28rpx;
  display: flex;
  align-items: center;
}

.status-badge {
  display: inline-block;
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  font-size: 26rpx;
  font-weight: 500;
  margin-top: 10rpx;
  
  &.pending {
    background-color: rgba(64, 150, 255, 0.2);
    color: #4096ff;
  }
  
  &.in-progress {
    background-color: rgba(252, 191, 41, 0.2);
    color: $yellow-color;
  }
  
  &.completed {
    background-color: rgba(52, 199, 89, 0.2);
    color: $green-color;
  }
}

.detail-card {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20rpx);
  border-radius: 32rpx;
  padding: 40rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
}

.detail-section {
  margin-bottom: 30rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  font-size: 30rpx;
  font-weight: 500;
  color: $text-color;
  opacity: 0.7;
  margin-bottom: 16rpx;
}

.section-content {
  font-size: 32rpx;
  line-height: 1.5;
}

.task-date {
  display: flex;
  align-items: center;
}

.date-icon {
  margin-right: 20rpx;
  color: $warm-color;
  font-size: 36rpx;
}

.progress-container {
  margin: 30rpx 0;
}

.progress-bar {
  height: 16rpx;
  background-color: rgba(52, 199, 89, 0.2);
  border-radius: 20rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: $green-color;
  border-radius: 20rpx;
  transition: width 0.3s ease;
}

.progress-text {
  display: flex;
  justify-content: space-between;
  font-size: 28rpx;
  margin-top: 16rpx;
}

.subtasks-list {
  margin-top: 20rpx;
}

.subtask-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  
  &:last-child {
    border-bottom: none;
  }
}

.subtask-checkbox {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 4rpx solid $warm-color;
  margin-right: 30rpx;
  transition: all 0.2s ease;
  
  &.checked {
    background-color: $warm-color;
    color: white;
  }
}

.subtask-text {
  flex: 1;
  font-size: 30rpx;
  
  &.completed {
    text-decoration: line-through;
    opacity: 0.6;
  }
}

.notes-list {
  margin-top: 20rpx;
}

.note-item {
  padding: 20rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  
  &:last-child {
    border-bottom: none;
  }
}

.note-content {
  font-size: 30rpx;
  line-height: 1.6;
  margin-bottom: 10rpx;
}

.note-time {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.5);
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 60rpx;
}

.edit-button,
.complete-button {
  padding: 28rpx 0;
  border-radius: 24rpx;
  font-weight: 500;
  transition: all 0.3s ease;
  text-align: center;
  width: 48%;
  font-size: 32rpx;
  
  &:active {
    transform: scale(0.98);
  }
}

.edit-button {
  background-color: rgba(255, 255, 255, 0.8);
  color: $warm-color;
  border: 1px solid $warm-color;
}

.complete-button {
  background-color: $green-color;
  color: white;
  box-shadow: 0 8rpx 30rpx rgba(52, 199, 89, 0.2);
}

.bottom-actions {
  display: flex;
  justify-content: center;
  padding: 40rpx 0;
}

.delete-task {
  color: $red-color;
  font-weight: 500;
  padding: 20rpx 40rpx;
  border-radius: 20rpx;
  background-color: rgba(255, 55, 95, 0.1);
  font-size: 30rpx;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 110rpx);
  
  .loading-icon {
    font-size: 64rpx;
    color: $warm-color;
    animation: rotate 1s linear infinite;
    margin-bottom: 24rpx;
  }
  
  .loading-text {
    font-size: 28rpx;
    color: rgba(91, 58, 29, 0.6);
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

