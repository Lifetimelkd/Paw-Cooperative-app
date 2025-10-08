/**
 * @description 任务规划模块 - API接口
 * @author Paw Cooperative Team
 * @date 2025-10-03
 */
import request from '@/utils/request'

// ==================== 任务分类接口 ====================

/**
 * 查询任务分类列表
 * @param {Object} params - 查询参数
 */
export function getCategoryList(params) {
  return request({
    url: '/task/category/list',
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
    url: `/task/category/${categoryId}`,
    method: 'get'
  })
}

/**
 * 新增任务分类
 * @param {Object} data - 分类数据
 */
export function addCategory(data) {
  return request({
    url: '/task/category',
    method: 'post',
    data
  })
}

/**
 * 修改任务分类
 * @param {Object} data - 分类数据
 */
export function updateCategory(data) {
  return request({
    url: '/task/category',
    method: 'put',
    data
  })
}

/**
 * 删除任务分类
 * @param {String} categoryIds - 分类ID，多个用逗号分隔
 */
export function deleteCategory(categoryIds) {
  return request({
    url: `/task/category/${categoryIds}`,
    method: 'delete'
  })
}

// ==================== 任务信息接口 ====================

/**
 * 查询任务列表
 * @param {Object} params - 查询参数
 */
export function getTaskList(params) {
  return request({
    url: '/task/info/list',
    method: 'get',
    params
  })
}

/**
 * 获取任务详情
 * @param {Number} taskId - 任务ID
 */
export function getTaskDetail(taskId) {
  return request({
    url: `/task/info/${taskId}`,
    method: 'get'
  })
}

/**
 * 获取任务完整详情（含子任务、备注等）
 * @param {Number} taskId - 任务ID
 */
export function getTaskFullDetail(taskId) {
  return request({
    url: `/task/info/detail/${taskId}`,
    method: 'get'
  })
}

/**
 * 新增任务
 * @param {Object} data - 任务数据
 */
export function addTask(data) {
  return request({
    url: '/task/info',
    method: 'post',
    data
  })
}

/**
 * 修改任务
 * @param {Object} data - 任务数据
 */
export function updateTask(data) {
  return request({
    url: '/task/info',
    method: 'put',
    data
  })
}

/**
 * 删除任务
 * @param {String} taskIds - 任务ID，多个用逗号分隔
 */
export function deleteTask(taskIds) {
  return request({
    url: `/task/info/${taskIds}`,
    method: 'delete'
  })
}

/**
 * 完成任务
 * @param {Number} taskId - 任务ID
 */
export function completeTask(taskId) {
  return request({
    url: `/task/info/complete/${taskId}`,
    method: 'put'
  })
}

/**
 * 取消完成任务
 * @param {Number} taskId - 任务ID
 */
export function uncompleteTask(taskId) {
  return request({
    url: `/task/info/uncomplete/${taskId}`,
    method: 'put'
  })
}

/**
 * 更新任务进度
 * @param {Number} taskId - 任务ID
 * @param {Object} data - 进度数据
 */
export function updateTaskProgress(taskId, data) {
  return request({
    url: `/task/info/progress/${taskId}`,
    method: 'put',
    data
  })
}

/**
 * 批量完成任务
 * @param {Array} taskIds - 任务ID数组
 */
export function batchCompleteTask(taskIds) {
  return request({
    url: '/task/info/batchComplete',
    method: 'put',
    data: { taskIds }
  })
}

/**
 * 批量取消完成任务
 * @param {Array} taskIds - 任务ID数组
 */
export function batchUncompleteTask(taskIds) {
  return request({
    url: '/task/info/batchUncomplete',
    method: 'put',
    data: { taskIds }
  })
}

// ==================== 待办总览接口 ====================

/**
 * 查询任务总览
 * @param {Object} params - 查询参数（startDate, endDate可选）
 */
export function getTaskOverview(params) {
  return request({
    url: '/task/info/overview',
    method: 'get',
    params
  })
}

/**
 * 查询日期统计
 * @param {Object} params - 查询参数（startDate, endDate）
 */
export function getDateStatistics(params) {
  return request({
    url: '/task/info/dateStatistics',
    method: 'get',
    params
  })
}

// ==================== 我的一天接口 ====================

