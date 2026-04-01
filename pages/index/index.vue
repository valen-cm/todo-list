<template>
	<view class="page">
		<view class="hero-card">
			<text class="eyebrow">CALENDAR TODO</text>
			<text class="headline">切换日期，就能翻看每一天留下的待办内容。</text>
			<text class="subhead">新增事项会记录到当前选中的日期，过去的安排也能随时回看。</text>
			<view class="hero-actions">
				<view class="hero-link" @click="goLogin">登录</view>
				<view class="hero-link outline" @click="goRegister">注册</view>
			</view>
		</view>

		<view class="panel calendar-panel">
			<view class="calendar-head">
				<view>
					<text class="section-label">日期视图</text>
					<text class="calendar-title">{{ formattedSelectedDate }}</text>
				</view>
				<picker mode="date" :value="selectedDate" start="2020-01-01" :end="today" @change="handleDateChange">
					<view class="calendar-picker">选择日期</view>
				</picker>
			</view>

			<view class="date-shortcuts">
				<view class="shortcut-chip" :class="{ active: selectedDate === today }" @click="selectDate(today)">今天</view>
				<view class="shortcut-chip" :class="{ active: selectedDate === yesterday }" @click="selectDate(yesterday)">昨天</view>
				<view class="shortcut-chip" :class="{ active: selectedDate === lastWeek }" @click="selectDate(lastWeek)">7 天前</view>
			</view>

			<text class="calendar-hint">{{ isHistoryDate ? '你正在查看历史日期的待办内容。' : '当前显示的是今天的待办内容。' }}</text>
		</view>

		<view class="panel ai-panel">
			<view class="ai-head">
				<view>
					<text class="section-label">AI ASSISTANT</text>
					<text class="ai-title">{{ formattedSelectedDate }} 的智能提醒</text>
				</view>
				<text class="refresh-link" @click="loadAiBrief">刷新</text>
			</view>

			<view v-if="aiLoading" class="status-row ai-status">
				<text class="status-text">AI 正在整理今日重点...</text>
			</view>

			<view v-else-if="aiError" class="status-row ai-status">
				<text class="status-text error">{{ aiError }}</text>
			</view>

			<view v-else class="ai-body">
				<text class="ai-summary">{{ aiBrief.summary }}</text>
				<view v-if="aiBrief.focus.length" class="ai-tags">
					<text v-for="item in aiBrief.focus" :key="item" class="ai-tag">{{ item }}</text>
				</view>
				<view v-if="aiBrief.todoTips.length" class="ai-list-block">
					<text class="ai-block-title">今日待办提醒</text>
					<text v-for="(item, index) in aiBrief.todoTips" :key="index" class="ai-bullet">{{ index + 1 }}. {{ item }}</text>
				</view>
				<view v-if="aiBrief.noteConnections.length" class="ai-list-block">
					<text class="ai-block-title">笔记串联建议</text>
					<text v-for="(item, index) in aiBrief.noteConnections" :key="index" class="ai-bullet">{{ index + 1 }}. {{ item }}</text>
				</view>
			</view>
		</view>

		<view class="panel">
			<view class="input-row">
				<input
					v-model="newTodo"
					class="todo-input"
					:placeholder="todoEditId ? '修改当前待办内容' : '为 ' + formattedSelectedDate + ' 添加待办事项'"
					confirm-type="done"
					@confirm="submitTodo"
				/>
				<button class="add-btn" @click="submitTodo">{{ todoEditId ? '保存' : '新增' }}</button>
			</view>
			<view v-if="todoEditId" class="edit-tip-row">
				<text class="edit-tip">正在编辑待办，保存后会更新原内容。</text>
				<text class="cancel-edit" @click="cancelTodoEdit">取消编辑</text>
			</view>

			<view class="stats-row">
				<view class="stat-card accent">
					<text class="stat-value">{{ pendingCount }}</text>
					<text class="stat-label">当日待完成</text>
				</view>
				<view class="stat-card soft">
					<text class="stat-value">{{ completedCount }}</text>
					<text class="stat-label">当日已完成</text>
				</view>
				<view class="stat-card warm">
					<text class="stat-value">{{ selectedDateList.length }}</text>
					<text class="stat-label">当日全部任务</text>
				</view>
			</view>

			<view class="filter-row">
				<view
					v-for="item in filters"
					:key="item.value"
					class="filter-chip"
					:class="{ active: currentFilter === item.value }"
					@click="currentFilter = item.value"
				>
					{{ item.label }}
				</view>
			</view>

			<view v-if="isLoading || loadError" class="status-row">
				<text v-if="isLoading" class="status-text">正在加载 {{ formattedSelectedDate }} 的待办...</text>
				<text v-else class="status-text error">{{ loadError }}</text>
			</view>

			<view v-if="displayList.length" class="list-wrap">
				<view
					v-for="item in displayList"
					:key="item.id"
					class="todo-item"
					:class="{ done: item.completed, editing: todoEditId === item.id }"
				>
					<view class="todo-main" @click="toggleTodo(item.id)">
						<view class="check-dot" :class="{ checked: item.completed }"></view>
						<view class="todo-copy">
							<text class="todo-title">{{ item.title }}</text>
							<text class="todo-meta">{{ item.completed ? '已完成，继续保持' : '点击可标记为完成' }} · {{ formatDateLabel(item.date) }}</text>
						</view>
					</view>
					<view class="todo-actions">
						<text class="edit-btn" @click.stop="startTodoEdit(item)">编辑</text>
						<text class="delete-btn" @click.stop="removeTodo(item.id)">删除</text>
					</view>
				</view>
			</view>

			<view v-else class="empty-state">
				<text class="empty-title">{{ formattedSelectedDate }} 还没有待办</text>
				<text class="empty-copy">切换到其他日期查看历史安排，或者直接为这一天新增一条任务。</text>
			</view>

			<view class="footer-row">
				<text class="footer-tip">{{ completedCount ? '已完成的事项会保留在对应日期里，方便之后按天回顾。' : '给不同日期留计划，查看历史会更清晰。' }}</text>
				<text class="clear-btn" @click="clearCompleted">清除当日已完成</text>
			</view>
		</view>

		<view class="bottom-switcher">
			<view class="switch-item active">
				<text class="switch-label">待办</text>
			</view>
			<view class="switch-item" @tap="goNotes">
				<text class="switch-label">笔记</text>
			</view>
			<view class="switch-item" @tap="goMail">
				<text class="switch-label">邮箱</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { getDailyAiBrief } from '../../ai-api'
	import { clearTodos, createTodo, deleteTodo, getTodos, updateTodo } from '../../todo-api'

	const DAY_MS = 24 * 60 * 60 * 1000

	function getDateString(offset = 0) {
		const now = new Date()
		now.setHours(0, 0, 0, 0)
		const target = new Date(now.getTime() + offset * DAY_MS)
		const year = target.getFullYear()
		const month = `${target.getMonth() + 1}`.padStart(2, '0')
		const day = `${target.getDate()}`.padStart(2, '0')
		return `${year}-${month}-${day}`
	}

	function normalizeTodo(item) {
		return {
			id: item._id || item.id,
			title: item.title,
			completed: !!item.completed,
			date: item.date
		}
	}

	export default {
		data() {
			const today = getDateString()
			const yesterday = getDateString(-1)
			const lastWeek = getDateString(-7)

			return {
				newTodo: '',
				todoEditId: '',
				aiLoading: false,
				aiError: '',
				aiBrief: {
					summary: '打开应用时，这里会展示今天待办重点和笔记串联建议。',
					focus: [],
					todoTips: [],
					noteConnections: []
				},
				isLoading: false,
				loadError: '',
				today,
				yesterday,
				lastWeek,
				selectedDate: today,
				currentFilter: 'all',
				filters: [
					{ label: '全部', value: 'all' },
					{ label: '进行中', value: 'pending' },
					{ label: '已完成', value: 'done' }
				],
				todoList: []
			}
		},
		async onLoad() {
			await this.loadTodos()
			await this.loadAiBrief()
		},
		computed: {
			selectedDateList() {
				return this.todoList
			},
			pendingCount() {
				return this.selectedDateList.filter(item => !item.completed).length
			},
			completedCount() {
				return this.selectedDateList.filter(item => item.completed).length
			},
			displayList() {
				if (this.currentFilter === 'pending') {
					return this.selectedDateList.filter(item => !item.completed)
				}

				if (this.currentFilter === 'done') {
					return this.selectedDateList.filter(item => item.completed)
				}

				return this.selectedDateList
			},
			formattedSelectedDate() {
				return this.formatDateLabel(this.selectedDate)
			},
			isHistoryDate() {
				return this.selectedDate < this.today
			}
		},
		methods: {
			getDateString(offset = 0) {
				return getDateString(offset)
			},
			normalizeAiBrief(payload = {}) {
				return {
					summary: payload.summary || '今天先完成最重要的一件事，再逐步推进剩余任务。',
					focus: Array.isArray(payload.focus) ? payload.focus : [],
					todoTips: Array.isArray(payload.todoTips) ? payload.todoTips : [],
					noteConnections: Array.isArray(payload.noteConnections) ? payload.noteConnections : []
				}
			},
			buildFallbackBrief() {
				const pendingTitles = this.todoList
					.filter(item => !item.completed)
					.slice(0, 3)
					.map(item => item.title)

				return {
					summary: pendingTitles.length
						? `今天还有 ${pendingTitles.length} 项重点待办，建议从最重要的一件开始。`
						: '今天的待办已经比较清爽，可以安排复盘或整理笔记。',
					focus: pendingTitles,
					todoTips: pendingTitles.length
						? pendingTitles.map(item => `优先推进「${item}」`)
						: ['当前没有待完成事项，可以补充新的计划'],
					noteConnections: ['后续可根据最近笔记自动串联知识点和行动建议']
				}
			},
			async loadAiBrief() {
				this.aiLoading = true
				this.aiError = ''

				try {
					const result = await getDailyAiBrief(this.selectedDate)
					this.aiBrief = this.normalizeAiBrief(result)
				} catch (error) {
					this.aiError = error.message || '加载 AI 提醒失败'
					this.aiBrief = this.buildFallbackBrief()
				} finally {
					this.aiLoading = false
				}
			},
			async loadTodos() {
				this.isLoading = true
				this.loadError = ''

				try {
					const list = await getTodos(this.selectedDate, 'all')
					this.todoList = Array.isArray(list) ? list.map(normalizeTodo) : []
				} catch (error) {
					this.todoList = []
					this.loadError = error.message || '加载待办失败'
					uni.showToast({
						title: this.loadError,
						icon: 'none'
					})
				} finally {
					this.isLoading = false
				}
			},
			formatDateLabel(date) {
				if (date === this.today) {
					return '今天'
				}

				if (date === this.yesterday) {
					return '昨天'
				}

				const parts = date.split('-')
				return `${parts[0]}年${parts[1]}月${parts[2]}日`
			},
			handleDateChange(event) {
				this.selectDate(event.detail.value)
			},
			async selectDate(date) {
				this.selectedDate = date
				this.currentFilter = 'all'
				await this.loadTodos()
				await this.loadAiBrief()
			},
			async addTodo() {
				const title = this.newTodo.trim()

				if (!title) {
					uni.showToast({
						title: '请输入待办内容',
						icon: 'none'
					})
					return
				}

				try {
					const todo = await createTodo({
						title,
						date: this.selectedDate
					})

					this.todoList.unshift(normalizeTodo(todo))
					this.newTodo = ''
					this.currentFilter = 'all'
				} catch (error) {
					uni.showToast({
						title: error.message || '创建待办失败',
						icon: 'none'
					})
				}
			},
			async updateTodoTitle() {
				const title = this.newTodo.trim()

				if (!title || !this.todoEditId) {
					return
				}

				try {
					const todo = await updateTodo(this.todoEditId, {
						title
					})

					this.todoList = this.todoList.map(item => item.id === this.todoEditId ? normalizeTodo(todo) : item)
					this.cancelTodoEdit()
				} catch (error) {
					uni.showToast({
						title: error.message || '更新待办失败',
						icon: 'none'
					})
				}
			},
			submitTodo() {
				if (this.todoEditId) {
					this.updateTodoTitle()
					return
				}

				this.addTodo()
			},
			startTodoEdit(item) {
				this.todoEditId = item.id
				this.newTodo = item.title
			},
			cancelTodoEdit() {
				this.todoEditId = ''
				this.newTodo = ''
			},
			async toggleTodo(id) {
				const target = this.todoList.find(item => item.id === id)

				if (!target) {
					return
				}

				try {
					const todo = await updateTodo(id, {
						completed: !target.completed
					})

					this.todoList = this.todoList.map(item => item.id === id ? normalizeTodo(todo) : item)
				} catch (error) {
					uni.showToast({
						title: error.message || '更新待办失败',
						icon: 'none'
					})
				}
			},
			async removeTodo(id) {
				try {
					await deleteTodo(id)
					this.todoList = this.todoList.filter(item => item.id !== id)
					if (this.todoEditId === id) {
						this.cancelTodoEdit()
					}
				} catch (error) {
					uni.showToast({
						title: error.message || '删除待办失败',
						icon: 'none'
					})
				}
			},
			async clearCompleted() {
				if (!this.completedCount) {
					uni.showToast({
						title: '这一天还没有已完成事项',
						icon: 'none'
					})
					return
				}

				try {
					await clearTodos(this.selectedDate, true)
					this.todoList = this.todoList.filter(item => !item.completed)
					this.currentFilter = 'all'
				} catch (error) {
					uni.showToast({
						title: error.message || '清理已完成失败',
						icon: 'none'
					})
				}
			},
			goLogin() {
				uni.navigateTo({
					url: '/pages/auth/login'
				})
			},
			goRegister() {
				uni.navigateTo({
					url: '/pages/auth/register'
				})
			},
			goNotes() {
				uni.navigateTo({
					url: '/pages/notes/index',
					fail: () => {
						uni.showToast({
							title: '跳转笔记页失败',
							icon: 'none'
						})
					}
				})
			},
			goMail() {
				uni.navigateTo({
					url: '/pages/mail/index'
				})
			}
		}
	}
