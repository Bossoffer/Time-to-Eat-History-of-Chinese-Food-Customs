// 全站检索索引。url 使用相对路径，支持直接打开本地 HTML。
const searchCatalog = [
  {
    "title": "广府早茶，一盅两件",
    "section": "美食节目",
    "info": "从茶盅到蒸笼，坐下来听一桌广府早茶。 市井寻味 中国味道",
    "url": "programs.html#morning-tea"
  },
  {
    "title": "面馆开门，先下一碗热面",
    "section": "美食节目",
    "info": "循着汤锅的热气，看看一碗面怎样端到桌前。 市井寻味 一日三餐",
    "url": "programs.html#noodle-shop"
  },
  {
    "title": "面案边，学捏一道褶",
    "section": "美食节目",
    "info": "手指、擀杖和面粉，慢镜头读懂一双手。 灶台手艺 灶边手艺",
    "url": "programs.html#dough-hands"
  },
  {
    "title": "走进茶山，看一芽一叶",
    "section": "美食节目",
    "info": "从杭州的茶垄出发，跟着一只竹篓下山。 茶点时光 山野风物",
    "url": "programs.html#tea-hills"
  },
  {
    "title": "烤炉边，等一盘金黄蛋挞",
    "section": "美食节目",
    "info": "看挞皮边缘一点点展开，等蛋香飘出炉门。 茶点时光 点心时间",
    "url": "programs.html#tart-oven"
  },
  {
    "title": "厨房里的那一锅红汤",
    "section": "美食节目",
    "info": "一只汤勺，分辨汤面上的不同香气。 灶台手艺 灶边手艺",
    "url": "programs.html#soup-pot"
  },
  {
    "title": "早市开张，跟着菜篮走",
    "section": "美食节目",
    "info": "从摊位上的第一筐菜开始记录。 市井寻味 一日三餐",
    "url": "programs.html#market-morning"
  },
  {
    "title": "茶席上，留出一盏的空隙",
    "section": "美食节目",
    "info": "用壶、杯和茶叶，布置一张日常茶桌。 茶点时光 点心时间",
    "url": "programs.html#tea-pot"
  },
  {
    "title": "买一袋米，先把标签翻过来",
    "section": "食品行业",
    "info": "配料、日期和储存条件，都写在包装背面。 食品安全",
    "url": "industry.html#labels"
  },
  {
    "title": "砧板分开，备菜也有顺序",
    "section": "食品行业",
    "info": "给生食材与直接入口的食物各留一块操作面。 食品安全",
    "url": "industry.html#separate"
  },
  {
    "title": "冰箱里，哪一格留给剩菜",
    "section": "食品行业",
    "info": "给熟食加盖，让生肉的汁液与其他食物隔开。 食品安全",
    "url": "industry.html#cold-cabinet"
  },
  {
    "title": "干货柜里也要留一点空隙",
    "section": "食品行业",
    "info": "开封日写在罐盖上，下次拿取更清楚。 食品安全",
    "url": "industry.html#dry-shelf"
  },
  {
    "title": "一座菜市场，怎样迎接清晨",
    "section": "食品行业",
    "info": "从摆筐、过秤到找零，早市的一天有自己的节奏。 行业关注",
    "url": "industry.html#market-stalls"
  },
  {
    "title": "茶园到茶桌，鲜叶走过哪几站",
    "section": "食品行业",
    "info": "从一篓鲜叶看一杯茶的来路。 行业关注",
    "url": "industry.html#tea-basket"
  },
  {
    "title": "小店菜单，为什么写得这样短",
    "section": "食品行业",
    "info": "把目光移到菜单背后的灶台和备料台。 行业关注",
    "url": "industry.html#small-menu"
  },
  {
    "title": "从一只竹笼看点心房的日常",
    "section": "食品行业",
    "info": "蒸屉之间的一点空隙，让热气有路可走。 行业关注",
    "url": "industry.html#bamboo-care"
  },
  {
    "title": "面案上的手，比钟走得更准",
    "section": "食品行业",
    "info": "从揉、切、擀三个动作，看一份手艺的节奏。 观察手记",
    "url": "industry.html#hands"
  },
  {
    "title": "糕点出炉后的那几分钟",
    "section": "食品行业",
    "info": "看挞心轻颤，听酥皮在架子上慢慢冷却。 观察手记",
    "url": "industry.html#oven"
  },
  {
    "title": "壶嘴与杯沿之间的距离",
    "section": "食品行业",
    "info": "从一张茶桌，看倒茶时那些顺手的小动作。 观察手记",
    "url": "industry.html#tea-vessels"
  },
  {
    "title": "在广州，坐早一回茶楼",
    "section": "美食大搜罗",
    "info": "先温杯，再等第一笼点心。 广州 岭南 茶楼门口 点心档 窗边茶桌",
    "url": "atlas.html#guangzhou"
  },
  {
    "title": "沿茶垄，走入杭州的山色",
    "section": "美食大搜罗",
    "info": "让鲜叶的气味带路。 杭州 江南 山脚茶村 茶田步道 村口茶铺",
    "url": "atlas.html#hangzhou"
  },
  {
    "title": "成都小巷里的红汤与香气",
    "section": "美食大搜罗",
    "info": "从一只小碗尝起川味。 成都 西南 街口菜市 香料摊 巷尾小馆",
    "url": "atlas.html#chengdu"
  },
  {
    "title": "从江边拐进弄堂吃早点",
    "section": "美食大搜罗",
    "info": "江风吹过，街角的铺子刚开门。 上海 江南 江岸散步道 弄堂路口 早点铺",
    "url": "atlas.html#shanghai"
  },
  {
    "title": "澳门街角，趁暖吃一枚蛋挞",
    "section": "美食大搜罗",
    "info": "一口咬开柔软挞心与层层酥壳。 澳门 岭南 石板小街 饼铺烤炉 街边长椅",
    "url": "atlas.html#macau"
  },
  {
    "title": "跟着菜篮逛一趟菌菇摊",
    "section": "美食大搜罗",
    "info": "在摊位前辨颜色、看形状。 昆明 西南 早市入口 菌菇摊位 街区菜馆",
    "url": "atlas.html#kunming"
  },
  {
    "title": "扬州清晨，蒸笼揭盖时",
    "section": "美食大搜罗",
    "info": "找一张桌子，慢慢吃完早点。 扬州 江南 老街巷口 包点铺 茶桌",
    "url": "atlas.html#yangzhou"
  },
  {
    "title": "从顺德菜市挑一桌家常",
    "section": "美食大搜罗",
    "info": "今日菜单，从菜摊前写起。 顺德 岭南 社区市场 时蔬摊 街坊食店",
    "url": "atlas.html#shunde"
  },
  {
    "title": "山城坡坎下的一碗面",
    "section": "美食大搜罗",
    "info": "穿过坡道，坐上街边小凳。 重庆 西南 坡道小街 临街面馆 街角石阶",
    "url": "atlas.html#chongqing"
  },
  {
    "title": "姑苏茶桌上的花样糕点",
    "section": "美食大搜罗",
    "info": "一壶清茶，配上小小一枚糕。 苏州 江南 河边小桥 糕团铺 临水茶桌",
    "url": "atlas.html#suzhou"
  },
  {
    "title": "挞面上的焦糖色",
    "section": "舌尖图集",
    "info": "酥皮一圈圈托住挞心，边沿先染上深金色。",
    "url": "gallery.html#tart"
  },
  {
    "title": "茶垄间的春光",
    "section": "舌尖图集",
    "info": "采茶人走过的地方，绿色留下深浅不同的层次。",
    "url": "gallery.html#field"
  },
  {
    "title": "一笼点心刚揭盖",
    "section": "舌尖图集",
    "info": "竹纹围起一小片暖色，褶子里还留着蒸汽。",
    "url": "gallery.html#basket"
  },
  {
    "title": "指尖的一层面粉",
    "section": "舌尖图集",
    "info": "案板上浅浅的白印，记录了一双手的方向。",
    "url": "gallery.html#flour"
  },
  {
    "title": "红汤的颜色",
    "section": "舌尖图集",
    "info": "辣椒、汤汁和蔬菜在同一只碗里映出不同的红。",
    "url": "gallery.html#scarlet"
  },
  {
    "title": "菌菇的纹路",
    "section": "舌尖图集",
    "info": "把视线从菌盖移到边缘，每一种轮廓都不相同。",
    "url": "gallery.html#forest"
  },
  {
    "title": "茶席上的留白",
    "section": "舌尖图集",
    "info": "把茶壶放在一旁，桌面就有了容纳光影的地方。",
    "url": "gallery.html#porcelain"
  },
  {
    "title": "一勺一种香气",
    "section": "舌尖图集",
    "info": "盛在勺中的香料，有的细得像沙，有的保留着颗粒。",
    "url": "gallery.html#spoon"
  },
  {
    "title": "炉火照到的侧影",
    "section": "舌尖图集",
    "info": "明暗交界处，一次翻动就能改变锅边的光。",
    "url": "gallery.html#stove"
  },
  {
    "title": "糕面上的花纹",
    "section": "舌尖图集",
    "info": "斜着看，一道道浅印在糕面上投下细小的影子。",
    "url": "gallery.html#cake"
  }
];
