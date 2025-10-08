# 爪爪合作社 - 任务规划模块前端

## 模块说明

本模块是爪爪合作社项目的任务规划功能前端实现，基于 uni-app 框架开发，支持微信小程序、H5、APP 等多端运行。

## 已创建的文件清单

### API 接口文件

```
api/task.js                    # 任务规划模块API接口封装
```

### 页面文件

```
pages/task/
├── planning.vue              # 待办总览页面（计划视图）
├── todos.vue                 # 任务列表页面（任务视图）
├── my-day.vue                # 我的一天页面
├── add.vue                   # 添加/编辑任务页面
└── detail.vue                # 任务详情页面
```

### 样式文件

```
static/scss/variables.scss    # 全局样式变量定义
```

### 静态资源

```
static/images/samoyed.svg     # 萨摩耶图标（规划功能标识）
```

### 配置文件

```
pages.json                    # 页面路由配置（已更新）
```

## 功能特性

### 1. 待办总览（planning.vue）

**主要功能：**
- ✅ 日历条展示本周日期
- ✅ 按分类统计任务数量和完成率
- ✅ 分类卡片网格布局
- ✅ 浮动按钮快速导航
- ✅ 下拉刷新

**页面路由：** `/pages/task/planning`

**样式特点：**
- 完全还原原型图设计
- 毛玻璃效果（glassmorphism）
- 温暖渐变背景
- 卡片阴影和悬停效果

### 2. 任务列表（todos.vue）

**主要功能：**
- ✅ 分类筛选
- ✅ 任务列表展示
- ✅ 快速完成/取消完成
- ✅ 优先级标识
- ✅ 滚动加载更多
- ✅ 下拉刷新

**页面路由：** `/pages/task/todos`

**交互特点：**
- 平滑滚动加载
- 空状态友好提示
- 加载动画

### 3. 我的一天（my-day.vue）

**主要功能：**
- ✅ 日/周/月三种视图切换
- ✅ 萨摩耶天气卡片
- ✅ 任务统计数据
- ✅ 励志语展示
- ✅ 任务分组展示
- ✅ 子任务勾选
- ✅ 日期选择器

**页面路由：** `/pages/task/my-day`

**特色功能：**
- 可爱的萨摩耶形象
- 实时温度显示
- 进度动态更新

### 4. 添加任务（add.vue）

**主要功能：**
- ✅ 任务标题输入
- ✅ 描述编辑
- ✅ 分类选择（6种预设分类）
- ✅ 日期时间选择
- ✅ 优先级设置（紧急/高/中/低）
- ✅ 重复任务设置
- ✅ 提醒开关
- ✅ 编辑模式支持

**页面路由：** `/pages/task/add?taskId={taskId}`

**表单验证：**
- 标题必填
- 分类必选
- 友好的错误提示

### 5. 任务详情（detail.vue）

**主要功能：**
- ✅ 任务完整信息展示
- ✅ 子任务列表
- ✅ 备注展示
- ✅ 进度条显示
- ✅ 完成/取消完成
- ✅ 编辑任务
- ✅ 删除任务（带确认）
- ✅ 下拉刷新

**页面路由：** `/pages/task/detail?taskId={taskId}`

**信息展示：**
- 分类图标和颜色
- 状态徽章
- 优先级标识
- 子任务进度

## API 接口说明

### 任务分类接口
- `getCategoryList()` - 查询分类列表
- `getCategoryDetail(categoryId)` - 获取分类详情
- `addCategory(data)` - 新增分类
- `updateCategory(data)` - 修改分类
- `deleteCategory(categoryIds)` - 删除分类