/**
 * 查询今天的任务
 */
export function getTodayTasks() {
  return request({
    url: '/task/info/today',
    method: 'get'
  })
}

/**
 * 查询指定日期的任务
 * @param {String} date - 日期，格式：YYYY-MM-DD
 */
export function getTasksByDate(date) {
  return request({
    url: '/task/info/byDate',
    method: 'get',
    params: { date }
  })
}

/**
 * 查询指定周的任务
 * @param {Number} year - 年份
 * @param {Number} weekOfYear - 周数
 */
export function getTasksByWeek(year, weekOfYear) {
  return request({
    url: '/task/info/byWeek',
    method: 'get',
    params: { year, weekOfYear }
  })
}

/**
 * 查询指定月的任务
 * @param {Number} year - 年份
 * @param {Number} month - 月份
 */
export function getTasksByMonth(year, month) {
  return request({
    url: '/task/info/byMonth',
    method: 'get',
    params: { year, month }
  })
}

// ==================== 子任务接口 ====================

/**
 * 查询任务的所有子任务
 * @param {Number} taskId - 任务ID
 */
export function getSubTaskList(taskId) {
  return request({
    url: `/task/sub/listByTask/${taskId}`,
    method: 'get'
  })
}

/**
 * 新增子任务
 * @param {Object} data - 子任务数据
 */
export function addSubTask(data) {
  return request({
    url: '/task/sub',
    method: 'post',
    data
  })
}

/**
 * 修改子任务
 * @param {Object} data - 子任务数据
 */
export function updateSubTask(data) {
  return request({
    url: '/task/sub',
    method: 'put',
    data
  })
}

/**
 * 删除子任务
 * @param {String} subIds - 子任务ID，多个用逗号分隔
 */
export function deleteSubTask(subIds) {
  return request({
    url: `/task/sub/${subIds}`,
    method: 'delete'
  })
}

/**
 * 完成子任务
 * @param {Number} subId - 子任务ID
 */
export function completeSubTask(subId) {
  return request({
    url: `/task/sub/complete/${subId}`,
    method: 'put'
  })
}

/**
 * 取消完成子任务
 * @param {Number} subId - 子任务ID
 */
export function uncompleteSubTask(subId) {
  return request({
    url: `/task/sub/uncomplete/${subId}`,
    method: 'put'
  })
}

// ==================== 任务备注接口 ====================

/**
 * 查询任务的所有备注
 * @param {Number} taskId - 任务ID
 */
export function getTaskNotes(taskId) {
  return request({
    url: `/task/note/listByTask/${taskId}`,
    method: 'get'
  })
}

/**
 * 新增任务备注
 * @param {Object} data - 备注数据
 */
export function addTaskNote(data) {
  return request({
    url: '/task/note',
    method: 'post',
    data
  })
}

/**
 * 修改任务备注
 * @param {Object} data - 备注数据
 */
export function updateTaskNote(data) {
  return request({
    url: '/task/note',
    method: 'put',
    data
  })
}

/**
 * 删除任务备注
 * @param {String} noteIds - 备注ID，多个用逗号分隔
 */
export function deleteTaskNote(noteIds) {
  return request({
    url: `/task/note/${noteIds}`,
    method: 'delete'
  })
}

// ==================== 任务提醒接口 ====================

/**
 * 查询任务的所有提醒
 * @param {Number} taskId - 任务ID
 */
export function getTaskReminders(taskId) {
  return request({
    url: `/task/reminder/listByTask/${taskId}`,
    method: 'get'
  })
}

/**
 * 新增任务提醒
 * @param {Object} data - 提醒数据
 */
export function addTaskReminder(data) {
  return request({
    url: '/task/reminder',
    method: 'post',
    data
  })
}

/**
 * 修改任务提醒
 * @param {Object} data - 提醒数据
 */
export function updateTaskReminder(data) {
  return request({
    url: '/task/reminder',
    method: 'put',
    data
  })
}

/**
 * 删除任务提醒
 * @param {String} reminderIds - 提醒ID，多个用逗号分隔
 */
export function deleteTaskReminder(reminderIds) {
  return request({
    url: `/task/reminder/${reminderIds}`,
    method: 'delete'
  })
}

