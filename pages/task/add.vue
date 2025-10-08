<!--
/**
 * @description 添加任务页面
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
      <view class="title">{{ isEdit ? '编辑任务' : '添加任务' }}</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <scroll-view class="form-container" scroll-y>
      <!-- 任务标题 -->
      <view class="form-group">
        <view class="form-label">任务标题</view>
        <input class="form-control" 
          v-model="formData.taskTitle" 
          placeholder="输入任务名称"
          placeholder-class="placeholder-text" />
      </view>
      
      <!-- 描述 -->
      <view class="form-group">
        <view class="form-label">描述（可选）</view>
        <textarea class="form-control textarea" 
          v-model="formData.taskDesc" 
          placeholder="添加详细描述..."
          placeholder-class="placeholder-text"
          maxlength="500" />
      </view>
      
      <!-- 选择分类 -->
      <view class="form-group">
        <view class="form-label">选择分类</view>
        <view class="category-selector">
          <view class="category-option" 
            v-for="category in categories" 
            :key="category.categoryId"
            :class="[category.className, { selected: formData.categoryId === category.categoryId }]"
            @click="selectCategory(category.categoryId)">
            <view class="category-icon">
              <text :class="category.icon"></text>
            </view>
            <view class="category-name">{{ category.categoryName }}</view>
          </view>
        </view>
      </view>
      
      <!-- 时间设置 -->
      <view class="form-group">
        <view class="form-label">时间设置</view>
        <view class="date-time-selector">
          <view class="date-selector">
            <picker mode="date" :value="formData.taskDate" @change="onDateChange">
              <view class="form-control picker-value">
                {{ formData.taskDate || '选择日期' }}
              </view>
            </picker>
          </view>
          <view class="time-selector">
            <picker mode="time" :value="formData.taskTime" @change="onTimeChange">
              <view class="form-control picker-value">
                {{ formData.taskTime || '选择时间' }}
              </view>
            </picker>
          </view>
        </view>
      </view>
      
      <!-- 优先级 -->
      <view class="form-group">
        <view class="form-label">优先级</view>
        <view class="priority-options">
          <view class="priority-option urgent" 
            :class="{ selected: formData.priority === 'urgent' }"
            @click="selectPriority('urgent')">
            <text class="cuIcon-flag"></text> 紧急
          </view>
          <view class="priority-option high" 
            :class="{ selected: formData.priority === 'high' }"
            @click="selectPriority('high')">
            <text class="cuIcon-flag"></text> 高
          </view>
          <view class="priority-option medium" 
            :class="{ selected: formData.priority === 'medium' }"
            @click="selectPriority('medium')">
            <text class="cuIcon-flag"></text> 中
          </view>
          <view class="priority-option low" 
            :class="{ selected: formData.priority === 'low' }"
            @click="selectPriority('low')">
            <text class="cuIcon-flag"></text> 低
          </view>
        </view>
      </view>
      
      <!-- 重复设置 -->
      <view class="form-group">
        <view class="form-label">重复</view>
        <view class="switch-row">
          <text>重复任务</text>
          <switch :checked="formData.isRepeat === 'Y'" @change="onRepeatChange" 
            color="#ff9500" />
        </view>
        <view class="repeat-type-selector" v-if="formData.isRepeat === 'Y'">
          <picker mode="selector" :range="repeatTypes" range-key="label" 
            :value="repeatTypeIndex" @change="onRepeatTypeChange">
            <view class="form-control picker-value">
              {{ repeatTypes[repeatTypeIndex].label }}
            </view>
          </picker>
        </view>
      </view>
      
      <!-- 提醒设置 -->
      <view class="form-group">
        <view class="form-label">提醒</view>
        <view class="switch-row">
          <text>启用提醒</text>
          <switch :checked="formData.reminderEnabled === 'Y'" @change="onReminderChange" 
            color="#ff9500" />
        </view>
      </view>
      
      <!-- 按钮组 -->
      <view class="action-buttons">
        <view class="cancel-button" @click="cancel">取消</view>
        <view class="save-button" @click="save">保存任务</view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { addTask, updateTask, getCategoryList, getTaskDetail } from '@/api/task'
import { toast } from '@/utils/common'

export default {
  name: 'TaskAdd',
  data() {
    return {
      // 是否编辑模式
      isEdit: false,
      taskId: null,
      
      // 表单数据
      formData: {
        taskTitle: '',
        taskDesc: '',
        categoryId: null,
        priority: 'medium',
        taskDate: '',
        taskTime: '',
        isRepeat: 'N',
        repeatType: 'daily',
        reminderEnabled: 'N'
      },
      
      // 分类列表
      categories: [],
      
      // 重复类型
      repeatTypes: [
        { value: 'daily', label: '每天' },
        { value: 'weekly', label: '每周' },
        { value: 'monthly', label: '每月' },
        { value: 'yearly', label: '每年' },
        { value: 'workday', label: '工作日' }
      ],
      repeatTypeIndex: 0
    }
  },
  
  onLoad(options) {
    // 初始化日期为今天
    const today = new Date()
    this.formData.taskDate = this.formatDate(today)
    
    // 判断是否编辑模式
    if (options.taskId) {
      this.isEdit = true
      this.taskId = options.taskId
      this.loadTaskDetail()
    }
    
    this.loadCategories()
  },
  
  methods: {
    /**
     * 加载分类列表
     */
    async loadCategories() {
      try {
        const res = await getCategoryList()
        if (res.code === 200) {
          // 添加默认分类和图标
          const defaultCategories = [
            { categoryId: 1, categoryName: '生活', icon: 'cuIcon-home', className: 'life' },
            { categoryId: 2, categoryName: '工作', icon: 'cuIcon-profile', className: 'work' },
            { categoryId: 3, categoryName: '学习', icon: 'cuIcon-read', className: 'study' },
            { categoryId: 4, categoryName: '健康', icon: 'cuIcon-appreciate', className: 'health' },
            { categoryId: 5, categoryName: '社交', icon: 'cuIcon-group', className: 'social' },
            { categoryId: 6, categoryName: '其他', icon: 'cuIcon-deliver', className: 'other' }
          ]
          
          // 合并后端返回的分类，如果有的话
          if (res.rows && res.rows.length > 0) {
            this.categories = res.rows.map(cat => {
              const defaultCat = defaultCategories.find(dc => dc.categoryName === cat.categoryName)
              return {
                ...cat,
                icon: defaultCat ? defaultCat.icon : 'cuIcon-deliver',
                className: defaultCat ? defaultCat.className : 'other'
              }
            })
          } else {
            this.categories = defaultCategories
          }
          
          // 默认选择第一个分类
          if (!this.formData.categoryId && this.categories.length > 0) {
            this.formData.categoryId = this.categories[0].categoryId
          }
        }
      } catch (error) {
        console.error('加载分类列表失败：', error)
      }
    },
    
    /**
     * 加载任务详情（编辑模式）
     */
    async loadTaskDetail() {
      try {
        const res = await getTaskDetail(this.taskId)
        if (res.code === 200) {
          const task = res.data
          this.formData = {
            taskTitle: task.taskTitle || '',
            taskDesc: task.taskDesc || '',
            categoryId: task.categoryId || null,
            priority: task.priority || 'medium',
            taskDate: task.taskDate || '',
            taskTime: task.taskTime || '',
            isRepeat: task.isRepeat || 'N',
            repeatType: task.repeatType || 'daily',
            reminderEnabled: task.reminderEnabled || 'N'
          }
          
          // 设置重复类型索引
          const index = this.repeatTypes.findIndex(t => t.value === this.formData.repeatType)
          if (index !== -1) {
            this.repeatTypeIndex = index
          }
        }
      } catch (error) {
        console.error('加载任务详情失败：', error)
        toast('加载失败')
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
     * 选择分类
     */
    selectCategory(categoryId) {
      this.formData.categoryId = categoryId
    },
    
    /**
     * 选择优先级
     */
    selectPriority(priority) {
      this.formData.priority = priority
    },
    
    /**
     * 日期变化
     */
    onDateChange(e) {
      this.formData.taskDate = e.detail.value
    },
    
    /**
     * 时间变化
     */
    onTimeChange(e) {
      this.formData.taskTime = e.detail.value
    },
    
    /**
     * 重复开关变化
     */
    onRepeatChange(e) {
      this.formData.isRepeat = e.detail.value ? 'Y' : 'N'
    },
    
    /**
     * 重复类型变化
     */
    onRepeatTypeChange(e) {
      this.repeatTypeIndex = e.detail.value
      this.formData.repeatType = this.repeatTypes[e.detail.value].value
    },
    
    /**
     * 提醒开关变化
     */
    onReminderChange(e) {
      this.formData.reminderEnabled = e.detail.value ? 'Y' : 'N'
    },
    
    /**
     * 验证表单
     */
    validateForm() {
      if (!this.formData.taskTitle.trim()) {
        toast('请输入任务标题')
        return false
      }
      
      if (!this.formData.categoryId) {
        toast('请选择任务分类')
        return false
      }
      
      return true
    },
    
    /**
     * 保存任务
     */
    async save() {
      if (!this.validateForm()) {
        return
      }
      
      try {
        uni.showLoading({ title: '保存中...' })
        
        const data = {
          ...this.formData
        }
        
        // 如果是编辑模式，添加任务ID
        if (this.isEdit) {
          data.taskId = this.taskId
        }
        
        let res
        if (this.isEdit) {
          res = await updateTask(data)
        } else {
          res = await addTask(data)
        }
        
        uni.hideLoading()
        
        if (res.code === 200) {
          toast(this.isEdit ? '修改成功' : '添加成功')
          
          // 延迟返回，让用户看到提示
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }
      } catch (error) {
        uni.hideLoading()
        console.error('保存任务失败：', error)
        toast('保存失败')
      }
    },
    
    /**
     * 取消
     */
    cancel() {
      uni.showModal({
        title: '提示',
        content: '确定要放弃当前编辑吗？',
        success: (res) => {
          if (res.confirm) {
            uni.navigateBack()
          }
        }
      })
    },
    
    /**
     * 返回
     */
    goBack() {
      this.cancel()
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

.form-container {
  height: calc(100vh - 110rpx);
  padding: 40rpx;
}

.form-group {
  margin-bottom: 40rpx;
}

.form-label {
  display: block;
  margin-bottom: 16rpx;
  font-weight: 500;
  color: $text-color;
  font-size: 28rpx;
}

.form-control {
  width: 100%;
  padding: 24rpx 30rpx;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 149, 0, 0.2);
  border-radius: 24rpx;
  font-size: 32rpx;
  color: $text-color;
  transition: all 0.3s ease;
  box-sizing: border-box;
  line-height: 1.5;
  min-height: 80rpx;
  
  &:focus {
    border-color: $warm-color;
    background-color: rgba(255, 255, 255, 0.95);
  }
}

.textarea {
  height: 200rpx;
}

.placeholder-text {
  color: rgba(91, 58, 29, 0.5);
}

.picker-value {
  display: flex;
  align-items: center;
}

.category-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  margin-top: 20rpx;
}

.category-option {
  text-align: center;
  padding: 30rpx 20rpx;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 24rpx;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  
  &.selected {
    border-color: $warm-color;
    background-color: rgba(255, 149, 0, 0.1);
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.category-icon {
  font-size: 48rpx;
  margin-bottom: 16rpx;
}

.category-name {
  font-size: 28rpx;
}

// 分类颜色
.life .category-icon {
  color: $blue-color;
}

.work .category-icon {
  color: $purple-color;
}

.study .category-icon {
  color: $yellow-color;
}

.health .category-icon {
  color: $green-color;
}

.social .category-icon {
  color: $red-color;
}

.other .category-icon {
  color: $warm-color;
}

.date-time-selector {
  display: flex;
  gap: 20rpx;
}

.date-selector,
.time-selector {
  flex: 1;
}

.priority-options {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
  gap: 16rpx;
}

.priority-option {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 24rpx;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.urgent {
    color: #DC2626;
    border-color: #DC2626;
  }
  
  &.high {
    color: $red-color;
    border-color: $red-color;
  }
  
  &.medium {
    color: $yellow-color;
    border-color: $yellow-color;
  }
  
  &.low {
    color: $green-color;
    border-color: $green-color;
  }
  
  &.selected {
    background-color: rgba(0, 0, 0, 0.05);
    font-weight: 600;
    
    &.urgent {
      background-color: #DC2626;
      color: white;
    }
    
    &.high {
      background-color: $red-color;
      color: white;
    }
    
    &.medium {
      background-color: $yellow-color;
      color: white;
    }
    
    &.low {
      background-color: $green-color;
      color: white;
    }
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 24rpx;
  font-size: 32rpx;
}

.repeat-type-selector {
  margin-top: 20rpx;
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 60rpx;
  padding-bottom: 40rpx;
}

.cancel-button,
.save-button {
  padding: 24rpx 0;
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

.cancel-button {
  background-color: rgba(0, 0, 0, 0.05);
  color: $text-color;
}

.save-button {
  background-color: $warm-color;
  color: white;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.2);
}
</style>

