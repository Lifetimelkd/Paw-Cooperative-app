<!--
/**
 * @description 资产添加/编辑页面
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
      <view class="title">{{ isEdit ? '编辑资产' : '添加资产' }}</view>
      <view class="placeholder-button"></view>
    </view>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 资产表单 -->
      <view class="form-card">
        <!-- 资产名称 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            资产名称
          </view>
          <input 
            class="input" 
            v-model="formData.assetName" 
            placeholder="请输入资产名称"
            placeholder-class="placeholder"
            maxlength="20"
          />
        </view>
        
        <!-- 资产类型 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            资产类型
          </view>
          <view class="type-grid">
            <view 
              class="type-item"
              v-for="type in assetTypes"
              :key="type.value"
              :class="{ active: formData.assetType === type.value }"
              @click="selectType(type.value)">
              <text :class="type.icon"></text>
              <text class="type-name">{{ type.label }}</text>
            </view>
          </view>
        </view>
        
        <!-- 资产金额 -->
        <view class="form-item">
          <view class="label">
            <text class="required">*</text>
            资产金额
          </view>
          <view class="amount-input">
            <text class="currency">¥</text>
            <input 
              class="input" 
              v-model="formData.amount" 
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
        删除资产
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
import { getAssetDetail, addAsset, updateAsset, deleteAsset } from '@/api/account'

export default {
  name: 'AssetEdit',
  
  data() {
    return {
      // 是否编辑模式
      isEdit: false,
      
      // 资产ID
      assetId: null,
      
      // 表单数据
      formData: {
        assetName: '',
        assetType: 'deposit',
        amount: '',
        remark: ''
      },
      
      // 资产类型选项
      assetTypes: [
        { label: '活期存款', value: 'deposit', icon: 'cuIcon-pay' },
        { label: '定期存款', value: 'fixed', icon: 'cuIcon-time' },
        { label: '基金', value: 'fund', icon: 'cuIcon-appreciate' },
        { label: '股票', value: 'stock', icon: 'cuIcon-upstage' },
        { label: '理财产品', value: 'wealth', icon: 'cuIcon-rankfill' },
        { label: '房产', value: 'estate', icon: 'cuIcon-home' },
        { label: '车辆', value: 'vehicle', icon: 'cuIcon-taxi' },
        { label: '其他', value: 'other', icon: 'cuIcon-more' }
      ]
    }
  },
  
  onLoad(options) {
    if (options.id) {
      this.isEdit = true
      this.assetId = options.id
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
        
        const res = await getAssetDetail(this.assetId)
        
        uni.hideLoading()
        
        if (res.code === 200 && res.data) {
          this.formData = {
            assetName: res.data.assetName,
            assetType: res.data.assetType,
            amount: String(res.data.amount),
            remark: res.data.remark || ''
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
      this.formData.assetType = type
    },
    
    /**
     * 验证表单
     */
    validateForm() {
      if (!this.formData.assetName.trim()) {
        uni.showToast({
          title: '请输入资产名称',
          icon: 'none'
        })
        return false
      }
      
      if (!this.formData.amount || isNaN(this.formData.amount)) {
        uni.showToast({
          title: '请输入正确的金额',
          icon: 'none'
        })
        return false
      }
      
      if (parseFloat(this.formData.amount) < 0) {
        uni.showToast({
          title: '金额不能为负数',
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
          amount: parseFloat(this.formData.amount)
        }
        
        if (this.isEdit) {
          data.assetId = this.assetId
        }
        
        const res = this.isEdit 
          ? await updateAsset(data)
          : await addAsset(data)
        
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
        content: '确定要删除这个资产吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              
              const result = await deleteAsset(this.assetId)
              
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

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.type-item {
  padding: 24rpx 0;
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
  
  text {
    &:first-child {
      font-size: 44rpx;
    }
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
</style>

