const BASE_URL = 'http://10.225.49.83:3000'

function buildQuery(data = {}) {
	const keys = Object.keys(data).filter(key => data[key] !== undefined && data[key] !== null && data[key] !== '')

	if (!keys.length) {
		return ''
	}

	return `?${keys.map(key => `${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`).join('&')}`
}

function request({ url, method = 'GET', data }) {
	return new Promise((resolve, reject) => {
		const query = method === 'GET' || method === 'DELETE' ? buildQuery(data) : ''
		const payload = method === 'GET' || method === 'DELETE' ? undefined : data

		uni.request({
			url: `${BASE_URL}${url}${query}`,
			method,
			data: payload,
			success: (response) => {
				const { statusCode, data: body } = response

				if (statusCode >= 200 && statusCode < 300) {
					resolve(body)
					return
				}

				reject(new Error((body && body.message) || 'AI 接口请求失败'))
			},
			fail: (error) => {
				reject(new Error(error.errMsg || '网络请求失败'))
			}
		})
	})
}

export function getDailyAiBrief(date) {
	return request({
		url: '/api/ai/daily-brief',
		data: { date }
	})
}

export function explainNote(noteId) {
	return request({
		url: '/api/ai/note-explain',
		method: 'POST',
		data: { noteId }
	})
}

export function linkNotes(noteIds) {
	return request({
		url: '/api/ai/note-link',
		method: 'POST',
		data: { noteIds }
	})
}

export function askAi(payload) {
	return request({
		url: '/api/ai/chat',
		method: 'POST',
		data: payload
	})
}
