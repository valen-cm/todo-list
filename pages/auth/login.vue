<template>
	<view class="auth-page">
		<view class="hero-block">
			<text class="eyebrow">WELCOME BACK</text>
			<text class="headline">登录后继续管理你的日程与待办。</text>
			<text class="subhead">保持计划同步，按日期查看每一天的执行进度。</text>
		</view>

		<view class="form-card">
			<text class="card-title">账号登录</text>
			<text class="card-copy">输入账号信息，回到你的专属任务清单。</text>

			<view class="field-group">
				<text class="field-label">手机号 / 邮箱</text>
				<input v-model="form.account" class="field-input" placeholder="请输入手机号或邮箱" />
			</view>

			<view class="field-group">
				<text class="field-label">密码</text>
				<input v-model="form.password" class="field-input" password placeholder="请输入密码" />
			</view>

			<view class="meta-row">
				<label class="remember-row">
					<checkbox :checked="rememberMe" color="#254f45" @click="rememberMe = !rememberMe" />
					<text class="remember-text">记住我</text>
				</label>
				<text class="link-text" @click="showForgotTip">忘记密码？</text>
			</view>

			<button class="primary-btn" @click="submitLogin">立即登录</button>

			<view class="switch-row">
				<text class="switch-copy">还没有账号？</text>
				<text class="switch-link" @click="goRegister">去注册</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				rememberMe: true,
				form: {
					account: '',
					password: ''
				}
			}
		},
		methods: {
			submitLogin() {
				if (!this.form.account.trim() || !this.form.password.trim()) {
					uni.showToast({
						title: '请完整填写登录信息',
						icon: 'none'
					})
					return
				}

				uni.showToast({
					title: '登录表单已提交',
					icon: 'none'
				})
			},
			goRegister() {
				uni.navigateTo({
					url: '/pages/auth/register'
				})
			},
			showForgotTip() {
				uni.showToast({
					title: '可接入找回密码接口',
					icon: 'none'
				})
			}
		}
	}
</script>

<style>
	page {
		background: linear-gradient(180deg, #efe6d5 0%, #f7f1e7 100%);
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
		background: linear-gradient(135deg, #20483c 0%, #2f6658 100%);
		box-shadow: 0 24rpx 56rpx rgba(32, 72, 60, 0.18);
	}

	.eyebrow,
	.headline,
	.subhead,
	.card-title,
	.card-copy,
	.field-label,
	.remember-text,
	.link-text,
	.switch-copy,
	.switch-link {
		display: block;
	}

	.eyebrow {
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 244, 226, 0.72);
	}

	.headline {
		margin-top: 18rpx;
		font-size: 50rpx;
		line-height: 1.3;
		font-weight: 700;
		color: #fff8ef;
	}

	.subhead {
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: rgba(255, 248, 239, 0.8);
	}

	.form-card {
		margin-top: 28rpx;
		padding: 34rpx 28rpx;
		background: rgba(255, 251, 245, 0.94);
		box-shadow: 0 20rpx 48rpx rgba(113, 91, 62, 0.12);
	}

	.card-title {
		font-size: 40rpx;
		font-weight: 700;
		color: #24342e;
	}

	.card-copy {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #6f786f;
	}

	.field-group {
		margin-top: 28rpx;
	}

	.field-label {
		font-size: 24rpx;
		color: #4c5f56;
		margin-bottom: 14rpx;
	}

	.field-input {
		height: 92rpx;
		padding: 0 26rpx;
		background: #fffdf9;
		border-radius: 24rpx;
		font-size: 28rpx;
		color: #24342e;
		box-shadow: inset 0 0 0 2rpx rgba(38, 77, 67, 0.08);
	}

	.meta-row {
		margin-top: 24rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
	}

	.remember-row {
		display: flex;
		align-items: center;
	}

	.remember-text,
	.link-text,
	.switch-copy,
	.switch-link {
		font-size: 24rpx;
	}

	.remember-text {
		color: #66756d;
	}

	.link-text,
	.switch-link {
		color: #cb633c;
	}

	.primary-btn {
		margin-top: 34rpx;
		height: 94rpx;
		line-height: 94rpx;
		border-radius: 24rpx;
		background: #cb633c;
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

	.switch-copy {
		color: #6f786f;
	}

	@media screen and (max-width: 420px) {
		.meta-row,
		.switch-row {
			flex-wrap: wrap;
		}
	}
</style>
