// Cookie工具类

/**
 * 设置Cookie
 * @param {string} name - Cookie名称
 * @param {string} value - Cookie值
 * @param {number} days - 过期天数
 */
export const setCookie = (name, value, days = 30) => {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/`
}

/**
 * 获取Cookie
 * @param {string} name - Cookie名称
 * @returns {string|null} Cookie值
 */
export const getCookie = (name) => {
  const cookieName = `${name}=`
  const cookies = document.cookie.split(';')
  
  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i]
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1)
    }
    if (cookie.indexOf(cookieName) === 0) {
      return decodeURIComponent(cookie.substring(cookieName.length, cookie.length))
    }
  }
  return null
}

/**
 * 删除Cookie
 * @param {string} name - Cookie名称
 */
export const deleteCookie = (name) => {
  setCookie(name, '', -1)
}

/**
 * 检查用户是否已完成问卷
 * @returns {boolean} 是否已完成
 */
export const hasCompletedSurvey = () => {
  return getCookie('survey_completed') === 'true'
}

/**
 * 设置用户已完成问卷
 */
export const setSurveyCompleted = () => {
  setCookie('survey_completed', 'true', 30)
}
