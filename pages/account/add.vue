<!--
/**
 * @description 添加记账页面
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
      <view class="title">添加记账</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 收入/支出切换 -->
    <view class="tab-container">
      <view class="tab income" 
        :class="{ active: formData.recordType === 'income' }"
        @click="switchType('income')">收入</view>
      <view class="tab expense" 
        :class="{ active: formData.recordType === 'expense' }"
        @click="switchType('expense')">支出</view>
    </view>
    
    <scroll-view class="form-container" scroll-y>
      <!-- 分类选择 -->
      <view class="category-container">
        <view class="category-list" :style="{ transform: `translateX(${categoryScrollX}rpx)` }">
          <view class="category-item" 
            v-for="category in currentCategories" 
            :key="category.categoryId"
            @click="selectCategory(category)">
            <view class="category-icon" 
              :class="{ 
                active: formData.categoryId === category.categoryId,
                income: formData.recordType === 'income',
                expense: formData.recordType === 'expense'
              }">
              <text class="icon-text">{{ getCategoryEmoji(category.categoryName) }}</text>
            </view>
            <view class="category-name">{{ category.categoryName }}</view>
          </view>
        </view>
      </view>
      
      <!-- 备注输入 -->
      <view class="note-input">
        <view class="input-row">
          <text class="input-label">备注</text>
          <input class="input-field" 
            v-model="formData.remark" 
            placeholder="请输入备注"
            placeholder-class="placeholder-text" />
        </view>
        <view class="date-row" @click="showDatePicker = true">
          <text class="cuIcon-calendar"></text>
          <text>{{ formData.recordDate || formatDate(new Date()) }}</text>
          <text class="cuIcon-down"></text>
        </view>
      </view>
      
      <!-- 账户选择 -->
      <view class="wallet-selector">
        <view class="selector-label">账户</view>
        <picker v-if="wallets.length > 0" 
          mode="selector" :range="wallets" range-key="walletName" 
          :value="walletIndex" @change="onWalletChange">
          <view class="selector-value">
            <text class="cuIcon-wallet"></text>
            {{ wallets[walletIndex].walletName }}
            <text class="cuIcon-right"></text>
          </view>
        </picker>
        <view v-else class="no-wallet-hint" @click="goToAddWallet">
          <text>暂无账户，点击添加</text>
          <text class="cuIcon-right"></text>
        </view>
      </view>
      
      <!-- 金额显示 -->
      <view class="amount-display">{{ currentAmount }}</view>
    </scroll-view>
    
    <!-- 数字键盘 -->
    <view class="keypad">
      <view class="key" 
        v-for="key in keypadKeys" 
        :key="key.value"
        :class="key.class"
        @click="handleKeyPress(key)">
        <text v-if="key.icon" :class="key.icon"></text>
        <text v-else>{{ key.label }}</text>
      </view>
    </view>
    
    <!-- 日期选择器 -->
    <picker
      v-if="showDatePicker"
      mode="date"
      :value="formData.recordDate"
      @change="onDateChange"
      @cancel="showDatePicker = false">
    </picker>
  </view>
</template>

<script>
import { addRecord, updateRecord, getCategoryList, getRecordDetail, getWalletList } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountAdd',
  data() {
    return {
      // 是否编辑模式
      isEdit: false,
      recordId: null,
      
      // 表单数据
      formData: {
        recordType: 'expense', // 'income' 或 'expense'
        categoryId: null,
        amount: 0,
        walletId: null,
        recordDate: '',
        remark: ''
      },
      
      // 分类列表
      incomeCategories: [],
      expenseCategories: [],
      
      // 钱包列表
      wallets: [],
      walletIndex: 0,
      
      // 当前输入的金额字符串
      amountStr: '0',
      
      // 日期选择器
      showDatePicker: false,
      
      // 分类滚动位置
      categoryScrollX: 0,
      
      // 数字键盘配置
      keypadKeys: [
        { value: '1', label: '1', class: '' },
        { value: '2', label: '2', class: '' },
        { value: '3', label: '3', class: '' },
        { value: '+', label: '+', class: 'operator' },
        { value: '4', label: '4', class: '' },
        { value: '5', label: '5', class: '' },
        { value: '6', label: '6', class: '' },
        { value: '-', label: '-', class: 'operator' },
        { value: '7', label: '7', class: '' },
        { value: '8', label: '8', class: '' },
        { value: '9', label: '9', class: '' },
        { value: '=', label: '=', class: 'operator' },
        { value: '.', label: '.', class: '' },
        { value: '0', label: '0', class: '' },
        { value: 'backspace', icon: 'cuIcon-deletefill', class: 'operator' },
        { value: 'ok', label: '完成', class: 'add-btn' }
      ]
    }
  },
  
  computed: {
    /**
     * 当前分类列表
     */
    currentCategories() {
      return this.formData.recordType === 'income' ? this.incomeCategories : this.expenseCategories
    },
    
    /**
     * 当前金额显示
     */
    currentAmount() {
      return this.amountStr || '0.00'
    }
  },
  
  async onLoad(options) {
    // 初始化日期为今天
    this.formData.recordDate = this.formatDate(new Date())
    
    // 判断是否编辑模式
    if (options.id) {
      this.isEdit = true
      this.recordId = options.id
    }
    
    // 先加载分类和钱包
    await Promise.all([
      this.loadCategories(),
      this.loadWallets()
    ])
    
    // 如果是编辑模式，加载记账详情
    if (this.isEdit) {
      await this.loadRecordDetail()
    }
  },
  
  methods: {
    /**
     * 加载分类列表
     */
    async loadCategories() {
      try {
        const res = await getCategoryList()
        if (res.code === 200) {
          // 预设分类数据
          const defaultIncomeCategories = [
            { categoryId: 101, categoryName: '工资', categoryType: 'income', icon: 'cuIcon-profile' },
            { categoryId: 102, categoryName: '理财', categoryType: 'income', icon: 'cuIcon-appreciate' },
            { categoryId: 103, categoryName: '红包', categoryType: 'income', icon: 'cuIcon-redpacket' },
            { categoryId: 104, categoryName: '转账', categoryType: 'income', icon: 'cuIcon-transfer' },
            { categoryId: 105, categoryName: '兼职', categoryType: 'income', icon: 'cuIcon-deliver' },
            { categoryId: 106, categoryName: '奖金', categoryType: 'income', icon: 'cuIcon-medal' },
            { categoryId: 107, categoryName: '其他', categoryType: 'income', icon: 'cuIcon-more' }
          ]
          
          const defaultExpenseCategories = [
            { categoryId: 201, categoryName: '餐饮', categoryType: 'expense', icon: 'cuIcon-fork' },
            { categoryId: 202, categoryName: '购物', categoryType: 'expense', icon: 'cuIcon-shop' },
            { categoryId: 203, categoryName: '交通', categoryType: 'expense', icon: 'cuIcon-taxi' },
            { categoryId: 204, categoryName: '住房', categoryType: 'expense', icon: 'cuIcon-home' },
            { categoryId: 205, categoryName: '旅行', categoryType: 'expense', icon: 'cuIcon-location' },
            { categoryId: 206, categoryName: '医疗', categoryType: 'expense', icon: 'cuIcon-creative' },
            { categoryId: 207, categoryName: '学习', categoryType: 'expense', icon: 'cuIcon-read' },
            { categoryId: 208, categoryName: '娱乐', categoryType: 'expense', icon: 'cuIcon-game' },
            { categoryId: 209, categoryName: '还款', categoryType: 'expense', icon: 'cuIcon-pay' },
            { categoryId: 210, categoryName: '其他', categoryType: 'expense', icon: 'cuIcon-more' }
          ]
          
          // 如果后端返回了数据，使用后端数据；否则使用预设数据
          if (res.rows && res.rows.length > 0) {
            this.incomeCategories = res.rows.filter(c => c.categoryType === 'income')
            this.expenseCategories = res.rows.filter(c => c.categoryType === 'expense')
          } else {
            this.incomeCategories = defaultIncomeCategories
            this.expenseCategories = defaultExpenseCategories
          }
          
          // 默认选择第一个分类
          if (!this.formData.categoryId && this.currentCategories.length > 0) {
            this.formData.categoryId = this.currentCategories[0].categoryId
          }
        }
      } catch (error) {
        console.error('加载分类列表失败：', error)
      }
    },
    
    /**
     * 加载钱包列表
     */
    async loadWallets() {
      try {
        const res = await getWalletList({ status: '0' })
        if (res.code === 200) {
          this.wallets = res.rows || []
          
          // 默认选择默认钱包或第一个钱包
          if (this.wallets.length > 0) {
            const defaultWallet = this.wallets.find(w => w.isDefault === 'Y')
            this.walletIndex = defaultWallet ? this.wallets.indexOf(defaultWallet) : 0
            this.formData.walletId = this.wallets[this.walletIndex].walletId
          }
        }
      } catch (error) {
        console.error('加载钱包列表失败：', error)
      }
    },
    
    /**
     * 加载记账详情（编辑模式）
     */
    async loadRecordDetail() {
      try {
        uni.showLoading({ title: '加载中...' })
        
        const res = await getRecordDetail(this.recordId)
        
        uni.hideLoading()
        
        if (res.code === 200 && res.data) {
          const record = res.data
          
          // 设置表单数据
          this.formData = {
            recordType: record.recordType || 'expense',
            categoryId: record.categoryId || null,
            amount: record.amount || 0,
            walletId: record.walletId || null,
            recordDate: record.recordDate || this.formatDate(new Date()),
            remark: record.remark || ''
          }
          
          // 设置金额字符串
          this.amountStr = String(record.amount || 0)
          
          // 设置钱包索引
          if (this.formData.walletId && this.wallets.length > 0) {
            const index = this.wallets.findIndex(w => w.walletId === this.formData.walletId)
            if (index !== -1) {
              this.walletIndex = index
            }
          }
        } else {
          uni.showToast({
            title: res.msg || '加载失败',
            icon: 'none'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } catch (error) {
        uni.hideLoading()
        console.error('加载记账详情失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    },
    
    /**
     * 切换类型
     */
    switchType(type) {
      this.formData.recordType = type
      
      // 切换类型后重新选择第一个分类
      if (this.currentCategories.length > 0) {
        this.formData.categoryId = this.currentCategories[0].categoryId
      }
    },
    
    /**
     * 选择分类
     */
    selectCategory(category) {
      this.formData.categoryId = category.categoryId
    },
    
    /**
     * 日期变化
     */
    onDateChange(e) {
      this.formData.recordDate = e.detail.value
      this.showDatePicker = false
    },
    
    /**
     * 钱包变化
     */
    onWalletChange(e) {
      this.walletIndex = e.detail.value
      this.formData.walletId = this.wallets[e.detail.value].walletId
    },
    
    /**
     * 处理键盘按键
     */
    handleKeyPress(key) {
      if (key.value === 'ok') {
        this.save()
        return
      }
      
      if (key.value === 'backspace') {
        if (this.amountStr.length > 1) {
          this.amountStr = this.amountStr.slice(0, -1)
        } else {
          this.amountStr = '0'
        }
        return
      }
      
      // 运算符处理（简化实现）
      if (['+', '-', '='].includes(key.value)) {
        return
      }
      
      // 数字和小数点输入
      if (this.amountStr === '0' && key.value !== '.') {
        this.amountStr = key.value
      } else {
        // 限制只有一个小数点
        if (key.value === '.' && this.amountStr.includes('.')) {
          return
        }
        // 限制小数点后两位
        if (this.amountStr.includes('.')) {
          const parts = this.amountStr.split('.')
          if (parts[1] && parts[1].length >= 2) {
            return
          }
        }
        this.amountStr += key.value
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
     * 验证表单
     */
    validateForm() {
      if (!this.formData.categoryId) {
        uni.showToast({
          title: '请选择分类',
          icon: 'none'
        })
        return false
      }
      
      const amount = parseFloat(this.amountStr)
      if (isNaN(amount) || amount <= 0) {
        uni.showToast({
          title: '请输入正确的金额',
          icon: 'none'
        })
        return false
      }
      
      if (!this.formData.walletId) {
        if (this.wallets.length === 0) {
          uni.showToast({
            title: '请先在资产页面添加账户',
            icon: 'none',
            duration: 2000
          })
        } else {
          uni.showToast({
            title: '请选择账户',
            icon: 'none'
          })
        }
        return false
      }
      
      return true
    },
    
    /**
     * 保存记账
     */
    async save() {
      if (!this.validateForm()) {
        return
      }
      
      try {
        uni.showLoading({ title: '保存中...' })
        
        const data = {
          ...this.formData,
          amount: parseFloat(this.amountStr)
        }
        
        // 如果是编辑模式，添加记账ID
        if (this.isEdit) {
          data.recordId = this.recordId
        }
        
        let res
        if (this.isEdit) {
          res = await updateRecord(data)
        } else {
          res = await addRecord(data)
        }
        
        uni.hideLoading()
        
        if (res.code === 200) {
          uni.showToast({
            title: this.isEdit ? '修改成功' : '添加成功',
            icon: 'success'
          })
          
          // 延迟返回
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } catch (error) {
        uni.hideLoading()
        console.error('保存记账失败：', error)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    },
    
    /**
     * 返回
     */
    goBack() {
      uni.navigateBack()
    },
    
    /**
     * 跳转到添加钱包页面
     */
    goToAddWallet() {
      uni.showToast({
        title: '请先在资产页面添加账户',
        icon: 'none',
        duration: 2000
      })
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/account/assets'
        })
      }, 2000)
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

.tab-container {
  display: flex;
  width: 100%;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  background-color: $warm-color;
}

.tab {
  width: 50%;
  padding: 30rpx 0;
  text-align: center;
  font-size: 32rpx;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  color: rgba(255, 255, 255, 0.7);
  position: relative;
  
  &.active {
    color: white;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 25%;
      width: 50%;
      height: 6rpx;
      background-color: white;
      border-radius: 6rpx 6rpx 0 0;
    }
  }
}

.form-container {
  flex: 1;
  overflow-y: auto;
}

.category-container {
  padding: 40rpx 20rpx;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  margin: 30rpx 20rpx 0;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
  overflow-x: hidden;
}

.category-list {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  transition: transform 0.3s ease;
  
  &::-webkit-scrollbar {
    display: none;
  }
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 24rpx;
  min-width: 120rpx;
}

.category-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
  transition: all 0.3s ease;
  background-color: rgba(255, 149, 0, 0.1);
  
  .icon-text {
    font-size: 48rpx;
    line-height: 1;
  }
  
  &.active.income {
    background-color: #4096ff;
    box-shadow: 0 8rpx 30rpx rgba(64, 150, 255, 0.3);
  }
  
  &.active.expense {
    background-color: #ff9500;
    box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
  }
}

.category-name {
  font-size: 24rpx;
}

.note-input {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  padding: 30rpx;
  margin: 30rpx 20rpx 0;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.input-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(91, 58, 29, 0.2);
  padding: 20rpx 0;
}

.input-label {
  font-size: 28rpx;
  color: $text-color;
  min-width: 80rpx;
  margin-right: 20rpx;
}

.input-field {
  flex: 1;
  border: none;
  font-size: 28rpx;
  background-color: transparent;
  color: $text-color;
  padding: 0;
}

.placeholder-text {
  color: rgba(91, 58, 29, 0.5);
}

.date-row {
  display: flex;
  align-items: center;
  margin-top: 30rpx;
  font-size: 28rpx;
  color: $text-color;
  gap: 20rpx;
}

.wallet-selector {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  padding: 30rpx;
  margin: 30rpx 20rpx 0;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.selector-label {
  font-size: 28rpx;
  color: $text-color;
}

.selector-value {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 28rpx;
  color: $text-color;
}

.no-wallet-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.6);
  padding: 10rpx 0;
  
  &:active {
    opacity: 0.7;
  }
}

.amount-display {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  padding: 40rpx;
  text-align: right;
  font-size: 60rpx;
  font-weight: 600;
  margin: 30rpx 20rpx;
  color: $text-color;
  border-radius: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.keypad {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 -8rpx 40rpx rgba(0, 0, 0, 0.05);
}

.key {
  padding: 40rpx 0;
  text-align: center;
  font-size: 48rpx;
  font-weight: 500;
  border-right: 1px solid rgba(255, 255, 255, 0.3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  user-select: none;
  transition: background-color 0.2s;
  color: $text-color;
  
  &:active {
    background-color: rgba(255, 255, 255, 0.5);
  }
  
  &.operator {
    color: #999;
  }
  
  &.add-btn {
    color: white;
    font-size: 32rpx;
    background: linear-gradient(135deg, $warm-color, $warm-color-light);
    
    &:active {
      background: linear-gradient(135deg, $warm-color-dark, $warm-color);
    }
  }
}
</style>

