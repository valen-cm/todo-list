<template>
	<view class="page">
		<view class="hero-card note-hero">
			<text class="eyebrow">QUICK NOTES</text>
			<text class="headline">把一闪而过的灵感和重要信息，留在随时可翻的便签里。</text>
			<text class="subhead">适合记会议结论、购物灵感、临时想法，也能和待办页面快速切换。</text>
		</view>

		<view class="panel composer-panel">
			<text class="section-title">{{ editingNoteId ? '编辑笔记' : '新建笔记' }}</text>
			<input v-model="draft.title" class="title-input" placeholder="输入笔记标题" />
			<textarea v-model="draft.content" class="content-input" placeholder="写下你的想法、提醒或备忘"></textarea>
			<button class="save-btn" @click="submitNote">{{ editingNoteId ? '保存修改' : '保存笔记' }}</button>
			<view v-if="editingNoteId" class="edit-tip-row">
				<text class="edit-tip">点击保存后会更新当前笔记内容。</text>
				<text class="cancel-edit" @click="cancelEdit">取消编辑</text>
			</view>
		</view>

		<view class="panel notes-panel">
			<view class="panel-head">
				<view>
					<text class="section-title">最近笔记</text>
					<text class="section-copy">共 {{ notes.length }} 条，按新增顺序展示。</text>
				</view>
				<text class="clear-link" @click="clearNotes">清空全部</text>
			</view>

			<view v-if="isLoading || loadError" class="status-row">
				<text v-if="isLoading" class="status-text">正在加载笔记内容...</text>
				<text v-else class="status-text error">{{ loadError }}</text>
			</view>

			<view v-if="notes.length" class="note-list">
				<view v-for="item in notes" :key="item.id" class="note-card" :class="{ editing: editingNoteId === item.id }" @click="startEdit(item)">
					<text class="note-title">{{ item.title }}</text>
					<text class="note-content">{{ item.content }}</text>
					<view class="note-footer">
						<text class="note-time">{{ item.time }}</text>
						<text class="delete-link" @click.stop="removeNote(item.id)">删除</text>
					</view>
				</view>
			</view>

			<view v-else class="empty-state">
				<text class="empty-title">还没有笔记内容</text>
				<text class="empty-copy">先记下一条灵感，之后可以在底部继续切换回待办页。</text>
			</view>
		</view>

		<view class="bottom-switcher">
			<view class="switch-item" @tap="goTodo">
				<text class="switch-label">待办</text>
			</view>
			<view class="switch-item active">
				<text class="switch-label">笔记</text>
			</view>
			<view class="switch-item" @tap="goMail">
				<text class="switch-label">邮箱</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { clearNotes as clearNotesRequest, createNote, deleteNote, getNotes, updateNote } from '../../note-api'

	function normalizeNote(item) {
		return {
			id: item._id || item.id,
			title: item.title,
			content: item.content,
			time: formatDisplayTime(item.updatedAt || item.createdAt || item.time)
		}
	}

	function formatDisplayTime(value) {
		if (!value) {
			return '刚刚'
		}

		const date = new Date(value)

		if (Number.isNaN(date.getTime())) {
			return value
		}

		const now = new Date()
		const hour = `${date.getHours()}`.padStart(2, '0')
		const minute = `${date.getMinutes()}`.padStart(2, '0')

		if (date.toDateString() === now.toDateString()) {
			return `今天 ${hour}:${minute}`
		}

		const month = `${date.getMonth() + 1}`.padStart(2, '0')
		const day = `${date.getDate()}`.padStart(2, '0')
		return `${month}-${day} ${hour}:${minute}`
	}

	export default {
		data() {
			return {
				isLoading: false,
				loadError: '',
				editingNoteId: '',
				draft: {
					title: '',
					content: ''
				},
				notes: []
			}
		},
		onLoad() {
			this.loadNotes()
		},
		methods: {
			async loadNotes() {
				this.isLoading = true
				this.loadError = ''

				try {
					const list = await getNotes()
					this.notes = Array.isArray(list) ? list.map(item => normalizeNote(item)) : []
				} catch (error) {
					this.notes = []
					this.loadError = error.message || '加载笔记失败'
					uni.showToast({
						title: this.loadError,
						icon: 'none'
					})
				} finally {
					this.isLoading = false
				}
			},
			async addNote() {
				const title = this.draft.title.trim()
				const content = this.draft.content.trim()

				if (!title || !content) {
					uni.showToast({
						title: '请填写标题和内容',
						icon: 'none'
					})
					return
				}

				try {
					const note = await createNote({ title, content })
					this.notes.unshift(normalizeNote(note))
					this.draft.title = ''
					this.draft.content = ''
				} catch (error) {
					uni.showToast({
						title: error.message || '保存笔记失败',
						icon: 'none'
					})
				}
			},
			async saveEdit() {
				const title = this.draft.title.trim()
				const content = this.draft.content.trim()

				if (!title || !content || !this.editingNoteId) {
					return
				}

				try {
					const note = await updateNote(this.editingNoteId, { title, content })
					this.notes = this.notes.map(item => item.id === this.editingNoteId ? normalizeNote(note) : item)
					this.cancelEdit()
				} catch (error) {
					uni.showToast({
						title: error.message || '更新笔记失败',
						icon: 'none'
					})
				}
			},
			submitNote() {
				if (this.editingNoteId) {
					this.saveEdit()
					return
				}

				this.addNote()
			},
			startEdit(item) {
				this.editingNoteId = item.id
				this.draft.title = item.title
				this.draft.content = item.content
			},
			cancelEdit() {
				this.editingNoteId = ''
				this.draft.title = ''
				this.draft.content = ''
			},
			async removeNote(id) {
				try {
					await deleteNote(id)
					this.notes = this.notes.filter(item => item.id !== id)
					if (this.editingNoteId === id) {
						this.cancelEdit()
					}
				} catch (error) {
					uni.showToast({
						title: error.message || '删除笔记失败',
						icon: 'none'
					})
				}
			},
			async clearNotes() {
				if (!this.notes.length) {
					uni.showToast({
						title: '没有可清空的笔记',
						icon: 'none'
					})
					return
				}

				try {
					await clearNotesRequest()
					this.notes = []
				} catch (error) {
					uni.showToast({
						title: error.message || '清空笔记失败',
						icon: 'none'
					})
				}
			},
			goTodo() {
				uni.navigateTo({
					url: '/pages/index/index',
					fail: () => {
						uni.showToast({
							title: '跳转待办页失败',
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
			radial-gradient(circle at top left, #ffd8bb 0%, rgba(255, 216, 187, 0) 30%),
			linear-gradient(180deg, #f5ece2 0%, #efe5d8 100%);
		min-height: 100%;
	}

	.page {
		min-height: 100vh;
		padding: 48rpx 28rpx 180rpx;
		box-sizing: border-box;
	}

	.hero-card,
	.panel,
	.note-card,
	.bottom-switcher {
		border-radius: 32rpx;
		box-sizing: border-box;
	}

	.note-hero {
		padding: 42rpx 36rpx;
		background: linear-gradient(135deg, #6c4737 0%, #8d5f45 55%, #bb7c53 100%);
		box-shadow: 0 24rpx 60rpx rgba(108, 71, 55, 0.2);
		margin-bottom: 28rpx;
	}

	.eyebrow,
	.headline,
	.subhead,
	.section-title,
	.section-copy,
	.note-title,
	.note-content,
	.note-time,
	.empty-title,
	.empty-copy,
	.switch-label,
	.status-text {
		display: block;
	}

	.eyebrow {
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 244, 235, 0.76);
		margin-bottom: 18rpx;
	}

	.headline {
		font-size: 50rpx;
		line-height: 1.3;
		font-weight: 700;
		color: #fff7f1;
	}

	.subhead {
		margin-top: 18rpx;
		font-size: 26rpx;
		line-height: 1.7;
		color: rgba(255, 247, 241, 0.82);
	}

	.panel {
		padding: 28rpx;
		background: rgba(255, 251, 246, 0.88);
		box-shadow: 0 20rpx 50rpx rgba(113, 83, 56, 0.1);
		margin-bottom: 24rpx;
	}

	.section-title {
		font-size: 34rpx;
		font-weight: 700;
		color: #332b27;
	}

	.section-copy {
		margin-top: 10rpx;
		font-size: 23rpx;
		line-height: 1.6;
		color: #7b736f;
	}

	.title-input,
	.content-input {
		width: 100%;
		background: #fffdfa;
		border-radius: 24rpx;
		font-size: 28rpx;
		color: #312823;
		box-shadow: inset 0 0 0 2rpx rgba(121, 85, 62, 0.08);
		box-sizing: border-box;
	}

	.title-input {
		height: 92rpx;
		padding: 0 24rpx;
		margin-top: 22rpx;
	}

	.content-input {
		height: 240rpx;
		padding: 24rpx;
		margin-top: 18rpx;
	}

	.save-btn {
		margin-top: 24rpx;
		height: 92rpx;
		line-height: 92rpx;
		border-radius: 24rpx;
		background: #b6623d;
		color: #fff9f4;
		font-size: 28rpx;
		font-weight: 600;
	}

	.save-btn::after {
		border: none;
	}

	.edit-tip-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		margin-top: 18rpx;
	}

	.edit-tip,
	.cancel-edit {
		display: block;
		font-size: 24rpx;
	}

	.edit-tip {
		line-height: 1.6;
		color: #7b736f;
	}

	.cancel-edit {
		color: #b6623d;
		flex-shrink: 0;
	}

	.panel-head,
	.note-footer,
	.bottom-switcher {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18rpx;
	}

	.clear-link,
	.delete-link {
		font-size: 24rpx;
		color: #b6623d;
	}

	.status-row {
		margin-top: 22rpx;
		padding: 20rpx 24rpx;
		border-radius: 20rpx;
		background: #f9efe6;
	}

	.status-text {
		font-size: 24rpx;
		line-height: 1.6;
		color: #6d625b;
	}

	.status-text.error {
		color: #b65b3e;
	}

	.note-list {
		margin-top: 24rpx;
	}

	.note-card {
		padding: 26rpx;
		background: #fff9f3;
		margin-bottom: 18rpx;
	}

	.note-card.editing {
		background: linear-gradient(180deg, #fff6ee 0%, #f8ecdf 100%);
		box-shadow: inset 8rpx 0 0 #9a5538, 0 18rpx 36rpx rgba(154, 85, 56, 0.08);
	}

	.note-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #332923;
	}

	.note-content {
		margin-top: 14rpx;
		font-size: 25rpx;
		line-height: 1.8;
		color: #685b54;
	}

	.note-time {
		font-size: 22rpx;
		color: #8d837e;
	}

	.note-footer {
		margin-top: 18rpx;
	}

	.empty-state {
		margin-top: 24rpx;
		padding: 56rpx 24rpx;
		border-radius: 28rpx;
		background: #f8f1e8;
		text-align: center;
	}

	.empty-title {
		font-size: 30rpx;
		color: #3d302a;
	}

	.empty-copy {
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #827973;
	}

	.bottom-switcher {
		position: fixed;
		left: 28rpx;
		right: 28rpx;
		bottom: 28rpx;
		padding: 14rpx;
		background: rgba(39, 32, 28, 0.92);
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
		background: #fff6ef;
	}

	.switch-label {
		font-size: 24rpx;
		color: #f4e6dd;
	}

	.switch-item.active .switch-label {
		color: #352a24;
		font-weight: 700;
	}

	@media screen and (max-width: 420px) {
		.panel-head,
		.edit-tip-row,
		.note-footer {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
