<!--
/**
 * @description 资产管理页面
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
      <view class="title">资产</view>
      <view class="options-button">
        <text class="cuIcon-more"></text>
      </view>
    </view>
    
    <!-- 资产概览 -->
    <view class="asset-overview">
      <view class="asset-label">
        净资产 <text class="cuIcon-question"></text>
      </view>
      <view class="asset-value">{{ Number(netAssets || 0).toFixed(2) }}</view>
      
      <view class="asset-details">
        <view class="asset-detail">
          <view class="detail-label">总资产</view>
          <view class="detail-value">{{ Number(totalAssets || 0).toFixed(2) }}</view>
        </view>
        <view class="asset-detail">
          <view class="detail-label">总负债</view>
          <view class="detail-value">{{ Number(totalDebts || 0).toFixed(2) }}</view>
        </view>
      </view>
    </view>
    
    <scroll-view class="content-container" scroll-y>
      <!-- 账户钱包列表 -->
      <view class="section-card">
        <view class="section-header" @click="toggleSection('wallet')">
          <view class="section-title">
            <text class="cuIcon-wallet"></text>
            账户钱包
          </view>
          <view class="section-info">
            <text class="section-amount">{{ Number(walletTotalBalance || 0).toFixed(2) }}</text>
            <text class="cuIcon-down" :class="{ rotate: sectionExpanded.wallet }"></text>
          </view>
        </view>
        
        <view class="section-body" v-if="sectionExpanded.wallet">
          <view class="wallet-item" 
            v-for="wallet in wallets" 
            :key="wallet.walletId"
            @click="editWallet(wallet)">
            <view class="wallet-icon" :style="wallet.iconBgStyle">
              <text :class="wallet.iconClass"></text>
            </view>
            <view class="wallet-info">
              <view class="wallet-name">{{ wallet.walletName }}</view>
              <view class="wallet-type">{{ getWalletTypeName(wallet.walletType) }}</view>
            </view>
            <view class="wallet-balance">{{ Number(wallet.balance || 0).toFixed(2) }}</view>
          </view>
          
          <view class="add-item-button" @click="addWallet">
            <text class="cuIcon-add"></text>
            添加账户
          </view>
        </view>
      </view>
      
      <!-- 资产列表 -->
      <view class="section-card">
        <view class="section-header" @click="toggleSection('asset')">
          <view class="section-title">
            <text class="cuIcon-appreciate"></text>
            资产总览
          </view>
          <view class="section-info">
            <text class="section-amount">{{ Number(assetTotalAmount || 0).toFixed(2) }}</text>
            <text class="cuIcon-down" :class="{ rotate: sectionExpanded.asset }"></text>
          </view>
        </view>
        
        <view class="section-body" v-if="sectionExpanded.asset">
          <view class="asset-item" 
            v-for="asset in assets" 
            :key="asset.assetId"
            @click="editAsset(asset)">
            <view class="asset-icon">
              <text :class="asset.iconClass"></text>
            </view>
            <view class="asset-info">
              <view class="asset-name">{{ asset.assetName }}</view>
              <view class="asset-type">{{ getAssetTypeName(asset.assetType) }}</view>
            </view>
            <view class="asset-amount">{{ Number(asset.amount || 0).toFixed(2) }}</view>
          </view>
          
          <view class="add-item-button" @click="addAsset">
            <text class="cuIcon-add"></text>
            添加资产
          </view>
        </view>
      </view>
      
      <!-- 负债列表 -->
      <view class="section-card">
        <view class="section-header" @click="toggleSection('debt')">
          <view class="section-title">
            <text class="cuIcon-pay"></text>
            负债总览
          </view>
          <view class="section-info">
            <text class="section-amount">{{ Number(debtTotalAmount || 0).toFixed(2) }}</text>
            <text class="cuIcon-down" :class="{ rotate: sectionExpanded.debt }"></text>
          </view>
        </view>
        
        <view class="section-body" v-if="sectionExpanded.debt">
          <view class="debt-item" 
            v-for="debt in debts" 
            :key="debt.debtId"
            @click="editDebt(debt)">
            <view class="debt-icon">
              <text :class="debt.iconClass"></text>
            </view>
            <view class="debt-info">
              <view class="debt-name">{{ debt.debtName }}</view>
              <view class="debt-type">{{ getDebtTypeName(debt.debtType) }}</view>
            </view>
            <view class="debt-amount">{{ Number(debt.amount || 0).toFixed(2) }}</view>
          </view>
          
          <view class="add-item-button" @click="addDebt">
            <text class="cuIcon-add"></text>
            添加负债
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getWalletList, getAssetList, getDebtList } from '@/api/account'
import { toast } from '@/utils/common'

export default {
  name: 'AccountAssets',
  data() {
    return {
      // 钱包列表
      wallets: [],
      
      // 资产列表
      assets: [],
      
      // 负债列表
      debts: [],
      
      // 展开状态
      sectionExpanded: {
        wallet: true,
        asset: true,
        debt: true
      },
      
      // 加载状态
      loading: false
    }
  },
  
  computed: {
    /**
     * 钱包总余额
     */
    walletTotalBalance() {
      return this.wallets.reduce((sum, wallet) => {
        const balance = Number(wallet.balance) || 0
        return sum + balance
      }, 0)
    },
    
    /**
     * 资产总金额
     */
    assetTotalAmount() {
      return this.assets.reduce((sum, asset) => {
        const amount = Number(asset.amount) || 0
        return sum + amount
      }, 0)
    },
    
    /**
     * 负债总金额
     */
    debtTotalAmount() {
      return this.debts.reduce((sum, debt) => {
        const amount = Number(debt.amount) || 0
        return sum + amount
      }, 0)
    },
    
    /**
     * 总资产
     */
    totalAssets() {
      return this.walletTotalBalance + this.assetTotalAmount
    },
    
    /**
     * 总负债
     */
    totalDebts() {
      return this.debtTotalAmount
    },
    
    /**
     * 净资产
     */
    netAssets() {
      return this.totalAssets - this.totalDebts
    }
  },
  
  onLoad() {
    this.loadData()
  },
  
  onShow() {
    this.loadData()
  },
  
  onPullDownRefresh() {
    this.loadData().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    /**
     * 加载数据
     */
    async loadData() {
      try {
        this.loading = true
        
        // 并行加载所有数据
        const [walletsRes, assetsRes, debtsRes] = await Promise.all([
          getWalletList({ status: '0' }),
          getAssetList(),
          getDebtList()
        ])
        
        if (walletsRes.code === 200) {
          this.wallets = (walletsRes.rows || []).map(wallet => ({
            ...wallet,
            balance: Number(wallet.balance) || 0,
            iconClass: wallet.icon || this.getWalletIcon(wallet.walletType),
            iconBgStyle: { backgroundColor: wallet.color || '#ff9500' }
          }))
        }
        
        if (assetsRes.code === 200) {
          this.assets = (assetsRes.rows || []).map(asset => ({
            ...asset,
            amount: Number(asset.amount) || 0,
            iconClass: this.getAssetIcon(asset.assetType)
          }))
        }
        
        if (debtsRes.code === 200) {
          this.debts = (debtsRes.rows || []).map(debt => ({
            ...debt,
            amount: Number(debt.amount) || 0,
            iconClass: this.getDebtIcon(debt.debtType)
          }))
        }
      } catch (error) {
        console.error('加载数据失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 切换分区展开/折叠
     */
    toggleSection(section) {
      this.sectionExpanded[section] = !this.sectionExpanded[section]
    },
    
    /**
     * 获取钱包图标
     */
    getWalletIcon(walletType) {
      const iconMap = {
        'cash': 'cuIcon-moneybag',
        'card': 'cuIcon-rankfill',
        'alipay': 'cuIcon-roundadd',
        'wechat': 'cuIcon-weixin',
        'credit': 'cuIcon-card',
        'other': 'cuIcon-wallet'
      }
      return iconMap[walletType] || 'cuIcon-wallet'
    },
    
    /**
     * 获取钱包类型名称
     */
    getWalletTypeName(walletType) {
      const nameMap = {
        'cash': '现金',
        'card': '银行卡',
        'alipay': '支付宝',
        'wechat': '微信',
        'credit': '信用卡',
        'other': '其他'
      }
      return nameMap[walletType] || '其他'
    },
    
    /**
     * 获取资产图标
     */
    getAssetIcon(assetType) {
      const iconMap = {
        'deposit': 'cuIcon-pay',
        'fixed': 'cuIcon-lock',
        'fund': 'cuIcon-appreciate',
        'stock': 'cuIcon-rank',
        'wealth': 'cuIcon-hot',
        'estate': 'cuIcon-home',
        'vehicle': 'cuIcon-taxi',
        'other': 'cuIcon-more'
      }
      return iconMap[assetType] || 'cuIcon-more'
    },
    
    /**
     * 获取资产类型名称
     */
    getAssetTypeName(assetType) {
      const nameMap = {
        'deposit': '活期存款',
        'fixed': '定期存款',
        'fund': '基金',
        'stock': '股票',
        'wealth': '理财产品',
        'estate': '房产',
        'vehicle': '车辆',
        'other': '其他'
      }
      return nameMap[assetType] || '其他'
    },
    
    /**
     * 获取负债图标
     */
    getDebtIcon(debtType) {
      const iconMap = {
        'credit': 'cuIcon-card',
        'housing': 'cuIcon-home',
        'car': 'cuIcon-taxi',
        'consumer': 'cuIcon-shop',
        'loan': 'cuIcon-pay',
        'other': 'cuIcon-more'
      }
      return iconMap[debtType] || 'cuIcon-more'
    },
    
    /**
     * 获取负债类型名称
     */
    getDebtTypeName(debtType) {
      const nameMap = {
        'credit': '信用卡',
        'housing': '房贷',
        'car': '车贷',
        'consumer': '消费贷',
        'loan': '个人借款',
        'other': '其他'
      }
      return nameMap[debtType] || '其他'
    },
    
    /**
     * 添加/编辑钱包
     */
    addWallet() {
      uni.navigateTo({
        url: '/pages/account/wallet-edit'
      })
    },
    
    editWallet(wallet) {
      uni.navigateTo({
        url: `/pages/account/wallet-edit?id=${wallet.walletId}`
      })
    },
    
    /**
     * 添加/编辑资产
     */
    addAsset() {
      uni.navigateTo({
        url: '/pages/account/asset-edit'
      })
    },
    
    editAsset(asset) {
      uni.navigateTo({
        url: `/pages/account/asset-edit?id=${asset.assetId}`
      })
    },
    
    /**
     * 添加/编辑负债
     */
    addDebt() {
      uni.navigateTo({
        url: '/pages/account/debt-edit'
      })
    },
    
    editDebt(debt) {
      uni.navigateTo({
        url: `/pages/account/debt-edit?id=${debt.debtId}`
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

.asset-overview {
  background-color: $warm-color;
  color: white;
  padding: 40rpx;
  text-align: left;
  box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.15);
}

.asset-label {
  font-size: 32rpx;
  opacity: 0.8;
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 20rpx;
}

.asset-value {
  font-size: 64rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.asset-details {
  display: flex;
  justify-content: space-between;
  margin-top: 30rpx;
  font-size: 28rpx;
}

.asset-detail {
  text-align: left;
}

.detail-label {
  opacity: 0.7;
  margin-bottom: 10rpx;
}

.detail-value {
  font-weight: 500;
  font-size: 32rpx;
}

.content-container {
  height: calc(100vh - 380rpx);
  padding: 0 20rpx 40rpx;
}

.section-card {
  background-color: $card-bg-color;
  backdrop-filter: blur(30rpx);
  border-radius: 32rpx;
  margin-top: 30rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  background-color: rgba(255, 255, 255, 0.5);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.section-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.section-amount {
  font-size: 32rpx;
  font-weight: 500;
  color: $warm-color;
}

.cuIcon-down {
  transition: transform 0.3s ease;
  
  &.rotate {
    transform: rotate(180deg);
  }
}

.section-body {
  padding: 30rpx 40rpx;
}

.wallet-item,
.asset-item,
.debt-item {
  display: flex;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  
  &:last-of-type {
    border-bottom: none;
  }
  
  &:active {
    opacity: 0.7;
  }
}

.wallet-icon,
.asset-icon,
.debt-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 32rpx;
  background-color: rgba(255, 149, 0, 0.15);
  color: $warm-color;
}

.wallet-info,
.asset-info,
.debt-info {
  flex: 1;
}

.wallet-name,
.asset-name,
.debt-name {
  font-size: 32rpx;
  font-weight: 500;
  margin-bottom: 8rpx;
}

.wallet-type,
.asset-type,
.debt-type {
  font-size: 24rpx;
  color: rgba(91, 58, 29, 0.7);
}

.wallet-balance,
.asset-amount,
.debt-amount {
  font-size: 36rpx;
  font-weight: 600;
  color: $text-color;
}

.add-item-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  padding: 30rpx;
  margin-top: 20rpx;
  background-color: rgba(255, 149, 0, 0.1);
  border-radius: 24rpx;
  color: $warm-color;
  font-size: 28rpx;
  
  &:active {
    opacity: 0.7;
  }
}
</style>

