<template>
	<view class="auth-page">
		<view class="hero-block warm">
			<text class="eyebrow">CREATE ACCOUNT</text>
			<text class="headline">注册一个新账号，把计划、习惯和目标都收进同一套系统。</text>
			<text class="subhead">完成注册后，你可以继续扩展个人清单、日历记录和历史回顾。</text>
		</view>

		<view class="form-card">
			<text class="card-title">创建账号</text>
			<text class="card-copy">填写基础信息，快速完成注册。</text>

			<view class="field-group">
				<text class="field-label">昵称</text>
				<input v-model="form.nickname" class="field-input" placeholder="请输入昵称" />
			</view>

			<view class="field-group">
				<text class="field-label">手机号 / 邮箱</text>
				<input v-model="form.account" class="field-input" placeholder="请输入手机号或邮箱" />
			</view>

			<view class="field-group">
				<text class="field-label">密码</text>
				<input v-model="form.password" class="field-input" password placeholder="请输入密码" />
			</view>

			<view class="field-group">
				<text class="field-label">确认密码</text>
				<input v-model="form.confirmPassword" class="field-input" password placeholder="请再次输入密码" />
			</view>

			<label class="agreement-row">
				<checkbox :checked="agreed" color="#8d5335" @click="agreed = !agreed" />
				<text class="agreement-copy">我已阅读并同意服务协议与隐私政策</text>
			</label>

			<button class="primary-btn" @click="submitRegister">立即注册</button>

			<view class="switch-row">
				<text class="switch-copy">已经有账号？</text>
				<text class="switch-link" @click="goLogin">返回登录</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				agreed: true,
				form: {
					nickname: '',
					account: '',
					password: '',
					confirmPassword: ''
				}
			}
		},
		methods: {
			submitRegister() {
				const { nickname, account, password, confirmPassword } = this.form

				if (!nickname.trim() || !account.trim() || !password.trim() || !confirmPassword.trim()) {
					uni.showToast({
						title: '请完整填写注册信息',
						icon: 'none'
					})
					return
				}

				if (password !== confirmPassword) {
					uni.showToast({
						title: '两次输入的密码不一致',
						icon: 'none'
					})
					return
				}

				if (!this.agreed) {
					uni.showToast({
						title: '请先同意协议',
						icon: 'none'
					})
					return
				}

				uni.showToast({
					title: '注册表单已提交',
					icon: 'none'
				})
			},
			goLogin() {
				uni.navigateBack({
					fail: () => {
						uni.redirectTo({
							url: '/pages/auth/login'
						})
					}
				})
			}
		}
	}
</script>

<style>
	page {
		background: linear-gradient(180deg, #f0e0d4 0%, #fbf4eb 100%);
	}

	.auth-page {
		min-height: 100vh;
		padding: 44rpx 28rpx 60rpx;
		box-sizing: border-box;
	}

	.hero-block,
	.form-card {
		border-radius: 32rpx;
		box-sizing: border-box;
	}

	.hero-block {
		padding: 42rpx 34rpx;
		box-shadow: 0 24rpx 56rpx rgba(97, 51, 29, 0.14);
	}

	.warm {
		background: linear-gradient(135deg, #7e452f 0%, #b1603d 100%);
	}

	.eyebrow,
	.headline,
	.subhead,
	.card-title,
	.card-copy,
	.field-label,
	.agreement-copy,
	.switch-copy,
	.switch-link {
		display: block;
	}

	.eyebrow {
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 242, 232, 0.74);
	}

	.headline {
		margin-top: 18rpx;
		font-size: 48rpx;
		line-height: 1.3;
		font-weight: 700;
		color: #fff8f2;
	}

	.subhead {
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: rgba(255, 245, 238, 0.82);
	}

	.form-card {
		margin-top: 28rpx;
		padding: 34rpx 28rpx;
		background: rgba(255, 251, 247, 0.95);
		box-shadow: 0 20rpx 48rpx rgba(113, 91, 62, 0.12);
	}

	.card-title {
		font-size: 40rpx;
		font-weight: 700;
		color: #3a2d28;
	}

	.card-copy {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #7d726b;
	}

	.field-group {
		margin-top: 28rpx;
	}

	.field-label {
		font-size: 24rpx;
		color: #6d554c;
		margin-bottom: 14rpx;
	}

	.field-input {
		height: 92rpx;
		padding: 0 26rpx;
		background: #fffdfb;
		border-radius: 24rpx;
		font-size: 28rpx;
		color: #332823;
		box-shadow: inset 0 0 0 2rpx rgba(121, 73, 49, 0.08);
	}

	.agreement-row {
		margin-top: 26rpx;
		display: flex;
		align-items: flex-start;
		gap: 10rpx;
	}

	.agreement-copy,
	.switch-copy,
	.switch-link {
		font-size: 24rpx;
	}

	.agreement-copy,
	.switch-copy {
		color: #766d68;
		line-height: 1.6;
	}

	.switch-link {
		color: #9a5538;
	}

	.primary-btn {
		margin-top: 34rpx;
		height: 94rpx;
		line-height: 94rpx;
		border-radius: 24rpx;
		background: #9a5538;
		color: #fff8f1;
		font-size: 30rpx;
		font-weight: 600;
	}

	.primary-btn::after {
		border: none;
	}

	.switch-row {
		margin-top: 26rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8rpx;
	}
</style>
