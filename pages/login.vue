<template>
	<view class="normal-login-container">
		<view class="logo-content align-center justify-center flex">
			<!-- <image style="width: 100rpx;height: 100rpx;" :src="globalConfig.appInfo.logo" mode="widthFix">
      </image> -->
			<text class="title">RuoYi-App-Plus</text>
		</view>
		<view class="login-form-content">
			
			<uni-data-select placeholder="请选择租户"
				  v-model="loginForm.tenantId"
				  :localdata="tenantList"
				  @change="change"
				  v-if="isShow"
				></uni-data-select>
			<view class="input-item flex align-center">
				<view class="iconfont icon-user icon"></view>
				<input v-model="loginForm.username" class="input" type="text" placeholder="请输入账号" maxlength="30" />
			</view>
			<view class="input-item flex align-center">
				<view class="iconfont icon-password icon"></view>
				<input v-model="loginForm.password" type="password" class="input" placeholder="请输入密码" maxlength="20" />
			</view>
			<view class="input-item flex align-center" style="width: 60%;margin: 0px;" v-if="captchaEnabled">
				<view class="iconfont icon-code icon"></view>
				<input v-model="loginForm.code" type="number" class="input" placeholder="请输入验证码" maxlength="4" />
				<view class="login-code">
					<image :src="codeUrl" @click="getCode" class="login-code-img"></image>
				</view>
			</view>
			<view class="action-btn">
				<button @click="handleLogin" class="login-btn cu-btn block bg-blue lg round">登录</button>
			</view>
			
			<!-- 微信登录区域 -->
			<view class="wechat-login-section" style="margin-top: 30px;">
				<view class="divider">
					<text class="divider-text">或</text>
				</view>
				<!-- #ifdef MP-WEIXIN -->
				<button 
					@getphonenumber="handleWechatLoginWithPhone" 
					class="wechat-login-btn cu-btn block bg-green lg round"
					style="margin-top: 20px;"
					open-type="getPhoneNumber">
					<text class="iconfont icon-wechat" style="margin-right: 10px;"></text>
					微信一键登录
				</button>
				<!-- #endif -->
				
				<!-- #ifdef APP-PLUS -->
				<button @click="handleWechatLogin" 
					class="wechat-login-btn cu-btn block bg-green lg round"
					style="margin-top: 20px;">
					<text class="iconfont icon-wechat" style="margin-right: 10px;"></text>
					微信登录
				</button>
				<!-- #endif -->
				
				<!-- #ifdef H5 -->
				<button @click="handleWechatLogin" 
					class="wechat-login-btn cu-btn block bg-green lg round"
					style="margin-top: 20px;">
					<text class="iconfont icon-wechat" style="margin-right: 10px;"></text>
					微信登录
				</button>
				<!-- #endif -->
			</view>
			<view class="reg text-center" v-if="register">
				<text class="text-grey1">没有账号？</text>
				<text @click="handleUserRegister" class="text-blue">立即注册</text>
			</view>
			<view class="xieyi text-center">
				<text class="text-grey1">登录即代表同意</text>
				<text @click="handleUserAgrement" class="text-blue">《用户协议》</text>
				<text @click="handlePrivacy" class="text-blue">《隐私协议》</text>
			</view>
		</view>

	</view>
</template>