### 任务信息接口
- `getTaskList(params)` - 查询任务列表
- `getTaskDetail(taskId)` - 获取任务详情
- `getTaskFullDetail(taskId)` - 获取完整详情（含子任务、备注等）
- `addTask(data)` - 新增任务
- `updateTask(data)` - 修改任务
- `deleteTask(taskIds)` - 删除任务
- `completeTask(taskId)` - 完成任务
- `uncompleteTask(taskId)` - 取消完成
- `updateTaskProgress(taskId, data)` - 更新进度
- `batchCompleteTask(taskIds)` - 批量完成
- `batchUncompleteTask(taskIds)` - 批量取消完成

### 待办总览接口
- `getTaskOverview(params)` - 查询任务总览
- `getDateStatistics(params)` - 查询日期统计

### 我的一天接口
- `getTodayTasks()` - 查询今天的任务
- `getTasksByDate(date)` - 查询指定日期的任务
- `getTasksByWeek(year, weekOfYear)` - 查询指定周的任务
- `getTasksByMonth(year, month)` - 查询指定月的任务

### 子任务接口
- `getSubTaskList(taskId)` - 查询子任务列表
- `addSubTask(data)` - 新增子任务
- `updateSubTask(data)` - 修改子任务
- `deleteSubTask(subIds)` - 删除子任务
- `completeSubTask(subId)` - 完成子任务
- `uncompleteSubTask(subId)` - 取消完成子任务

### 任务备注接口
- `getTaskNotes(taskId)` - 查询任务备注
- `addTaskNote(data)` - 新增备注
- `updateTaskNote(data)` - 修改备注
- `deleteTaskNote(noteIds)` - 删除备注

### 任务提醒接口
- `getTaskReminders(taskId)` - 查询任务提醒
- `addTaskReminder(data)` - 新增提醒
- `updateTaskReminder(data)` - 修改提醒
- `deleteTaskReminder(reminderIds)` - 删除提醒

## 样式规范

### 色彩系统

```scss
// 主色调
$primary-color: #ff9500;        // 主橙色
$warm-color: #ff9500;           // 温暖橙色

// 分类颜色
$blue-color: #4096ff;           // 生活 - 蓝色
$purple-color: #8f44fd;         // 工作 - 紫色
$yellow-color: #fcbf29;         // 学习 - 黄色
$green-color: #34c759;          // 健康 - 绿色
$red-color: #ff375f;            // 社交 - 红色

// 背景渐变
$bg-gradient-start: #fef6e6;
$bg-gradient-end: #ffda8c;

// 卡片背景
$card-bg-color: rgba(255, 255, 255, 0.75);
```

### 组件样式

**毛玻璃效果：**
```scss
background-color: rgba(255, 255, 255, 0.75);
backdrop-filter: blur(30rpx);
-webkit-backdrop-filter: blur(30rpx);
```

**卡片样式：**
```scss
border-radius: 40rpx;
padding: 40rpx;
box-shadow: 0 16rpx 40rpx rgba(0, 0, 0, 0.08);
```

**按钮样式：**
```scss
background: linear-gradient(135deg, #ff9500, #ffb340);
border-radius: 24rpx;
box-shadow: 0 8rpx 30rpx rgba(255, 149, 0, 0.3);
```

## 页面导航关系

```
待办总览 (planning)
    ├─→ 任务列表 (todos)
    │       └─→ 任务详情 (detail)
    │               ├─→ 编辑任务 (add?taskId=xxx)
    │               └─→ 返回列表
    ├─→ 我的一天 (my-day)
    │       └─→ 任务详情 (detail)
    └─→ 添加任务 (add)
            └─→ 保存后返回
```

## TabBar 配置

底部导航栏包含4个标签：

1. **规划** - `/pages/task/planning`（首页）
2. **记账** - `/pages/index`
3. **应用** - `/pages/work/index`
4. **我的** - `/pages/mine/index`

选中颜色：`#ff9500`
未选中颜色：`rgba(91, 58, 29, 0.6)`

## 使用说明

### 1. 安装依赖

```bash
# 如果使用 HBuilderX，可以跳过此步骤
npm install
```

### 2. TabBar 图标状态

