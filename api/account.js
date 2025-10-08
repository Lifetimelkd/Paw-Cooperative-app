/**
 * @description 记账功能模块 - API接口
 * @author Paw Cooperative Team
 * @date 2025-10-03
 */
import request from '@/utils/request'

// ==================== 记账记录接口 ====================

/**
 * 查询记账记录列表
 * @param {Object} params - 查询参数
 */
export function getRecordList(params) {
  return request({
    url: '/account/record/list',
    method: 'get',
    params
  })
}

/**
 * 获取记账详情
 * @param {Number} recordId - 记账ID
 */
export function getRecordDetail(recordId) {
  return request({
    url: `/account/record/${recordId}`,
    method: 'get'
  })
}

/**
 * 新增记账记录
 * @param {Object} data - 记账数据
 */
export function addRecord(data) {
  return request({
    url: '/account/record',
    method: 'post',
    data
  })
}

/**
 * 修改记账记录
 * @param {Object} data - 记账数据
 */
export function updateRecord(data) {
  return request({
    url: '/account/record',
    method: 'put',
    data
  })
}

/**
 * 删除记账记录
 * @param {String} recordIds - 记账ID，多个用逗号分隔
 */
export function deleteRecord(recordIds) {
  return request({
    url: `/account/record/${recordIds}`,
    method: 'delete'
  })
}

/**
 * 获取记账统计数据
 * @param {Object} params - 查询参数（year, month）
 */
export function getRecordStatistics(params) {
  return request({
    url: '/account/record/statistics',
    method: 'get',
    params
  })
}

// ==================== 记账分类接口 ====================

/**
 * 查询记账分类列表
 * @param {Object} params - 查询参数
 */
export function getCategoryList(params) {
  return request({
    url: '/account/category/list',
    method: 'get',
    params
  })
}

/**
 * 获取分类详情
 * @param {Number} categoryId - 分类ID
 */
export function getCategoryDetail(categoryId) {
  return request({
    url: `/account/category/${categoryId}`,
    method: 'get'
  })
}

/**
 * 新增分类
 * @param {Object} data - 分类数据
 */
export function addCategory(data) {
  return request({
    url: '/account/category',
    method: 'post',
    data
  })
}

/**
 * 修改分类
 * @param {Object} data - 分类数据
 */
export function updateCategory(data) {
  return request({
    url: '/account/category',
    method: 'put',
    data
  })
}

/**
 * 删除分类
 * @param {String} categoryIds - 分类ID，多个用逗号分隔
 */
export function deleteCategory(categoryIds) {
  return request({
    url: `/account/category/${categoryIds}`,
    method: 'delete'
  })
}

// ==================== 账户钱包接口 ====================

/**
 * 查询钱包列表
 * @param {Object} params - 查询参数
 */
export function getWalletList(params) {
  return request({
    url: '/account/wallet/list',
    method: 'get',
    params
  })
}

/**
 * 获取钱包详情
 * @param {Number} walletId - 钱包ID
 */
export function getWalletDetail(walletId) {
  return request({
    url: `/account/wallet/${walletId}`,
    method: 'get'
  })
}

/**
 * 新增钱包
 * @param {Object} data - 钱包数据
 */
export function addWallet(data) {
  return request({
    url: '/account/wallet',
    method: 'post',
    data
  })
}

/**
 * 修改钱包
 * @param {Object} data - 钱包数据
 */
export function updateWallet(data) {
  return request({
    url: '/account/wallet',
    method: 'put',
    data
  })
}

/**
 * 删除钱包
 * @param {String} walletIds - 钱包ID，多个用逗号分隔
 */
export function deleteWallet(walletIds) {
  return request({
    url: `/account/wallet/${walletIds}`,
    method: 'delete'
  })
}

// ==================== 资产管理接口 ====================

/**
 * 查询资产列表
 * @param {Object} params - 查询参数
 */
export function getAssetList(params) {
  return request({
    url: '/account/asset/list',
    method: 'get',
    params
  })
}

/**
 * 获取资产详情
 * @param {Number} assetId - 资产ID
 */
export function getAssetDetail(assetId) {
  return request({
    url: `/account/asset/${assetId}`,
    method: 'get'
  })
}

/**
 * 新增资产
 * @param {Object} data - 资产数据
 */
export function addAsset(data) {
  return request({
    url: '/account/asset',
    method: 'post',
    data
  })
}

/**
 * 修改资产
 * @param {Object} data - 资产数据
 */
