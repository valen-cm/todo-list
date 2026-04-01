<template>
	<view class="page">
		<view class="hero-card mail-hero">
			<text class="eyebrow">MAIL + AI</text>
			<text class="headline">把邮箱信息同步进来，再交给 AI 帮你整理重点和后续动作。</text>
			<text class="subhead">现在页面已经切成真实请求结构，后端可用时会直接展示邮箱同步和 AI 分析结果。</text>
		</view>

		<view class="panel account-panel">
			<view class="account-head">
				<view>
					<text class="section-label">MAILBOX STATUS</text>
					<text class="account-title">{{ mailbox.email }}</text>
				</view>
				<view class="sync-chip">{{ mailbox.lastSync }}</view>
			</view>

			<view class="stats-row">
				<view class="stat-card accent">
					<text class="stat-value">{{ mailbox.unreadCount }}</text>
					<text class="stat-label">未读邮件</text>
				</view>
				<view class="stat-card soft">
					<text class="stat-value">{{ mailbox.todayCount }}</text>
					<text class="stat-label">今日新邮件</text>
				</view>
				<view class="stat-card warm">
					<text class="stat-value">{{ mailbox.aiProcessed }}</text>
					<text class="stat-label">已整理</text>
				</view>
			</view>

			<view class="date-filter-row">
				<picker mode="date" :value="syncRange.fromDate" :end="syncRange.toDate || today" @change="handleFromDateChange">
					<view class="date-chip">
						<text class="date-chip-label">开始日期</text>
						<text class="date-chip-value">{{ syncRange.fromDate || '请选择' }}</text>
					</view>
				</picker>
				<picker mode="date" :value="syncRange.toDate" :start="syncRange.fromDate || ''" :end="today" @change="handleToDateChange">
					<view class="date-chip">
						<text class="date-chip-label">结束日期</text>
						<text class="date-chip-value">{{ syncRange.toDate || '请选择' }}</text>
					</view>
				</picker>
				<text class="clear-range" @click="resetSyncRange">清空日期</text>
			</view>
		</view>

		<view class="panel ai-panel">
			<view class="panel-head">
				<view>
					<text class="section-label">AI DIGEST</text>
					<text class="panel-title">邮件整理结果</text>
				</view>
				<text class="refresh-link" @click="refreshAnalysis">重新分析</text>
			</view>

			<view v-if="analyzeLoading" class="status-row">
				<text class="status-text">AI 正在分析这封邮件...</text>
			</view>
			<view v-else-if="analyzeError" class="status-row">
				<text class="status-text error">{{ analyzeError }}</text>
			</view>

			<view v-else class="digest-card">
				<text class="digest-title">{{ selectedMail.ai.title }}</text>
				<text class="digest-summary">{{ selectedMail.ai.summary }}</text>

				<view class="digest-block" v-if="selectedMail.ai.highlights.length">
					<text class="digest-label">关键信息</text>
					<text v-for="(item, index) in selectedMail.ai.highlights" :key="index" class="digest-bullet">{{ index + 1 }}. {{ item }}</text>
				</view>

				<view class="digest-block" v-if="selectedMail.ai.actions.length">
					<text class="digest-label">建议动作</text>
					<view v-for="(item, index) in selectedMail.ai.actions" :key="index" class="action-row">
						<text class="digest-bullet action">{{ index + 1 }}. {{ item }}</text>
						<text class="todo-link" @click="addActionToTodo(item)">加入待办</text>
					</view>
				</view>
			</view>
		</view>

		<view class="panel mail-list-panel">
			<view class="panel-head">
				<view>
					<text class="section-label">INBOX</text>
					<text class="panel-title">最近邮件</text>
				</view>
				<text class="refresh-link" @click="refreshDashboard">同步邮箱</text>
			</view>

			<view v-if="isLoading || loadError" class="status-row">
				<text v-if="isLoading" class="status-text">正在同步邮箱数据...</text>
				<text v-else class="status-text error">{{ loadError }}</text>
			</view>

			<view v-else-if="mailList.length" class="mail-list">
				<view
					v-for="item in mailList"
					:key="item.id"
					class="mail-card"
					:class="{ active: activeMailId === item.id, unread: item.unread }"
					@click="selectMail(item.id)"
				>
					<view class="mail-top">
						<text class="mail-from">{{ item.from }}</text>
						<text class="mail-time">{{ item.time }}</text>
					</view>
					<text class="mail-subject">{{ item.subject }}</text>
					<text class="mail-preview">{{ item.preview }}</text>
					<view class="mail-tags">
						<text v-for="tag in item.tags" :key="tag" class="mail-tag">{{ tag }}</text>
					</view>
				</view>
			</view>

			<view v-else class="empty-state">
				<text class="empty-title">暂时没有邮件</text>
				<text class="empty-copy">等后端同步到邮箱内容后，这里会展示最近邮件和 AI 整理结果。</text>
			</view>
		</view>

		<view class="bottom-switcher">
			<view class="switch-item" @tap="goTodo">
				<text class="switch-label">待办</text>
			</view>
			<view class="switch-item" @tap="goNotes">
				<text class="switch-label">笔记</text>
			</view>
			<view class="switch-item active">
				<text class="switch-label">邮箱</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { analyzeMail, getMailDashboard, syncMailbox } from '../../mail-api'
	import { createTodo } from '../../todo-api'

	const MOCK_DASHBOARD = {
		mailbox: {
			email: 'example@qq.com',
			lastSync: '刚刚同步',
			unreadCount: 2,
			todayCount: 3,
			aiProcessed: 3
		},
		messages: [
			{
				id: 'mail-1',
				from: '腾讯文档团队',
				subject: '项目周会纪要与待确认事项',
				preview: '请在今天 18:00 前确认联调时间，并补充接口说明文档。',
				time: '09:42',
				unread: true,
				tags: ['项目', '待回复'],
				ai: {
					title: '周会纪要整理',
					summary: '这封邮件主要要求你确认联调时间，并在今晚前补齐接口说明，属于需要当日处理的项目推进邮件。',
					highlights: ['对方等待你确认联调时间窗口', '需要补充接口说明文档给协作方', '截止时间是今天 18:00 前'],
					actions: ['先回复联调时间，避免对方等待', '把接口说明整理成可发送版本', '完成后加入待办做跟进确认']
				}
			},
			{
				id: 'mail-2',
				from: 'QQ 邮箱提醒',
				subject: '你的账单与服务续费提示',
				preview: '本月云服务将在 3 天后到期，请及时检查是否需要续费。',
				time: '昨天 21:15',
				unread: false,
				tags: ['账单', '提醒'],
				ai: {
					title: '续费提醒整理',
					summary: '这是系统通知类邮件，核心信息是某项云服务将在 3 天后到期，建议尽快确认是否继续使用。',
					highlights: ['存在明确到期时间', '如果忽略可能导致服务中断'],
					actions: ['核对当前服务是否仍在使用', '如需要继续使用则安排续费', '把到期日加入待办提醒']
				}
			},
			{
				id: 'mail-3',
				from: '学习社群',
				subject: '本周前端分享资料已经上传',
				preview: '本周的前端工程化资料、示例代码和回放链接已经整理完毕。',
				time: '昨天 14:08',
				unread: true,
				tags: ['学习', '资料'],
				ai: {
					title: '学习资料整理',
					summary: '这封邮件适合进入笔记流，主要内容是本周前端工程化资料更新，可以整理成知识清单和复习任务。',
					highlights: ['包含资料、示例代码和回放链接', '适合沉淀到笔记系统里'],
					actions: ['把资料链接摘录到笔记', '安排一个专注时段学习回放', '提炼一份前端工程化知识摘要']
				}
			}
		]
	}

	function normalizeAiDigest(payload = {}, fallback = {}) {
		return {
			title: payload.title || fallback.title || 'AI 邮件整理',
			summary: payload.summary || fallback.summary || 'AI 会在这里整理邮件重点。',
			highlights: Array.isArray(payload.highlights) ? payload.highlights : fallback.highlights || [],
			actions: Array.isArray(payload.actions) ? payload.actions : fallback.actions || []
		}
	}

	function normalizeMail(item = {}) {
		return {
			id: item.id || item._id || '',
			from: item.from || '未知发件人',
			subject: item.subject || '(无主题)',
			preview: item.preview || item.snippet || '',
			time: item.time || item.receivedAt || '',
			unread: !!item.unread,
			tags: Array.isArray(item.tags) ? item.tags : [],
			ai: normalizeAiDigest(item.ai)
		}
	}

	export default {
		data() {
			const now = new Date()
			const year = now.getFullYear()
			const month = `${now.getMonth() + 1}`.padStart(2, '0')
			const day = `${now.getDate()}`.padStart(2, '0')
			const today = `${year}-${month}-${day}`

			return {
				today,
				isLoading: false,
				loadError: '',
				analyzeLoading: false,
				analyzeError: '',
				syncRange: {
					fromDate: '',
					toDate: today
				},
				mailbox: { ...MOCK_DASHBOARD.mailbox },
				activeMailId: MOCK_DASHBOARD.messages[0].id,
				mailList: MOCK_DASHBOARD.messages.map(item => normalizeMail(item))
			}
		},
		onLoad() {
			this.loadDashboard()
		},
		computed: {
			selectedMail() {
				return this.mailList.find(item => item.id === this.activeMailId) || this.mailList[0] || {
					ai: normalizeAiDigest()
				}
			}
		},
		methods: {
			getSyncParams() {
				return {
					fromDate: this.syncRange.fromDate,
					toDate: this.syncRange.toDate
				}
			},
			handleFromDateChange(event) {
				const value = event.detail.value
				this.syncRange.fromDate = value

				if (this.syncRange.toDate && this.syncRange.toDate < value) {
					this.syncRange.toDate = value
				}
			},
			handleToDateChange(event) {
				this.syncRange.toDate = event.detail.value
			},
			resetSyncRange() {
				this.syncRange.fromDate = ''
				this.syncRange.toDate = this.today
			},
			applyDashboard(payload = {}) {
				const messages = Array.isArray(payload.messages) && payload.messages.length
					? payload.messages.map(item => normalizeMail(item))
					: MOCK_DASHBOARD.messages.map(item => normalizeMail(item))

				this.mailbox = {
					email: payload.mailbox?.email || MOCK_DASHBOARD.mailbox.email,
					lastSync: payload.mailbox?.lastSync || MOCK_DASHBOARD.mailbox.lastSync,
					unreadCount: payload.mailbox?.unreadCount ?? messages.filter(item => item.unread).length,
					todayCount: payload.mailbox?.todayCount ?? messages.length,
					aiProcessed: payload.mailbox?.aiProcessed ?? messages.filter(item => item.ai.summary).length
				}

				this.mailList = messages
				this.activeMailId = messages.some(item => item.id === this.activeMailId) ? this.activeMailId : (messages[0] && messages[0].id) || ''
			},
			async loadDashboard() {
				this.isLoading = true
				this.loadError = ''

				try {
					const result = await getMailDashboard(this.getSyncParams())
					this.applyDashboard(result)
				} catch (error) {
					this.loadError = error.message || '加载邮箱数据失败'
					this.applyDashboard(MOCK_DASHBOARD)
				} finally {
					this.isLoading = false
				}
			},
			async refreshDashboard() {
				this.isLoading = true
				this.loadError = ''

				try {
					const result = await syncMailbox(this.getSyncParams())
					this.applyDashboard(result)
					uni.showToast({
						title: '邮箱已同步',
						icon: 'none'
					})
				} catch (error) {
					this.loadError = error.message || '同步邮箱失败'
					uni.showToast({
						title: this.loadError,
						icon: 'none'
					})
				} finally {
					this.isLoading = false
				}
			},
			selectMail(id) {
				this.activeMailId = id
				this.analyzeError = ''
			},
			async refreshAnalysis() {
				if (!this.activeMailId) {
					return
				}

				const current = this.mailList.find(item => item.id === this.activeMailId)
				this.analyzeLoading = true
				this.analyzeError = ''

				try {
					const result = await analyzeMail(this.activeMailId)
					const digest = normalizeAiDigest(result, current ? current.ai : {})
					this.mailList = this.mailList.map(item => item.id === this.activeMailId ? { ...item, ai: digest } : item)
				} catch (error) {
					this.analyzeError = error.message || '邮件分析失败'
				}
				finally {
					this.analyzeLoading = false
				}
			},
			async addActionToTodo(action) {
				if (!action) {
					return
				}

				const now = new Date()
				const year = now.getFullYear()
				const month = `${now.getMonth() + 1}`.padStart(2, '0')
				const day = `${now.getDate()}`.padStart(2, '0')
				const date = `${year}-${month}-${day}`

				try {
					await createTodo({
						title: action,
						date
					})

					uni.showToast({
						title: '已加入今日待办',
						icon: 'none'
					})
				} catch (error) {
					uni.showToast({
						title: error.message || '加入待办失败',
						icon: 'none'
					})
				}
			},
			goTodo() {
				uni.navigateTo({
					url: '/pages/index/index'
				})
			},
			goNotes() {
				uni.navigateTo({
					url: '/pages/notes/index'
				})
			}
		}
	}
