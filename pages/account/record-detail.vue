<!--
/**
 * @description 记账记录详情页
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
      <view class="title">记账详情</view>
      <view class="options-button" @click="showOptions">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <scroll-view class="content-container" scroll-y v-if="recordData">
      <!-- 金额卡片 -->
      <view class="amount-card">
        <view class="type-badge" :class="recordData.recordType">
          {{ recordData.recordType === 'income' ? '收入' : '支出' }}
        </view>
        <view class="amount" :class="recordData.recordType">
          {{ recordData.recordType === 'income' ? '+' : '-' }}{{ Number(recordData.amount || 0).toFixed(2) }}
        </view>
        <view class="category">
          <text :class="recordData.categoryIcon"></text>
          {{ recordData.categoryName }}
        </view>
      </view>
      
      <!-- 详情信息 -->
      <view class="detail-card">
        <view class="detail-item">
          <view class="label">
            <text class="cuIcon-calendar"></text>
            记账日期
          </view>
          <view class="value">{{ recordData.recordDate }}</view>
        </view>
        
        <view class="detail-item">
          <view class="label">
            <text class="cuIcon-wallet"></text>
            账户钱包
          </view>
          <view class="value">{{ recordData.walletName || '未知账户' }}</view>
        </view>
        
        <view class="detail-item">
          <view class="label">
            <text class="cuIcon-edit"></text>
            备注信息
          </view>
          <view class="value remark">{{ recordData.remark || '无' }}</view>
        </view>
        
        <view class="detail-item">
          <view class="label">
            <text class="cuIcon-time"></text>
            创建时间
          </view>
          <view class="value">{{ recordData.createTime }}</view>
        </view>
        
        <view class="detail-item" v-if="recordData.updateTime">
          <view class="label">
            <text class="cuIcon-refresh"></text>
            更新时间
          </view>
          <view class="value">{{ recordData.updateTime }}</view>
        </view>
      </view>
      
      <!-- 操作按钮 -->
      <view class="action-buttons">
        <view class="action-button delete" @click="handleDelete">
          <text class="cuIcon-delete"></text>
          删除
        </view>
        <view class="action-button edit" @click="handleEdit">
          <text class="cuIcon-edit"></text>
          编辑
        </view>
      </view>
    </scroll-view>
    
    <!-- 加载中 -->
    <view class="loading-container" v-if="loading">
      <text class="cuIcon-loading loading-icon"></text>
      <text>加载中...</text>
    </view>
    
    <!-- 操作菜单 -->
    <uni-popup ref="optionsPopup" type="bottom">
      <view class="options-menu">
        <view class="option-item" @click="handleEdit">
          <text class="cuIcon-edit"></text>
          编辑记账
        </view>
        <view class="option-item" @click="handleDelete">
          <text class="cuIcon-delete"></text>
          删除记账
        </view>
        <view class="option-item cancel" @click="closeOptions">
          取消
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import { getRecordDetail, deleteRecord } from '@/api/account'

export default {
  name: 'AccountRecordDetail',
  
  data() {
    return {
      // 记账ID
      recordId: null,
      
      // 记账数据
      recordData: null,
      
      // 加载状态
      loading: false,
      
      // 分类图标映射
      iconMap: {
        // 收入分类
        '工资': 'cuIcon-profile',
        '理财': 'cuIcon-appreciate',
        '红包': 'cuIcon-redpacket',
        '转账': 'cuIcon-transfer',
        '兼职': 'cuIcon-deliver',
        '奖金': 'cuIcon-medal',
        // 支出分类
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
  
  onLoad(options) {
    if (options.id) {
      this.recordId = options.id
      this.loadDetail()
    } else {
      uni.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  },
  
  methods: {
    /**
     * 加载详情
     */
    async loadDetail() {
      try {
        this.loading = true
        
        const res = await getRecordDetail(this.recordId)
        
        if (res.code === 200 && res.data) {
          this.recordData = {
            ...res.data,
            categoryIcon: this.iconMap[res.data.categoryName] || 'cuIcon-more'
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
        console.error('加载详情失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 显示操作菜单
     */
    showOptions() {
      this.$refs.optionsPopup.open()
    },
    
    /**
     * 关闭操作菜单
     */
    closeOptions() {
      this.$refs.optionsPopup.close()
    },
    
    /**
     * 编辑记账
     */
    handleEdit() {
      this.closeOptions()
      uni.navigateTo({
        url: `/pages/account/add?id=${this.recordId}&isEdit=true`
      })
    },
    
    /**
     * 删除记账
     */
    handleDelete() {
      this.closeOptions()
      
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条记账记录吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              
              const result = await deleteRecord(this.recordId)
              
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
  
  .back-button,
  .options-button {
    font-size: 40rpx;
    width: 60rpx;
    cursor: pointer;
    transition: transform 0.2s ease;
    
    &:active {
      transform: scale(0.9);
    }
  }
  
  .title {
    font-size: 36rpx;
    font-weight: 600;
  }
}

.content-container {
  height: calc(100vh - 110rpx);
  padding: 0 20rpx 40rpx;
  overflow-y: auto;
}

.amount-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  padding: 60rpx 40rpx;
  text-align: center;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.type-badge {
  display: inline-block;
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  font-size: 24rpx;
  margin-bottom: 20rpx;
  
  &.income {
    background-color: rgba(64, 150, 255, 0.1);
    color: #4096ff;
  }
  
  &.expense {
    background-color: rgba(255, 149, 0, 0.1);
    color: $warm-color;
  }
}

.amount {
  font-size: 80rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
  
  &.income {
    color: #4096ff;
  }
  
  &.expense {
    color: $warm-color;
  }
}

.category {
  font-size: 32rpx;
  color: $text-color;
  
  text {
    margin-right: 12rpx;
  }
}

.detail-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  padding: 20rpx 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.detail-item {
  padding: 32rpx 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  
  &:last-child {
    border-bottom: none;
  }
}

.label {
  font-size: 28rpx;
  color: rgba(91, 58, 29, 0.6);
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  
  text {
    margin-right: 12rpx;
  }
}

.value {
  font-size: 32rpx;
  color: $text-color;
  font-weight: 500;
  
  &.remark {
    line-height: 1.6;
  }
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
  padding: 0 0 40rpx;
}

.action-button {
  flex: 1;
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 24rpx;
  padding: 32rpx;
  text-align: center;
  font-size: 32rpx;
  font-weight: 500;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
  
  text {
    margin-right: 12rpx;
  }
  
  &.delete {
    color: #ff3b30;
    
    &:active {
      background-color: rgba(255, 59, 48, 0.1);
      transform: scale(0.98);
    }
  }
  
  &.edit {
    color: $warm-color;
    
    &:active {
      background-color: rgba(255, 149, 0, 0.1);
      transform: scale(0.98);
    }
  }
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
  color: rgba(91, 58, 29, 0.6);
  font-size: 28rpx;
  
  .loading-icon {
    font-size: 64rpx;
    margin-bottom: 20rpx;
    animation: rotate 1s linear infinite;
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

.options-menu {
  background-color: white;
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
}

.option-item {
  padding: 40rpx;
  text-align: center;
  font-size: 32rpx;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  transition: background-color 0.2s ease;
  
  text {
    margin-right: 12rpx;
  }
  
  &:active {
    background-color: rgba(0, 0, 0, 0.03);
  }
  
  &.cancel {
    margin-top: 16rpx;
    color: rgba(91, 58, 29, 0.6);
    border-bottom: none;
  }
}
</style>