</script>

<style>
	page {
		background:
			radial-gradient(circle at top left, #ffd7a8 0%, rgba(255, 215, 168, 0) 32%),
			linear-gradient(180deg, #f4efe6 0%, #efe5d6 100%);
		min-height: 100%;
	}

	.page {
		min-height: 100vh;
		padding: 48rpx 28rpx 180rpx;
		box-sizing: border-box;
	}

	.hero-card,
	.panel {
		border-radius: 32rpx;
		box-sizing: border-box;
	}

	.hero-card {
		padding: 42rpx 36rpx;
		background: linear-gradient(135deg, #1f4d3c 0%, #295f4b 55%, #527960 100%);
		box-shadow: 0 24rpx 60rpx rgba(31, 77, 60, 0.22);
		margin-bottom: 28rpx;
	}

	.eyebrow,
	.subhead,
	.section-label,
	.calendar-title,
	.calendar-hint,
	.stat-value,
	.stat-label,
	.todo-title,
	.todo-meta,
	.empty-title,
	.empty-copy,
	.footer-tip {
		display: block;
	}

	.eyebrow {
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 244, 227, 0.72);
		margin-bottom: 18rpx;
	}

	.headline {
		display: block;
		font-size: 52rpx;
		line-height: 1.28;
		font-weight: 700;
		color: #fff8ef;
	}

	.subhead {
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: rgba(255, 248, 239, 0.78);
	}

	.hero-actions {
		display: flex;
		gap: 16rpx;
		margin-top: 28rpx;
	}

	.hero-link {
		padding: 16rpx 32rpx;
		border-radius: 999rpx;
		background: #fff5e8;
		font-size: 24rpx;
		color: #224437;
	}

	.hero-link.outline {
		background: rgba(255, 248, 239, 0.08);
		box-shadow: inset 0 0 0 2rpx rgba(255, 248, 239, 0.45);
		color: #fff8ef;
	}

	.panel {
		padding: 28rpx;
		background: rgba(255, 251, 245, 0.84);
		backdrop-filter: blur(14rpx);
		box-shadow: 0 20rpx 50rpx rgba(107, 83, 47, 0.12);
	}

	.calendar-panel {
		margin-bottom: 24rpx;
	}

	.calendar-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
	}

	.section-label {
		font-size: 22rpx;
		letter-spacing: 4rpx;
		color: #7b8278;
	}

	.calendar-title {
		margin-top: 10rpx;
		font-size: 38rpx;
		font-weight: 700;
		color: #23382d;
	}

	.calendar-picker {
		padding: 18rpx 28rpx;
		border-radius: 999rpx;
		background: #295f4b;
		font-size: 24rpx;
		color: #fff8ef;
	}

	.date-shortcuts {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 24rpx;
	}

	.shortcut-chip,
	.filter-chip {
		padding: 14rpx 28rpx;
		border-radius: 999rpx;
		font-size: 24rpx;
	}

	.shortcut-chip {
		background: #edf4df;
		color: #476252;
	}

	.shortcut-chip.active,
	.filter-chip.active {
		background: #295f4b;
		color: #fff7ef;
	}

	.calendar-hint {
		margin-top: 18rpx;
		font-size: 23rpx;
		line-height: 1.6;
		color: #647268;
	}

	.ai-panel {
		margin-bottom: 24rpx;
		background: linear-gradient(180deg, rgba(240, 247, 238, 0.96) 0%, rgba(255, 251, 245, 0.92) 100%);
	}

	.ai-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 18rpx;
	}

	.ai-title,
	.ai-summary,
	.ai-block-title,
	.ai-bullet {
		display: block;
	}

	.ai-title {
		margin-top: 10rpx;
		font-size: 34rpx;
		font-weight: 700;
		color: #21382d;
	}

	.refresh-link {
		font-size: 24rpx;
		color: #295f4b;
		padding-top: 4rpx;
		flex-shrink: 0;
	}

	.ai-status {
		margin-top: 22rpx;
	}

	.ai-body {
		margin-top: 22rpx;
	}

	.ai-summary {
		font-size: 27rpx;
		line-height: 1.8;
		color: #314238;
	}

	.ai-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 14rpx;
		margin-top: 20rpx;
	}

	.ai-tag {
		padding: 12rpx 22rpx;
		border-radius: 999rpx;
		background: #edf4df;
		font-size: 22rpx;
		color: #436051;
	}

	.ai-list-block {
		margin-top: 24rpx;
	}

	.ai-block-title {
		font-size: 24rpx;
		font-weight: 700;
		color: #295f4b;
	}

	.ai-bullet {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #5f6e65;
	}

	.status-row {
		margin-top: 24rpx;
		padding: 20rpx 24rpx;
		border-radius: 20rpx;
		background: #f7f1e7;
	}

	.status-text {
		display: block;
		font-size: 24rpx;
		line-height: 1.6;
		color: #55635a;
	}

	.status-text.error {
		color: #bf5c3d;
	}

	.input-row {
		display: flex;
		align-items: center;
		gap: 18rpx;
	}

	.edit-tip-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		margin-top: 18rpx;
	}

	.edit-tip {
		display: block;
		font-size: 22rpx;
		line-height: 1.6;
		color: #6d766f;
	}

	.cancel-edit {
		font-size: 24rpx;
		color: #c86442;
		flex-shrink: 0;
	}

	.todo-input {
		flex: 1;
		height: 92rpx;
		background: #fffdf9;
		border-radius: 24rpx;
		padding: 0 28rpx;
		font-size: 28rpx;
		color: #2d342b;
		box-shadow: inset 0 0 0 2rpx rgba(49, 88, 68, 0.08);
	}

	.add-btn {
		margin: 0;
		padding: 0 32rpx;
		height: 92rpx;
		line-height: 92rpx;
		border-radius: 24rpx;
		background: #d3693f;
		color: #fff7f0;
		font-size: 28rpx;
		font-weight: 600;
	}

	.add-btn::after {
		border: none;
	}

	.stats-row {
		display: flex;
		gap: 18rpx;
		margin-top: 28rpx;
	}

	.stat-card {
		flex: 1;
		padding: 24rpx 18rpx;
		border-radius: 24rpx;
	}

	.accent {
		background: #edf4df;
	}

	.soft {
		background: #f8ead7;
	}

	.warm {
		background: #f4dfd5;
	}

	.stat-value {
		font-size: 42rpx;
		font-weight: 700;
		color: #20372c;
	}

	.stat-label {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #53635b;
	}

	.filter-row {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 28rpx;
	}

	.filter-chip {
		background: #f7f1e7;
		color: #647268;
	}

	.list-wrap {
		margin-top: 28rpx;
	}

	.todo-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		padding: 24rpx 8rpx;
		border-bottom: 2rpx solid rgba(52, 78, 65, 0.08);
	}

	.todo-item.editing {
		background: linear-gradient(90deg, rgba(237, 244, 223, 0.95) 0%, rgba(255, 249, 240, 0.95) 100%);
		border-radius: 24rpx;
		padding-left: 18rpx;
		padding-right: 18rpx;
		box-shadow: inset 8rpx 0 0 #295f4b;
	}

	.todo-item.done .todo-title {
		text-decoration: line-through;
		color: #8c9188;
	}

	.todo-main {
		flex: 1;
		display: flex;
		align-items: center;
	}

	.check-dot {
		width: 34rpx;
		height: 34rpx;
		border-radius: 50%;
		margin-right: 20rpx;
		background: #ffffff;
		box-shadow: inset 0 0 0 3rpx #b8c1b5;
		position: relative;
		flex-shrink: 0;
	}

	.check-dot.checked {
		background: #295f4b;
		box-shadow: none;
	}

	.check-dot.checked::after {
		content: '';
		position: absolute;
		left: 12rpx;
		top: 7rpx;
		width: 8rpx;
		height: 14rpx;
		border-right: 4rpx solid #fff9f2;
		border-bottom: 4rpx solid #fff9f2;
		transform: rotate(45deg);
	}

	.todo-copy {
		flex: 1;
	}

	.todo-title {
		font-size: 30rpx;
		line-height: 1.5;
		color: #29342d;
	}

	.todo-meta {
		margin-top: 6rpx;
		font-size: 22rpx;
		color: #8a8f86;
	}

	.delete-btn {
		font-size: 24rpx;
		color: #c86442;
		padding: 10rpx 0 10rpx 20rpx;
		flex-shrink: 0;
	}

	.todo-actions {
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}

	.edit-btn {
		font-size: 24rpx;
		color: #295f4b;
		padding: 10rpx 0 10rpx 20rpx;
		flex-shrink: 0;
	}

	.empty-state {
		margin-top: 28rpx;
		padding: 56rpx 24rpx;
		border-radius: 28rpx;
		background: #f8f4ec;
		text-align: center;
	}

	.empty-title {
		font-size: 30rpx;
		color: #314238;
	}

	.empty-copy {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #7d857d;
	}

	.footer-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		margin-top: 28rpx;
	}

	.footer-tip {
		flex: 1;
		font-size: 22rpx;
		line-height: 1.6;
		color: #6d766f;
	}

	.clear-btn {
		font-size: 24rpx;
		color: #295f4b;
		flex-shrink: 0;
	}

	.bottom-switcher {
		position: fixed;
		left: 28rpx;
		right: 28rpx;
		bottom: 28rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18rpx;
		padding: 14rpx;
		border-radius: 32rpx;
		background: rgba(24, 42, 35, 0.94);
		backdrop-filter: blur(12rpx);
		box-sizing: border-box;
		z-index: 10;
	}

	.switch-item {
		flex: 1;
		padding: 18rpx 16rpx;
		border-radius: 22rpx;
		text-align: center;
	}

	.switch-item.active {
		background: #fff7ee;
	}

	.switch-label {
		display: block;
		font-size: 24rpx;
		color: #ebf1ec;
	}

	.switch-item.active .switch-label {
		color: #234136;
		font-weight: 700;
	}

	@media screen and (max-width: 420px) {
		.calendar-head,
		.ai-head,
		.stats-row,
		.edit-tip-row,
		.footer-row,
		.input-row {
			flex-direction: column;
			align-items: stretch;
		}

		.hero-actions {
			flex-wrap: wrap;
		}

		.calendar-picker,
		.add-btn {
			width: 100%;
			box-sizing: border-box;
			text-align: center;
		}

		.bottom-switcher {
			left: 20rpx;
			right: 20rpx;
			bottom: 20rpx;
		}

		.delete-btn {
			padding-left: 0;
		}

		.todo-item {
			align-items: flex-start;
		}
	}
</style>
