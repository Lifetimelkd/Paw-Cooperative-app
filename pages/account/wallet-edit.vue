<!--
/**
 * @description 钱包添加/编辑页面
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
      <view class="title">{{ isEdit ? '编辑钱包' : '添加钱包' }}</view>
      <view class="placeholder-button"></view>
    </view>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 钱包表单 -->
      <view class="form-card">
        <!-- 钱包名称 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            钱包名称
          </view>
          <input 
            class="input" 
            v-model="formData.walletName" 
            placeholder="请输入钱包名称"
            placeholder-class="placeholder"
            maxlength="20"
          />
        </view>
        
        <!-- 钱包类型 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            钱包类型
          </view>
          <view class="type-selector">
            <view 
              class="type-item"
              v-for="type in walletTypes"
              :key="type.value"
              :class="{ active: formData.walletType === type.value }"
              @click="selectType(type.value)">
              <text :class="type.icon"></text>
              <text class="type-name">{{ type.label }}</text>
            </view>
          </view>
        </view>
        
        <!-- 余额 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            账户余额
          </view>
          <view class="amount-input">
            <text class="currency">¥</text>
            <input 
              class="input amount-field" 
              v-model="formData.balance" 
              type="digit"
              placeholder="0.00"
              placeholder-class="placeholder"
            />
          </view>
        </view>
        
        <!-- 图标选择 -->
        <view class="form-item">
          <view class="label">选择图标</view>
          <view class="icon-selector">
            <view 
              class="icon-item"
              v-for="icon in iconOptions"
              :key="icon"
              :class="{ active: formData.icon === icon }"
              @click="selectIcon(icon)">
              <text :class="icon"></text>
            </view>
          </view>
        </view>
        
        <!-- 颜色选择 -->
        <view class="form-item">
          <view class="label">选择颜色</view>
          <view class="color-selector">
            <view 
              class="color-item"
              v-for="color in colorOptions"
              :key="color"
              :style="{ backgroundColor: color }"
              :class="{ active: formData.color === color }"
              @click="selectColor(color)">
              <text class="cuIcon-check" v-if="formData.color === color"></text>
            </view>
          </view>
        </view>
        
        <!-- 设为默认 -->
        <view class="form-item switch-item">
          <view class="label">设为默认钱包</view>
          <switch 
            :checked="formData.isDefault === 'Y'" 
            @change="handleDefaultChange"
            color="#ff9500"
          />
        </view>
        
        <!-- 状态 -->
        <view class="form-item switch-item">
          <view class="label">启用状态</view>
          <switch 
            :checked="formData.status === '0'" 
            @change="handleStatusChange"
            color="#ff9500"
          />
        </view>
      </view>
      
      <!-- 删除按钮（编辑模式） -->
      <view class="delete-button" v-if="isEdit" @click="handleDelete">
        <text class="cuIcon-delete"></text>
        删除钱包
      </view>
      
      <!-- 占位，防止内容被浮动按钮遮挡 -->
      <view style="height: 140rpx;"></view>
    </scroll-view>
    
    <!-- 浮动保存按钮 -->
    <view class="float-save-button" @click="handleSave">
      <text class="cuIcon-check"></text>
    </view>
  </view>
</template>

<script>
import { getWalletDetail, addWallet, updateWallet, deleteWallet } from '@/api/account'

export default {
  name: 'WalletEdit',
  
  data() {
    return {
      // 是否编辑模式
      isEdit: false,
      
      // 钱包ID
      walletId: null,
      
      // 表单数据
      formData: {
        walletName: '',
        walletType: 'wechat',
        balance: '',
        icon: 'cuIcon-wallet',
        color: '#07C160',
        isDefault: 'N',
        status: '0'
      },
      
      // 钱包类型选项
      walletTypes: [
        { label: '现金', value: 'cash', icon: 'cuIcon-moneybag' },
        { label: '银行卡', value: 'card', icon: 'cuIcon-vipcard' },
        { label: '支付宝', value: 'alipay', icon: 'cuIcon-pay' },
        { label: '微信', value: 'wechat', icon: 'cuIcon-weixin' },
        { label: '信用卡', value: 'credit', icon: 'cuIcon-card' },
        { label: '其他', value: 'other', icon: 'cuIcon-more' }
      ],
      
      // 图标选项
      iconOptions: [
        'cuIcon-taxi',
        'cuIcon-moneybag',
        'cuIcon-appreciatefill',
        'cuIcon-rankfill',
        'cuIcon-goods',
        'cuIcon-presentfill',
        'cuIcon-camerafill',
        'cuIcon-likefill'
      ],
      
      // 颜色选项
      colorOptions: [
        '#07C160', // 微信绿
        '#1677FF', // 支付宝蓝
        '#FF5722', // 橙红
        '#FF9500', // 橙色
        '#9C27B0', // 紫色
        '#4CAF50', // 绿色
        '#FF4081', // 粉色
        '#607D8B'  // 灰蓝
      ]
    }
  },
  
  onLoad(options) {
    if (options.id) {
      this.isEdit = true
      this.walletId = options.id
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
        
        const res = await getWalletDetail(this.walletId)
        
        uni.hideLoading()
        
        if (res.code === 200 && res.data) {
          this.formData = {
            walletName: res.data.walletName,
            walletType: res.data.walletType,
            balance: String(res.data.balance),
            icon: res.data.icon || 'cuIcon-wallet',
            color: res.data.color || '#07C160',
            isDefault: res.data.isDefault,
            status: res.data.status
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
     * 选择类型
     */
    selectType(type) {
      this.formData.walletType = type
    },
    
    /**
     * 选择图标
     */
    selectIcon(icon) {
      this.formData.icon = icon
    },
    
    /**
     * 选择颜色
     */
    selectColor(color) {
      this.formData.color = color
    },
    
    /**
     * 默认状态改变
     */
    handleDefaultChange(e) {
      this.formData.isDefault = e.detail.value ? 'Y' : 'N'
    },
    
    /**
     * 状态改变
     */
    handleStatusChange(e) {
      this.formData.status = e.detail.value ? '0' : '1'
    },
    
    /**
     * 验证表单
     */
    validateForm() {
      if (!this.formData.walletName.trim()) {
        uni.showToast({
          title: '请输入钱包名称',
          icon: 'none'
        })
        return false
      }
      
      if (!this.formData.balance || isNaN(this.formData.balance)) {
        uni.showToast({
          title: '请输入正确的余额',
          icon: 'none'
        })
        return false
      }
      
      return true
    },
    
    /**
     * 保存
     */
    async handleSave() {
      if (!this.validateForm()) {
        return
      }
      
      try {
        uni.showLoading({ title: '保存中...' })
        
        const data = {
          ...this.formData,
          balance: parseFloat(this.formData.balance)
        }
        
        if (this.isEdit) {
          data.walletId = this.walletId
        }
        
        const res = this.isEdit 
          ? await updateWallet(data)
          : await addWallet(data)
        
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
        content: '确定要删除这个钱包吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              
              const result = await deleteWallet(this.walletId)
              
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
  
  &.switch-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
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

.type-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.type-item {
  padding: 20rpx 8rpx;
  border-radius: 16rpx;
  background-color: rgba(255, 255, 255, 0.5);
  text-align: center;
  font-size: 24rpx;
  color: $text-color;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  min-height: 120rpx;
  justify-content: center;
  
  text {
    &:first-child {
      font-size: 44rpx;
    }
  }
  
  .type-name {
    font-size: 24rpx;
    line-height: 1.2;
  }
  
  &.active {
    background-color: rgba(255, 149, 0, 0.2);
    color: $warm-color;
  }
  
  &:active {
    transform: scale(0.95);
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
  }
  
  .amount-field {
    font-size: 36rpx;
    font-weight: 600;
  }
}

.icon-selector {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.icon-item {
  aspect-ratio: 1;
  min-height: 100rpx;
  border-radius: 16rpx;
  background-color: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  color: $text-color;
  transition: all 0.2s ease;
  
  &.active {
    background-color: rgba(255, 149, 0, 0.2);
    color: $warm-color;
  }
  
  &:active {
    transform: scale(0.95);
  }
}

.color-selector {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.color-item {
  aspect-ratio: 1;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: white;
  transition: all 0.2s ease;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  
  &:active {
    transform: scale(0.95);
  }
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
</style>

