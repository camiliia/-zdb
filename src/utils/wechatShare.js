// 微信分享工具类

// 微信JS-SDK配置
const configureWechat = (config) => {
  wx.config({
    debug: false, // 开启调试模式，调用的所有api的返回值会在客户端alert出来，若要查看传入的参数，可以在pc端打开，参数信息会通过log打出，仅在pc端时才会打印
    appId: config.appId, // 必填，公众号的唯一标识
    timestamp: config.timestamp, // 必填，生成签名的时间戳
    nonceStr: config.nonceStr, // 必填，生成签名的随机串
    signature: config.signature, // 必填，签名
    jsApiList: [
      'updateAppMessageShareData', // 分享给朋友
      'updateTimelineShareData', // 分享到朋友圈
      'onMenuShareQQ', // 分享到QQ
      'onMenuShareWeibo', // 分享到微博
    ] // 必填，需要使用的JS接口列表
  })

  wx.error((res) => {
    console.error('微信JS-SDK配置失败:', res)
  })
}

// 设置分享内容
const setShareConfig = (shareInfo) => {
  const { title, desc, link, imgUrl } = shareInfo

  // 分享给朋友
  wx.ready(() => {
    // 分享给朋友
    wx.updateAppMessageShareData({
      title: title, // 分享标题
      desc: desc, // 分享描述
      link: link, // 分享链接
      imgUrl: imgUrl, // 分享图标
      success: () => {
        console.log('分享给朋友配置成功')
      }
    })

    // 分享到朋友圈
    wx.updateTimelineShareData({
      title: title, // 分享标题
      link: link, // 分享链接
      imgUrl: imgUrl, // 分享图标
      success: () => {
        console.log('分享到朋友圈配置成功')
      }
    })

    // 分享到QQ
    wx.onMenuShareQQ({
      title: title, // 分享标题
      desc: desc, // 分享描述
      link: link, // 分享链接
      imgUrl: imgUrl, // 分享图标
      success: () => {
        console.log('分享到QQ配置成功')
      }
    })

    // 分享到微博
    wx.onMenuShareWeibo({
      title: title, // 分享标题
      desc: desc, // 分享描述
      link: link, // 分享链接
      imgUrl: imgUrl, // 分享图标
      success: () => {
        console.log('分享到微博配置成功')
      }
    })
  })
}

// 检查是否在微信环境中
const isWechat = () => {
  return navigator.userAgent.toLowerCase().includes('micromessenger')
}

export {
  configureWechat,
  setShareConfig,
  isWechat
}