<script>
	import {
		getCodeImg,listTenant,wechatLogin
	} from '@/api/login'
	import {
		setToken
	} from '@/utils/auth'

	export default {
		data() {
			return {
				codeUrl: "",
				captchaEnabled: true,
				// 用户注册开关
				register: false,
				globalConfig: getApp().globalData.config,
				tenantList:[],
				isShow:false,
				// 微信登录相关数据
				tempWechatLoginData: null,
				loginForm: {
					clientId: getApp().globalData.config.clientId,
					grantType: getApp().globalData.config.grantType,
					tenantId: '',
					username: "admin",
					password: "admin123",
					code: "",
					uuid: ''
				}
			}
		},
		created() {
			this.getCode()
			this.listTenant()
		},
		methods: {
			change(){
				
			},
			// 用户注册
			handleUserRegister() {
				this.$tab.redirectTo(`/pages/register`)
			},
			// 隐私协议
			handlePrivacy() {
				let site = this.globalConfig.appInfo.agreements[0]
				this.$tab.navigateTo(`/pages/common/webview/index?title=${site.title}&url=${site.url}`)
			},
			// 用户协议
			handleUserAgrement() {
				let site = this.globalConfig.appInfo.agreements[1]
				this.$tab.navigateTo(`/pages/common/webview/index?title=${site.title}&url=${site.url}`)
			},
			listTenant() {
				listTenant().then(res => {
					if(res.code===200){
						//解析后台返回的data数据 res.data.tenantEnabled
						this.tenantList=res.data.voList
						if(res.data.voList.length>0){
							this.isShow=true
							this.loginForm.tenantId=this.tenantList[0].tenantId
							let list=res.data.voList
							for (var i = 0; i < list.length; i++) {
								this.tenantList[i].value=list[i].tenantId
								this.tenantList[i].text=list[i].companyName
							}
							
						}
					}
					
				})
			},
			// 获取图形验证码
			getCode() {
				getCodeImg().then(res => {
					//解析后台返回的data数据
					res = res.data
					this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
					if (this.captchaEnabled) {
						this.codeUrl = 'data:image/gif;base64,' + res.img
						this.loginForm.uuid = res.uuid
					}
				})
			},
			// 登录方法
			async handleLogin() {
				if (this.loginForm.username === "") {
					this.$modal.msgError("请输入您的账号")
				} else if (this.loginForm.password === "") {
					this.$modal.msgError("请输入您的密码")
				} else if (this.loginForm.code === "" && this.captchaEnabled) {
					this.$modal.msgError("请输入验证码")
				} else {
					this.$modal.loading("登录中，请耐心等待...")
					this.pwdLogin()
				}
			},
			// 密码登录
			async pwdLogin() {
				this.$store.dispatch('Login', this.loginForm).then(() => {
					this.$modal.closeLoading()
					this.loginSuccess()
				}).catch(() => {
					if (this.captchaEnabled) {
						this.getCode()
					}
				})
			},
		// 登录成功后，处理函数
		loginSuccess(result) {
			// 设置用户信息
			this.$store.dispatch('GetInfo').then(res => {
				// 跳转到记账主页（tabBar首页）
				this.$tab.reLaunch('/pages/account/index')
			})
		},
			
			// 微信登录相关方法
			// 微信一键登录+手机号授权 (小程序专用)
			handleWechatLoginWithPhone(e) {
				// #ifdef MP-WEIXIN
				console.log('微信一键登录+手机号授权:', e)
				
				// 检查用户是否授权手机号
				if (!e.detail.code) {
					this.$modal.msgError('需要授权手机号才能使用微信登录')
					return
				}
				
				// 同时获取微信登录凭证和手机号授权
				uni.showLoading({
					title: '微信登录中...'
				})
				
				uni.login({
					provider: 'weixin',
					success: (loginRes) => {
						console.log('微信登录凭证获取成功:', loginRes)
						if (loginRes.code) {
							// 构造完整的登录数据，包含微信登录凭证和手机号授权码
							const loginData = {
								clientId: this.globalConfig.clientId,
								grantType: 'wechat',
								tenantId: this.loginForm.tenantId,
								code: loginRes.code,
								appId: uni.getAccountInfoSync().miniProgram.appId,
								wechatType: 'miniprogram',
								phoneCode: e.detail.code  // 手机号授权码
							}
							
							console.log('准备发送完整的微信登录数据:', loginData)
							
							// 直接执行登录
							this.performWechatLogin(loginData)
						} else {
							uni.hideLoading()
							this.$modal.msgError('获取微信登录凭证失败')
						}
					},
					fail: (error) => {
						uni.hideLoading()
						this.$modal.msgError('微信授权失败')
						console.error('微信登录失败:', error)
					}
				})
				// #endif
			},
			
			// 微信一键登录 (保留原方法用于其他平台)
			handleWechatLogin() {
				console.log('点击了微信一键登录按钮')
				console.log('当前平台:', uni.getSystemInfoSync().platform)
				
				// #ifdef MP-WEIXIN
				console.log('当前是微信小程序平台')
				this.$modal.msgError('请使用"微信一键登录"按钮进行登录')
				// #endif
				
				// #ifdef H5
				console.log('当前是H5平台')
				this.$modal.msgError('请在微信浏览器中使用微信登录功能')
				// #endif
				
				// #ifdef APP-PLUS
				console.log('当前是App平台')
				this.startAppWechatLogin()
				// #endif
			},
			
			// 开始微信登录
			startWechatLogin() {
				// #ifdef MP-WEIXIN
				uni.showLoading({
					title: '获取登录凭证...'
				})
				
				uni.login({
					provider: 'weixin',
					success: (res) => {
						console.log('uni.login 成功回调:', res)
						if (res.code) {
							// 构造微信登录参数
							this.tempWechatLoginData = {
								clientId: this.globalConfig.clientId,
								grantType: 'wechat',
								tenantId: this.loginForm.tenantId,
								code: res.code,
								appId: uni.getAccountInfoSync().miniProgram.appId,
								wechatType: 'miniprogram'
							}
							uni.hideLoading()
							console.log('微信登录凭证获取成功，等待手机号授权...')
						} else {
							uni.hideLoading()
							this.$modal.msgError('获取微信登录凭证失败')
						}
					},
					fail: (error) => {
						uni.hideLoading()
						this.$modal.msgError('微信授权失败')
						console.error('微信登录失败:', error)
					}
				})
				// #endif
			},
			
			// App端微信登录
			startAppWechatLogin() {
				// #ifdef APP-PLUS
				uni.showLoading({
					title: '启动微信登录...'
				})
				
				// App端微信登录
				uni.login({
					provider: 'weixin',
					success: (loginRes) => {
						console.log('App微信登录成功:', loginRes)
						// 构造登录数据
						const loginData = {
							clientId: this.globalConfig.clientId,
							grantType: 'wechat',
							tenantId: this.loginForm.tenantId,
							code: loginRes.authResult.code,
							wechatType: 'open'  // App使用开放平台
						}
						
						this.performWechatLogin(loginData)
					},
					fail: (error) => {
						uni.hideLoading()
						this.$modal.msgError('微信登录失败')
						console.error('App微信登录失败:', error)
					}
				})
				// #endif
			},
			
			// 执行微信登录
			performWechatLogin(wechatLoginData) {
				uni.showLoading({
					title: '登录中...'
				})
				
				// 调用微信登录接口
				wechatLogin(wechatLoginData).then(response => {
					uni.hideLoading()
					if (response.code === 200) {
						// 登录成功，正确保存token（与普通登录一致）
						const token = response.data.accessToken || response.data.access_token
						
						// 持久化存储token
						setToken(token)
						// 更新store中的token
						this.$store.commit('SET_TOKEN', token)
						
						console.log('微信登录成功，token已保存:', token)
						this.loginSuccess()
					} else {
						this.$modal.msgError(response.msg || '微信登录失败')
					}
				}).catch(error => {
					uni.hideLoading()
					this.$modal.msgError('微信登录失败，请重试')
					console.error('微信登录错误:', error)
				})
			},
			
			// 获取手机号回调 (仅小程序) - 已弃用，保留用于向后兼容
			// 推荐使用 handleWechatLoginWithPhone 方法实现一键登录
			getPhoneNumber(e) {
				// #ifdef MP-WEIXIN
				console.log('getPhoneNumber回调:', e)
				
				// 检查是否已经获取了微信登录凭证
				if (!this.tempWechatLoginData) {
					this.$modal.msgError('请先点击微信登录按钮')
					return
				}
				
				if (e.detail.code) {
					// 构造简化的登录数据，使用加密传输，让后端统一处理
					const loginData = {
						clientId: this.tempWechatLoginData.clientId,
						grantType: this.tempWechatLoginData.grantType,
						tenantId: this.tempWechatLoginData.tenantId,
						code: this.tempWechatLoginData.code,
						appId: this.tempWechatLoginData.appId,
						wechatType: this.tempWechatLoginData.wechatType,
						phoneCode: e.detail.code  // 手机号授权码，后端用此获取手机号明文
					}
					
					console.log('准备发送微信登录数据:', loginData)
					
					// 直接完成登录，数据会被自动加密传输
					this.performWechatLogin(loginData)
				} else {
					// 用户拒绝授权手机号，无法继续登录
					console.log('用户拒绝授权手机号')
					this.$modal.msgError('手机号授权是登录必需的，请重新尝试')
					// 重置状态
					this.tempWechatLoginData = null
				}
				// #endif
			}
		}
	}
