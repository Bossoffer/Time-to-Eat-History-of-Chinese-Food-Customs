/* 打赏面板 · 配置
 * 把 img/reward-wechat.png、img/reward-alipay.png 换成自己的收款码即可。
 * webhook 留空时，留言只存在浏览者的 localStorage 里（不上传）。
 */
window.SHIYOU_REWARD = {
  title: '请我喝一杯茶',
  subtitle: '如果这一桌菜合你的口味',
  prompt: '留一句你觉得很好的话给我吧~',
  wechat: { qr: 'img/Alipay.png', label: '微信扫码' },
  alipay: { qr: 'img/Wechatpay.png', label: '支付宝扫码' },
  wallTitle: '留在抽屉里的话',
  notes: [
    '菜要慢慢做，日子要慢慢过。',
    '看完这一期，今晚想吃一笼点心。'
  ],
  webhook: ''   // 例如 'https://your-api.example.com/notes'，会 POST {note, page, at}
};