</script>

<style>
	page {
		background:
			radial-gradient(circle at top left, #cde7ff 0%, rgba(205, 231, 255, 0) 32%),
			linear-gradient(180deg, #edf4fb 0%, #e7eef7 100%);
		min-height: 100%;
	}

	.page {
		min-height: 100vh;
		padding: 48rpx 28rpx 180rpx;
		box-sizing: border-box;
	}

	.hero-card,
	.panel,
	.digest-card,
	.mail-card,
	.bottom-switcher,
	.status-row,
	.empty-state {
		border-radius: 32rpx;
		box-sizing: border-box;
	}

	.mail-hero {
		padding: 42rpx 36rpx;
		background: linear-gradient(135deg, #224a78 0%, #2d6ba1 55%, #4c89ba 100%);
		box-shadow: 0 24rpx 60rpx rgba(34, 74, 120, 0.18);
		margin-bottom: 28rpx;
	}

	.eyebrow,
	.headline,
	.subhead,
	.section-label,
	.account-title,
	.stat-value,
	.stat-label,
	.panel-title,
	.digest-title,
	.digest-summary,
	.digest-label,
	.digest-bullet,
	.mail-from,
	.mail-subject,
	.mail-preview,
	.mail-time,
	.switch-label,
	.status-text,
	.empty-title,
	.empty-copy,
	.todo-link {
		display: block;
	}

	.eyebrow {
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(241, 248, 255, 0.78);
		margin-bottom: 18rpx;
	}

	.headline {
		font-size: 50rpx;
		line-height: 1.3;
		font-weight: 700;
		color: #f8fbff;
	}

	.subhead {
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: rgba(244, 249, 255, 0.84);
	}

	.panel {
		padding: 28rpx;
		background: rgba(255, 255, 255, 0.78);
		backdrop-filter: blur(14rpx);
		box-shadow: 0 20rpx 50rpx rgba(79, 104, 136, 0.12);
		margin-bottom: 24rpx;
	}

	.account-head,
	.panel-head,
	.mail-top,
	.bottom-switcher,
	.action-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18rpx;
	}

	.section-label {
		font-size: 22rpx;
		letter-spacing: 4rpx;
		color: #77879a;
	}

	.account-title,
	.panel-title {
		margin-top: 10rpx;
		font-size: 36rpx;
		font-weight: 700;
		color: #23384d;
	}

	.sync-chip,
	.refresh-link,
	.mail-tag {
		font-size: 22rpx;
	}

	.sync-chip {
		padding: 14rpx 24rpx;
		border-radius: 999rpx;
		background: #e4f0fb;
		color: #3e678c;
	}

	.stats-row {
		display: flex;
		gap: 18rpx;
		margin-top: 24rpx;
	}

	.date-filter-row {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 24rpx;
		align-items: center;
	}

	.date-chip,
	.date-chip-label,
	.date-chip-value,
	.clear-range {
		display: block;
	}

	.date-chip {
		min-width: 220rpx;
		padding: 18rpx 22rpx;
		border-radius: 24rpx;
		background: #f5f9fd;
		box-shadow: inset 0 0 0 2rpx rgba(86, 124, 163, 0.08);
	}

	.date-chip-label {
		font-size: 20rpx;
		color: #7a8ca0;
	}

	.date-chip-value {
		margin-top: 10rpx;
		font-size: 24rpx;
		color: #28405a;
		font-weight: 600;
	}

	.clear-range {
		font-size: 24rpx;
		color: #2d6ba1;
		padding: 0 8rpx;
	}

	.stat-card {
		flex: 1;
		padding: 24rpx 18rpx;
		border-radius: 24rpx;
	}

	.accent {
		background: #e3f2f9;
	}

	.soft {
		background: #edf2fb;
	}

	.warm {
		background: #f3e9df;
	}

	.stat-value {
		font-size: 42rpx;
		font-weight: 700;
		color: #23405b;
	}

	.stat-label {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #5f7386;
	}

	.refresh-link {
		color: #2d6ba1;
		flex-shrink: 0;
	}

	.status-row,
	.empty-state {
		margin-top: 24rpx;
		padding: 28rpx;
		background: #f6faff;
	}

	.status-text {
		font-size: 24rpx;
		line-height: 1.6;
		color: #587088;
	}

	.status-text.error {
		color: #bf5c3d;
	}

	.empty-title {
		font-size: 30rpx;
		color: #2b3d53;
	}

	.empty-copy {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #6a7f92;
	}

	.digest-card {
		margin-top: 24rpx;
		padding: 28rpx;
		background: linear-gradient(180deg, #f8fbff 0%, #eef5fc 100%);
	}

	.digest-title {
		font-size: 32rpx;
		font-weight: 700;
		color: #24405a;
	}

	.digest-summary {
		margin-top: 14rpx;
		font-size: 26rpx;
		line-height: 1.8;
		color: #536b82;
	}

	.digest-block {
		margin-top: 24rpx;
	}

	.digest-label {
		font-size: 24rpx;
		font-weight: 700;
		color: #2d6ba1;
	}

	.digest-bullet {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #536b82;
		flex: 1;
	}

	.digest-bullet.action {
		color: #7b573f;
	}

	.todo-link {
		font-size: 22rpx;
		color: #2d6ba1;
		flex-shrink: 0;
		padding-left: 16rpx;
	}

	.mail-list {
		margin-top: 24rpx;
	}

	.mail-card {
		padding: 26rpx;
		background: #fbfdff;
		margin-bottom: 18rpx;
		border: 2rpx solid rgba(86, 124, 163, 0.08);
	}

	.mail-card.active {
		background: linear-gradient(180deg, #f4f9ff 0%, #edf4fb 100%);
		box-shadow: inset 8rpx 0 0 #2d6ba1, 0 18rpx 36rpx rgba(45, 107, 161, 0.08);
	}

	.mail-card.unread .mail-from,
	.mail-card.unread .mail-subject {
		font-weight: 700;
	}

	.mail-time {
		font-size: 22rpx;
		color: #7c8fa2;
		flex-shrink: 0;
	}

	.mail-from {
		font-size: 24rpx;
		color: #51708d;
	}

	.mail-subject {
		margin-top: 12rpx;
		font-size: 30rpx;
		line-height: 1.5;
		color: #23384d;
	}

	.mail-preview {
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #687c90;
	}

	.mail-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-top: 18rpx;
	}

	.mail-tag {
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		background: #e8f1fa;
		color: #45698a;
	}

	.bottom-switcher {
		position: fixed;
		left: 28rpx;
		right: 28rpx;
		bottom: 28rpx;
		padding: 14rpx;
		background: rgba(26, 38, 52, 0.94);
		backdrop-filter: blur(12rpx);
		z-index: 10;
	}

	.switch-item {
		flex: 1;
		padding: 18rpx 16rpx;
		border-radius: 22rpx;
		text-align: center;
	}

	.switch-item.active {
		background: #f4f9ff;
	}

	.switch-label {
		font-size: 24rpx;
		color: #eaf2fb;
	}

	.switch-item.active .switch-label {
		color: #28405a;
		font-weight: 700;
	}

	@media screen and (max-width: 420px) {
		.account-head,
		.panel-head,
		.mail-top,
		.stats-row,
		.action-row,
		.date-filter-row {
			flex-direction: column;
			align-items: stretch;
		}

		.bottom-switcher {
			left: 20rpx;
			right: 20rpx;
			bottom: 20rpx;
		}

		.todo-link {
			padding-left: 0;
		}
	}
</style>
