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

				reject(new Error((body && body.message) || '邮箱接口请求失败'))
			},
			fail: (error) => {
				reject(new Error(error.errMsg || '网络请求失败'))
			}
		})
	})
}

export function getMailDashboard(params = {}) {
	return request({
		url: '/api/mail/dashboard',
		data: params
	})
}

export function syncMailbox(params = {}) {
	return request({
		url: '/api/mail/sync',
		method: 'POST',
		data: params
	})
}

export function analyzeMail(id) {
	return request({
		url: `/api/mail/messages/${id}/analyze`,
		method: 'POST'
	})
}
