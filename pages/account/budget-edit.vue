<!--
/**
 * @description 预算添加/编辑页面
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
      <view class="title">{{ isEdit ? '编辑预算' : '添加预算' }}</view>
      <view class="placeholder-button"></view>
    </view>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 预算表单 -->
      <view class="form-card">
        <!-- 年份月份 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            预算月份
          </view>
          <view class="month-selector">
            <picker mode="date" fields="month" :value="selectedMonth" @change="onMonthChange">
              <view class="month-picker">
                <text class="month-value">{{ formattedMonth }}</text>
                <text class="cuIcon-calendar"></text>
              </view>
            </picker>
          </view>
        </view>
        
        <!-- 预算分类 -->
        <view class="form-item" v-if="!isTotal">
          <view class="label">
            预算分类
          </view>
          <view class="category-selector" @click="showCategoryPicker">
            <text class="category-value" v-if="selectedCategory">{{ selectedCategory.categoryName }}</text>
            <text class="placeholder" v-else>选择分类（不选则为总预算）</text>
            <text class="cuIcon-right"></text>
          </view>
        </view>
        
        <!-- 预算金额 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            预算金额
          </view>
          <view class="amount-input">
            <text class="currency">¥</text>
            <input 
              class="input" 
              v-model="formData.budgetAmount" 
              type="digit"
              placeholder="0.00"
              placeholder-class="placeholder"
            />
          </view>
        </view>
        
        <!-- 备注 -->
        <view class="form-item">
          <view class="label">备注信息</view>
          <textarea 
            class="textarea" 
            v-model="formData.remark" 
            placeholder="请输入备注信息（选填）"
            placeholder-class="placeholder"
            maxlength="200"
          />
          <view class="char-count">{{ formData.remark.length }}/200</view>
        </view>
      </view>
      
      <!-- 删除按钮（编辑模式） -->
      <view class="delete-button" v-if="isEdit" @click="handleDelete">
        <text class="cuIcon-delete"></text>
        删除预算
      </view>
      
      <!-- 占位，防止内容被浮动按钮遮挡 -->
      <view style="height: 140rpx;"></view>
    </scroll-view>
    
    <!-- 浮动保存按钮 -->
    <view class="float-save-button" @click="handleSave">
      <text class="cuIcon-check"></text>
    </view>
    
    <!-- 分类选择器 -->
    <uni-popup ref="categoryPopup" type="bottom">
      <view class="category-popup">
        <view class="popup-header">
          <view class="cancel-btn" @click="closeCategoryPicker">取消</view>
          <view class="popup-title">选择分类</view>
          <view class="clear-btn" @click="clearCategory">清除</view>
        </view>
        <scroll-view class="category-list" scroll-y>
          <view 
            class="category-item"
            v-for="category in categoryList"
            :key="category.categoryId"
            :class="{ active: selectedCategory && selectedCategory.categoryId === category.categoryId }"
            @click="selectCategory(category)">
            <text :class="category.categoryIcon"></text>
            <text class="category-name">{{ category.categoryName }}</text>
            <text class="cuIcon-check" v-if="selectedCategory && selectedCategory.categoryId === category.categoryId"></text>
          </view>
        </scroll-view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import { getBudgetDetail, addBudget, updateBudget, deleteBudget, getBudgetList } from '@/api/account'
import { getCategoryList } from '@/api/account'

export default {
  name: 'BudgetEdit',
  
  data() {
    return {
      // 是否编辑模式
      isEdit: false,
      
      // 是否是总预算
      isTotal: false,
      
      // 预算ID
      budgetId: null,
      
      // 表单数据
      formData: {
        budgetYear: new Date().getFullYear(),
        budgetMonth: new Date().getMonth() + 1,
        categoryId: null,
        budgetAmount: '',
        remark: ''
      },
      
      // 选中的月份（用于picker）
      selectedMonth: '',
      
      // 分类列表
      categoryList: [],
      
      // 选中的分类
      selectedCategory: null,
      
      // 图标映射
      iconMap: {
        '餐饮': 'cuIcon-eat',
        '购物': 'cuIcon-shop',
        '交通': 'cuIcon-taxi',
        '住房': 'cuIcon-home',
        '旅行': 'cuIcon-map',
        '医疗': 'cuIcon-appreciate',
        '学习': 'cuIcon-read',
        '娱乐': 'cuIcon-game',
        '还款': 'cuIcon-pay',
        '其他': 'cuIcon-more'
      }
    }
  },
  
  computed: {
    /**
     * 格式化月份显示
     */
    formattedMonth() {
      return `${this.formData.budgetYear}年${this.formData.budgetMonth}月`
    }
  },
  
  onLoad(options) {
    // 初始化选中月份
    const now = new Date()
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    // 判断是否是总预算
    if (options.isTotal === '1') {
      this.isTotal = true
    }
    
    // 加载分类列表
    this.loadCategories()
    
    if (options.id) {
      this.isEdit = true
      this.budgetId = options.id
      this.loadDetail()
    }
  },
  
  methods: {
    /**
     * 加载详情
     */
    async loadDetail() {
      try {
        uni.showLoading({ title: '加载中...' })
        
        const res = await getBudgetDetail(this.budgetId)
        
        uni.hideLoading()
        
        if (res.code === 200 && res.data) {
          this.formData = {
            budgetYear: res.data.budgetYear,
            budgetMonth: res.data.budgetMonth,
            categoryId: res.data.categoryId,
            budgetAmount: String(res.data.budgetAmount),
            remark: res.data.remark || ''
          }
          
          // 更新选中月份
          this.selectedMonth = `${res.data.budgetYear}-${String(res.data.budgetMonth).padStart(2, '0')}`
          
          // 设置选中的分类
          if (res.data.categoryId) {
            this.selectedCategory = {
              categoryId: res.data.categoryId,
              categoryName: res.data.categoryName
            }
          }
        }
      } catch (error) {
        uni.hideLoading()
        console.error('加载详情失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      }
    },
    
    /**
     * 加载分类列表
     */
    async loadCategories() {
      try {
        const res = await getCategoryList({
          categoryType: 'expense',
          status: '0'
        })
        
        if (res.code === 200 && res.rows) {
          this.categoryList = res.rows.map(item => ({
            ...item,
            categoryIcon: this.iconMap[item.categoryName] || 'cuIcon-more'
          }))
        }
      } catch (error) {
        console.error('加载分类列表失败：', error)
      }
    },
    
    /**
     * 月份改变
     */
    onMonthChange(e) {
      this.selectedMonth = e.detail.value
      const [year, month] = e.detail.value.split('-')
      this.formData.budgetYear = parseInt(year)
      this.formData.budgetMonth = parseInt(month)
    },
    
    /**
     * 显示分类选择器
     */
    showCategoryPicker() {
      this.$refs.categoryPopup.open()
    },
    
    /**
     * 关闭分类选择器
     */
    closeCategoryPicker() {
      this.$refs.categoryPopup.close()
    },
    
    /**
     * 选择分类
     */
    selectCategory(category) {
      this.selectedCategory = category
      this.formData.categoryId = category.categoryId
      this.closeCategoryPicker()
    },
    
    /**
     * 清除分类
     */
    clearCategory() {
      this.selectedCategory = null
      this.formData.categoryId = null
      this.closeCategoryPicker()
    },
    
    /**
     * 验证表单
     */
    validateForm() {
      if (!this.formData.budgetAmount || isNaN(this.formData.budgetAmount)) {
        uni.showToast({
          title: '请输入正确的预算金额',
          icon: 'none'
        })
        return false
      }
      
      if (parseFloat(this.formData.budgetAmount) <= 0) {
        uni.showToast({
          title: '预算金额必须大于0',
          icon: 'none'
        })
        return false
      }
      
      return true
    },
    
    /**
     * 验证分类预算总和
     */
    async validateCategoryBudgetTotal() {
      // 如果是总预算，不需要验证
      if (!this.formData.categoryId) {
        return true
      }
      
      try {
        // 获取当前月份的所有预算
        const res = await getBudgetList({
          budgetYear: this.formData.budgetYear,
          budgetMonth: this.formData.budgetMonth
        })
        
        if (res.code !== 200) {
          return true // 如果获取失败，不阻止保存
        }
        
        const budgets = res.rows || []
        
        // 找到总预算
        const totalBudgetItem = budgets.find(b => !b.categoryId)
        if (!totalBudgetItem) {
          uni.showToast({
            title: '请先设置月预算总额',
            icon: 'none'
          })
          return false
        }
        
        const totalBudget = Number(totalBudgetItem.budgetAmount) || 0
        
        // 计算其他分类预算的总和（排除当前正在编辑的预算）
        const otherCategoryTotal = budgets
          .filter(b => b.categoryId && b.budgetId !== this.budgetId)
          .reduce((sum, b) => sum + (Number(b.budgetAmount) || 0), 0)
        
        // 当前输入的金额
        const currentAmount = parseFloat(this.formData.budgetAmount)
        
        // 计算总和
        const totalCategoryBudget = otherCategoryTotal + currentAmount
        
        // 验证是否超过总预算
        if (totalCategoryBudget > totalBudget) {
          uni.showToast({
            title: `分类预算总和不能超过月预算总额（${totalBudget.toFixed(2)}）`,
            icon: 'none',
            duration: 3000
          })
          return false
        }
        
        return true
      } catch (error) {
        console.error('验证分类预算总和失败：', error)
        return true // 如果验证失败，不阻止保存
      }
    },
    
    /**
     * 保存
     */
    async handleSave() {
      if (!this.validateForm()) {
        return
      }
      
      // 验证分类预算总和
      if (!await this.validateCategoryBudgetTotal()) {
        return
      }
      
      try {
        uni.showLoading({ title: '保存中...' })
        
        const data = {
          budgetYear: this.formData.budgetYear,
          budgetMonth: this.formData.budgetMonth,
          categoryId: this.formData.categoryId,
          budgetAmount: parseFloat(this.formData.budgetAmount),
          remark: this.formData.remark
        }
        
        if (this.isEdit) {
          data.budgetId = this.budgetId
        }
        
        const res = this.isEdit 
          ? await updateBudget(data)
          : await addBudget(data)
        
        uni.hideLoading()
        
        if (res.code === 200) {
          uni.showToast({
            title: '保存成功',
            icon: 'success'
          })
          
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } else {
          uni.showToast({
            title: res.msg || '保存失败',
            icon: 'none'
          })
        }
      } catch (error) {
        uni.hideLoading()
        console.error('保存失败：', error)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    },
    
    /**
     * 删除
     */
    handleDelete() {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这个预算吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              
              const result = await deleteBudget(this.budgetId)
              
              uni.hideLoading()
              
              if (result.code === 200) {
                uni.showToast({
                  title: '删除成功',
                  icon: 'success'
                })
                
                setTimeout(() => {
                  uni.navigateBack()
                }, 1500)
              } else {
                uni.showToast({
                  title: result.msg || '删除失败',
                  icon: 'none'
                })
              }
            } catch (error) {
              uni.hideLoading()
              console.error('删除失败：', error)
              uni.showToast({
                title: '删除失败',
                icon: 'none'
              })
            }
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
  
  .back-button {
    font-size: 40rpx;
    width: 60rpx;
  }
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
  }
  
  .save-button {
    font-size: 32rpx;
    padding: 8rpx 24rpx;
    border-radius: 40rpx;
    background-color: rgba(255, 255, 255, 0.2);
    transition: all 0.2s ease;
    
    &:active {
      background-color: rgba(255, 255, 255, 0.3);
      transform: scale(0.95);
    }
  }
}

.content-container {
  height: calc(100vh - 110rpx);
  padding: 0 20rpx 40rpx;
  overflow-y: auto;
}

.form-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  padding: 20rpx 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.form-item {
  padding: 32rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  
  &:last-child {
    border-bottom: none;
  }
}

.label {
  font-size: 28rpx;
  color: $text-color;
  margin-bottom: 20rpx;
  font-weight: 500;
  
  .required {
    color: #ff3b30;
    margin-right: 4rpx;
  }
}

.input {
  width: 100%;
  font-size: 32rpx;
  color: $text-color;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  box-sizing: border-box;
  min-height: 80rpx;
}

.placeholder {
  color: rgba(91, 58, 29, 0.4);
  font-size: 28rpx;
}

.month-picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  
  .month-value {
    font-size: 32rpx;
    color: $text-color;
  }
  
  .cuIcon-calendar {
    font-size: 36rpx;
    color: $warm-color;
  }
}

.category-selector {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  
  .category-value {
    font-size: 32rpx;
    color: $text-color;
  }
  
  .placeholder {
    font-size: 32rpx;
    color: rgba(91, 58, 29, 0.3);
  }
  
  .cuIcon-right {
    font-size: 28rpx;
    color: rgba(91, 58, 29, 0.4);
  }
}

.amount-input {
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  padding: 0 20rpx;
  
  .currency {
    font-size: 36rpx;
    color: $warm-color;
    font-weight: 600;
    margin-right: 12rpx;
  }
  
  .input {
    flex: 1;
    background-color: transparent;
    padding: 20rpx 0;
    font-size: 36rpx;
    font-weight: 600;
  }
}

.textarea {
  font-size: 32rpx;
  color: $text-color;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  min-height: 200rpx;
  line-height: 1.6;
}

.char-count {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.4);
  text-align: right;
  margin-top: 12rpx;
}