</script>

<style lang="scss">
	page {
		background-color: #ffffff;
	}

	.normal-login-container {
		width: 100%;

		.logo-content {
			width: 100%;
			font-size: 21px;
			text-align: center;
			padding-top: 15%;

			image {
				border-radius: 4px;
			}

			.title {
				margin-left: 10px;
			}
		}

		.login-form-content {
			text-align: center;
			margin: 20px auto;
			margin-top: 15%;
			width: 80%;

			.input-item {
				margin: 20px auto;
				background-color: #f5f6f7;
				height: 45px;
				border-radius: 20px;

				.icon {
					font-size: 38rpx;
					margin-left: 10px;
					color: #999;
				}

				.input {
					width: 100%;
					font-size: 14px;
					line-height: 20px;
					text-align: left;
					padding-left: 15px;
				}

			}

			.login-btn {
				margin-top: 40px;
				height: 45px;
			}

			.reg {
				margin-top: 15px;
			}

			.xieyi {
				color: #333;
				margin-top: 20px;
			}

			.login-code {
				height: 38px;
				float: right;

				.login-code-img {
					height: 38px;
					position: absolute;
					margin-left: 10px;
					width: 200rpx;
				}
			}
			
			// 微信登录相关样式
			.wechat-login-section {
				.divider {
					position: relative;
					text-align: center;
					margin: 20px 0;
					
					&::before {
						content: '';
						position: absolute;
						top: 50%;
						left: 0;
						right: 0;
						height: 1px;
						background-color: #e0e0e0;
					}
					
					.divider-text {
						background-color: #ffffff;
						padding: 0 15px;
						color: #999;
						font-size: 14px;
					}
				}
				
				.wechat-login-btn {
					background-color: #1aad19 !important;
					border: none;
					height: 45px;
					position: relative;
					
					&:after {
						border: none;
					}
					
					// 添加微光效果，突出一键登录
					&:active {
						background-color: #16921a !important;
						transform: scale(0.98);
					}
				}
				
				.phone-auth-btn {
					background-color: #ff6600 !important;
					border: none;
					height: 40px;
					
					&:after {
						border: none;
					}
				}
			}
		}
	}
</style>