✅ **已创建临时图标** - 项目可以正常运行
- `static/images/tabbar/planning.png` - ✅ 已创建（临时图标）
- `static/images/tabbar/planning_.png` - ✅ 已创建（临时图标）

⚠️ **重要提示：** 当前使用的是临时图标（复制自home图标），建议后续制作专业的规划功能图标以提升用户体验。

📖 **制作指南：** 详见 `static/images/tabbar/README.md`

**图标设计要求：**
- 尺寸：81×81px（3倍图）
- 格式：PNG透明背景
- 颜色：未选中灰色、选中橙色(#ff9500)
- 风格：可爱的萨摩耶元素或日历/清单图标

### 3. 配置后端地址

编辑 `config.js` 文件：

```javascript
module.exports = {
  baseUrl: 'http://localhost:8080',  // 修改为您的后端地址
  // ... 其他配置
}
```

### 4. 运行项目

**微信小程序：**
1. 使用 HBuilderX 打开项目
2. 点击 运行 → 运行到小程序模拟器 → 微信开发者工具
3. 在微信开发者工具中预览

**H5：**
1. 点击 运行 → 运行到浏览器 → Chrome
2. 在浏览器中预览

**APP：**
1. 点击 运行 → 运行到手机或模拟器
2. 选择 Android 或 iOS

### 5. 页面访问

启动后，底部导航栏第一个标签就是"规划"功能，点击即可进入。

## 注意事项

1. **图标资源：** 需要准备 TabBar 图标（planning.png 和 planning_.png）
2. **权限配置：** 确保后端接口已配置相应的权限标识
3. **Token管理：** API请求会自动携带Token，需先登录
4. **数据格式：** 严格按照后端接口文档的数据格式传参
5. **错误处理：** 所有接口调用都包含错误处理和友好提示

## 开发规范

### 命名规范
- 文件名：小写 + 短横线（kebab-case）
- 组件名：大驼峰（PascalCase）
- 变量名：小驼峰（camelCase）
- 常量名：大写 + 下划线（UPPER_CASE）

### 代码注释
- 文件头部包含功能说明
- 复杂函数添加注释
- API接口添加参数说明

### Git提交规范
```
feat: 新增任务规划功能
fix: 修复任务列表显示问题
style: 优化任务卡片样式
refactor: 重构任务详情逻辑
docs: 更新任务模块文档
```

## 后续优化建议

### 功能增强
- [ ] 添加任务搜索功能
- [ ] 支持任务标签
- [ ] 添加任务附件上传
- [ ] 支持任务导出（PDF、Excel）
- [ ] 添加任务模板功能
- [ ] 支持任务协作（多人任务）

### 性能优化
- [ ] 图片懒加载
- [ ] 虚拟列表（长列表优化）
- [ ] 骨架屏加载
- [ ] 接口请求缓存
- [ ] 离线数据存储

### 用户体验
- [ ] 添加动画效果
- [ ] 手势操作（滑动删除等）
- [ ] 语音输入任务
- [ ] 深色模式支持
- [ ] 多语言支持

## 技术栈

- **框架：** uni-app（Vue 2.x）
- **样式：** SCSS
- **状态管理：** Vuex
- **HTTP请求：** uni.request（已封装）
- **UI组件：** ColorUI（部分使用）

## 版本信息

- **当前版本：** v1.0.0
- **开发日期：** 2025-10-03
- **最后更新：** 2025-10-03

## 开发者

- **团队：** 爪爪合作社开发团队
- **前端开发：** AI Assistant
- **UI设计：** 基于原型图还原

## 相关文档

- [后端接口文档](../../../ruoyi-vue-plus/ruoyi-modules/paw-task/README.md)
- [前端开发规范](../../../docs/爪爪合作社-前端开发规范.md)
- [项目计划书](../../../docs/爪爪合作社-项目计划书.md)

---

**祝您使用愉快！如有问题，请联系开发团队。** 🐾