.delete-button {
  background-color: rgba(255, 59, 48, 0.1);
  backdrop-filter: blur(30rpx);
  border-radius: 24rpx;
  margin-top: 30rpx;
  padding: 32rpx;
  text-align: center;
  font-size: 32rpx;
  color: #ff3b30;
  font-weight: 500;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
  
  text {
    margin-right: 12rpx;
  }
  
  &:active {
    background-color: rgba(255, 59, 48, 0.2);
    transform: scale(0.98);
  }
}

.placeholder-button {
  width: 60rpx;
}

.float-save-button {
  position: fixed;
  right: 40rpx;
  bottom: 100rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: linear-gradient(135deg, #ff9500, #ffb340);
  box-shadow: 0 12rpx 40rpx rgba(255, 149, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 56rpx;
  z-index: 999;
  transition: all 0.3s ease;
  
  &:active {
    transform: scale(0.9);
    box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
  }
}

.category-popup {
  background-color: white;
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
  max-height: 80vh;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  
  .popup-title {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-color;
  }
  
  .cancel-btn,
  .clear-btn {
    font-size: 28rpx;
    color: $warm-color;
    padding: 8rpx 16rpx;
  }
}

.category-list {
  max-height: 60vh;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 32rpx 40rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
  transition: background-color 0.2s ease;
  
  text {
    &:first-child {
      font-size: 44rpx;
      margin-right: 20rpx;
    }
  }
  
  .category-name {
    flex: 1;
    font-size: 32rpx;
    color: $text-color;
  }
  
  .cuIcon-check {
    font-size: 40rpx;
    color: $warm-color;
  }
  
  &.active {
    background-color: rgba(255, 149, 0, 0.05);
  }
  
  &:active {
    background-color: rgba(0, 0, 0, 0.03);
  }
}
</style>

