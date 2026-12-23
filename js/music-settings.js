/* 厨房电台 · 歌单配置
 * 改这里就能换歌，不需要动 extras.js。
 * src 既可以放本地文件（audio/xxx.mp3），也可以放 https 外链。
 * cover 用来做封面色块，找不到图片时会自动退回渐变色。
 */
window.SHIYOU_MUSIC = {
  station: '厨房电台',
  subtitle: '做饭时听的那一档',
  autoplay: false,      // 浏览器一般会拦截自动播放，打开后要点一下页面才响
  volume: 0.55,
  mode: 'list',         // list 列表循环 / single 单曲循环 / shuffle 随机
  tracks: [
    {
      title: '茶烟起',
      artist: '示范音轨 · 古琴小调',
      src: 'audio/demo-tea.mp3',
      cover: 'img/tea-table.jpg'
    },
    {
      title: '灶边慢火',
      artist: '示范音轨 · 木吉他',
      src: 'audio/demo-stove.mp3',
      cover: 'img/red-soup.jpg'
    },
    {
      title: '市集清晨',
      artist: '示范音轨 · 竹笛',
      src: 'audio/demo-market.mp3',
      cover: 'img/market.jpg'
    },
	{
	  title: '一曲相思',
	  artist: '示范音轨 · 一曲相思',
	  src: 'audio/ASongofLonging.mp3',
	  cover: 'img/ASongofLonging.jpg'
	},
	{
	  title: '带你去旅行',
	  artist: '示范音轨 · 带你去旅行',
	  src: 'audio/Take-you-on-a-trip.mp3',
	  cover: 'img/Take-you-on-a-trip.jpg'
	},
	{
	  title: 'Bill-song',
	  artist: '示范音轨 · Bill-song',
	  src: 'audio/Bill-song.mp3',
	  cover: 'img/Bill-Song.png'
	}
  ]
};