export function updateAsset(data) {
  return request({
    url: '/account/asset',
    method: 'put',
    data
  })
}

/**
 * 删除资产
 * @param {String} assetIds - 资产ID，多个用逗号分隔
 */
export function deleteAsset(assetIds) {
  return request({
    url: `/account/asset/${assetIds}`,
    method: 'delete'
  })
}

// ==================== 负债管理接口 ====================

/**
 * 查询负债列表
 * @param {Object} params - 查询参数
 */
export function getDebtList(params) {
  return request({
    url: '/account/debt/list',
    method: 'get',
    params
  })
}

/**
 * 获取负债详情
 * @param {Number} debtId - 负债ID
 */
export function getDebtDetail(debtId) {
  return request({
    url: `/account/debt/${debtId}`,
    method: 'get'
  })
}

/**
 * 新增负债
 * @param {Object} data - 负债数据
 */
export function addDebt(data) {
  return request({
    url: '/account/debt',
    method: 'post',
    data
  })
}

/**
 * 修改负债
 * @param {Object} data - 负债数据
 */
export function updateDebt(data) {
  return request({
    url: '/account/debt',
    method: 'put',
    data
  })
}

/**
 * 删除负债
 * @param {String} debtIds - 负债ID，多个用逗号分隔
 */
export function deleteDebt(debtIds) {
  return request({
    url: `/account/debt/${debtIds}`,
    method: 'delete'
  })
}

// ==================== 预算管理接口 ====================

/**
 * 查询预算列表
 * @param {Object} params - 查询参数
 */
export function getBudgetList(params) {
  return request({
    url: '/account/budget/list',
    method: 'get',
    params
  })
}

/**
 * 获取预算详情
 * @param {Number} budgetId - 预算ID
 */
export function getBudgetDetail(budgetId) {
  return request({
    url: `/account/budget/${budgetId}`,
    method: 'get'
  })
}

/**
 * 新增预算
 * @param {Object} data - 预算数据
 */
export function addBudget(data) {
  return request({
    url: '/account/budget',
    method: 'post',
    data
  })
}

/**
 * 修改预算
 * @param {Object} data - 预算数据
 */
export function updateBudget(data) {
  return request({
    url: '/account/budget',
    method: 'put',
    data
  })
}

/**
 * 删除预算
 * @param {String} budgetIds - 预算ID，多个用逗号分隔
 */
export function deleteBudget(budgetIds) {
  return request({
    url: `/account/budget/${budgetIds}`,
    method: 'delete'
  })
}

// ==================== 账单汇总接口 ====================

/**
 * 查询账单汇总列表
 * @param {Object} params - 查询参数
 */
export function getSummaryList(params) {
  return request({
    url: '/account/summary/list',
    method: 'get',
    params
  })
}

/**
 * 获取账单汇总详情
 * @param {Number} summaryId - 汇总ID
 */
export function getSummaryDetail(summaryId) {
  return request({
    url: `/account/summary/${summaryId}`,
    method: 'get'
  })
}

/**
 * 获取月度账单
 * @param {Object} params - 查询参数（year, month）
 */
export function getMonthSummary(params) {
  return request({
    url: '/account/summary/month',
    method: 'get',
    params
  })
}

/**
 * 获取年度报表（12个月的汇总数据）
 * @param {Object} params - 查询参数（year）
 */
export function getYearReport(params) {
  return request({
    url: '/account/summary/year',
    method: 'get',
    params
  })
}

// ==================== 统计分析接口 ====================

/**
 * 获取统计分析数据（包含分类统计和趋势分析）
 * @param {Object} params - 查询参数（year, month）
 */
export function getStatistics(params) {
  return request({
    url: '/account/record/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取财务概览
 * @param {Object} params - 查询参数（year, month）
 */
export function getOverview(params) {
  return getStatistics(params)
}

/**
 * 获取分类统计
 * @param {Object} params - 查询参数（year, month, recordType）
 */
export function getCategoryStatistics(params) {
  return getStatistics(params)
}

/**
 * 获取趋势分析
 * @param {Object} params - 查询参数（year, month）
 */
export function getTrendStatistics(params) {
  return getStatistics(params)
}

/**
 * 获取年度分类汇总统计
 * @param {Object} params - 查询参数（year, recordType）
 */
export function getYearCategoryStatistics(params) {
  return request({
    url: '/account/record/statistics/year',
    method: 'get',
    params
  })
}



