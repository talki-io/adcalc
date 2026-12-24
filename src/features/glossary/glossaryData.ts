export interface GlossaryEntry {
  term: string;
  en: string;
  formulas: string[];
  /** 支持 **加粗** 与 `代码` 标记 */
  description: string;
}

export interface GlossaryCategory {
  id: string;
  title: string;
  description: string;
  entries: GlossaryEntry[];
}

export const GLOSSARY: readonly GlossaryCategory[] = [
  {
    id: 'finance',
    title: '财务与盈利',
    description: '一单能不能赚钱、广告费最多花到多少，由这些指标决定',
    entries: [
      {
        term: '客单价 (AOV)',
        en: 'Average Order Value',
        formulas: ['总销售额 ÷ 总订单数'],
        description:
          '平均每笔订单客户付了多少美元。用“两件打折”这类组合优惠把它做高，每单分摊的广告费和运费就会变少。',
      },
      {
        term: '硬成本 (USD)',
        en: 'COGS + Shipping',
        formulas: ['(采购货本 RMB + 国际运费 RMB) ÷ 汇率'],
        description:
          '每发出一单都要付的实物成本，由采购价和跨境运费组成。两件合并发货时，平均每件的运费会低很多。',
      },
      {
        term: '支付及汇损费',
        en: 'Payment & FX Fee',
        formulas: ['售价 × 费率 (+ 固定手续费)'],
        description:
          'Shopify Payments、Stripe、PayPal 等渠道收取的手续费，加上结汇时的损失。漏斗推演里把两项合在一起，一般按 3.5%–5.0% 估算。',
      },
      {
        term: '广告 BECPA / 保本 CPA',
        en: 'Break-even CPA',
        formulas: ['客单价 - 硬成本 - 支付手续费'],
        description:
          '**不赚不赔时，一单能花的广告费**。出单成本正好等于它，这一单收支相抵；高于它就是在亏钱，要马上止损或优化。',
      },
      {
        term: '每单目标净利',
        en: 'Target Net Profit',
        formulas: ['客单价 × 目标净利润率'],
        description:
          '每卖出一单，希望最后留下多少纯利润。例如客单价 $50、目标净利润率 20%，每单就要留下 $10。',
      },
      {
        term: '目标 CPA',
        en: 'Target CPA',
        formulas: ['保本 CPA - 每单目标净利'],
        description:
          '想拿到目标净利，每单广告费最多花到这里。实际 CPA 低于它，就可以加预算或复制广告组。',
      },
      {
        term: '毛利率 / 净利润率',
        en: 'Net Profit Margin',
        formulas: ['单笔净利润 ÷ 客单价 × 100%'],
        description: '一单扣掉货本、运费、手续费和实际广告费之后，剩下的利润占客单价的比例。',
      },
      {
        term: 'ROAS / 保本 ROAS / 目标 ROAS',
        en: 'Return on Ad Spend',
        formulas: ['客单价 ÷ 广告 CPA'],
        description:
          '每花 $1 广告费带回多少美元销售额。**保本 ROAS** = 客单价 ÷ 保本 CPA；**目标 ROAS** = 客单价 ÷ 目标 CPA。',
      },
    ],
  },
  {
    id: 'traffic',
    title: '广告流量',
    description: '流量买得贵不贵，素材有没有人点',
    entries: [
      {
        term: '千展 (CPM)',
        en: 'Cost Per 1,000 Impressions',
        formulas: ['(已花费 ÷ 展示次数) × 1000'],
        description:
          '广告展示 1,000 次要付的钱，反映这个市场和人群的竞争有多激烈。美国通常比英国、加拿大、澳大利亚、新西兰贵得多。',
      },
      {
        term: '单次点击 (CPC)',
        en: 'Cost Per Link Click',
        formulas: ['已花费 ÷ 链接点击量'],
        description:
          '每带来一次进站点击要花的钱。CPC 越低，同样的预算能带来越多访客，落地页需要做到的转化率也越低。',
      },
      {
        term: '链接点击率 (CTR)',
        en: 'Link Click-Through Rate',
        formulas: ['独立点击量 ÷ 覆盖人数 × 100%', '总点击量 ÷ 展示次数 × 100%'],
        description:
          '反映素材能不能吸引人点击。如果在 Meta 后台看的是「独立用户」数据，分母就是覆盖人数；这时要把后台的「频次」一起填进基础参数，CPM 才能换算准确。',
      },
      {
        term: '频次 (Frequency)',
        en: 'Impressions ÷ Reach',
        formulas: ['展示次数 ÷ 覆盖人数'],
        description:
          '每个看到广告的人平均看了几次。基础参数里的 CPC 和 CTR 如果取自「独立用户」数据，填上频次后，每千次覆盖费用就能换算成千展；如果取自普通的展示数据，频次填 `1.00`。',
      },
      {
        term: '千展 / 每千次覆盖 / CPC 换算',
        en: 'CPM ↔ Reach Cost ↔ CPC',
        formulas: [
          '每千次覆盖 = CPC × CTR × 1000',
          'CPM = 每千次覆盖 ÷ 频次',
          'CPC = CPM × 频次 ÷ (1000 × CTR)',
        ],
        description:
          '漏斗推演和 CPC 敏感度都用这组公式。例如独立 CPC $1.23、独立 CTR 8.43%、频次 1.23，每千次覆盖约 $103.69，折合千展约 $84.30，和 Meta 后台的数字对得上。',
      },
    ],
  },
  {
    id: 'bidding',
    title: '竞价方式与出价档位',
    description: '每种出价方式怎么花钱，新广告组该怎么选',
    entries: [
      {
        term: '最高数量',
        en: 'Highest Volume',
        formulas: ['不设出价上限'],
        description:
          '不限制出价，系统会尽量花完当天预算，争取更多转化。**适合新素材、新轮播的冷启动测试**（例如每天 $13–$15）。这个阶段用控价模式，常见的结果是花不出去，或者千展高得离谱。',
      },
      {
        term: 'Cost Cap（单次成效费用目标）',
        en: 'Cost Per Result Goal',
        formulas: ['0.95x / 1.20x / 1.40x × BECPA'],
        description:
          '让系统把**平均成交成本**控制在设定的目标附近。适合像素已有数据、跑得稳定的广告组；新广告组如果目标设得太低，基本不会有消耗。',
      },
      {
        term: 'Cost Cap 1 档：求稳',
        en: '0.95x BECPA',
        formulas: ['保本 BECPA × 0.95'],
        description:
          '最保守的一档。抢不到低于保本线的订单，系统就不花钱，所以很难大亏；代价是旺季或新广告组容易花不出去。',
      },
      {
        term: 'Cost Cap 2 档 / 3 档',
        en: '1.20x / 1.40x BECPA',
        formulas: ['保本 BECPA × 1.20 / 1.40'],
        description:
          '抬高出价，换取更多展示机会，实际 CPA 往往比出价低 15%–25%。用这两档时要盯住前端的止损线，以免预算花光却没有订单。',
      },
      {
        term: 'Bid Cap（竞价上限）',
        en: '1.15x ~ 2.35x BECPA',
        formulas: ['保本 BECPA × 1.15 / 1.45 / 1.75 / 2.35'],
        description:
          '限制每一次竞价最多出多少钱，比 Cost Cap 更严格。**1 档 (1.15x)** 用来起步，**2 档 (1.45x)** 抢量时提价，**3 档 (1.75x)** 已接近能承受的极限，**4 档 (2.35x)** 只留给转化率极高的爆款。',
      },
    ],
  },
  {
    id: 'funnel',
    title: '转化漏斗与盯盘',
    description: '把“能不能出单赚钱”拆成每一步都能提前观察的数字',
    entries: [
      {
        term: '加购 (ATC) / 结账 (IC)',
        en: 'Add to Cart / Initiate Checkout',
        formulas: ['网站像素上报的次数'],
        description:
          '客户点一次“加入购物车”记 1 次 ATC，进入结账页记 1 次 IC。投放的头 24–48 小时往往还没有订单，先靠这两个数判断素材和落地页有没有希望。',
      },
      {
        term: '加购 → 结账 / 结账 → 出单转化率',
        en: 'Funnel Step Conversion',
        formulas: ['IC ÷ ATC / 订单数 ÷ IC'],
        description:
          '反映站内下单流程顺不顺。默认两步各按 50% 估算；如果加购多、结账少，先检查运费、币种切换和购物车的加载速度。',
      },
      {
        term: '每单所需加购 / 结账次数',
        en: 'ATCs & ICs per Order',
        formulas: ['1 ÷ (加购结账率 × 结账出单率)', '1 ÷ 结账出单率'],
        description:
          '平均要有多少次加购、多少次结账才能成交 1 单。两步转化率都是 50% 时，需要 4 次加购、2 次结账。',
      },
      {
        term: '单次加购成本 (Cost/ATC)',
        en: 'Cost Per Add to Cart',
        formulas: ['已花费 ÷ 加购次数'],
        description:
          '每得到 1 次加购花掉的广告费。**保本加购上限** = 保本 CPA ÷ 每单加购次数；**盈利加购上限** = 目标 CPA ÷ 每单加购次数。高于保本上限时，继续跑多半会亏。',
      },
      {
        term: '单次结账成本 (Cost/IC)',
        en: 'Cost Per Initiate Checkout',
        formulas: ['已花费 ÷ 发起结账次数'],
        description:
          '每得到 1 次发起结账花掉的广告费。**盈利结账上限** = 目标 CPA ÷ 每单结账次数。和加购成本对照着看，能找出客户在哪一步流失。',
      },
      {
        term: '盈利允许点击数',
        en: 'Max Clicks for Target Profit',
        formulas: ['目标 CPA ÷ CPC'],
        description:
          '按当前 CPC，最多用多少次点击换来 1 单，还能拿到目标净利。这个数越大，余地越大。',
      },
      {
        term: '保本 / 盈利所需转化率 (CVR)',
        en: 'Required Conversion Rate',
        formulas: ['CPC ÷ 保本 CPA / CPC ÷ 目标 CPA'],
        description:
          '网站转化率至少要做到这么高。独立站冷流量一般 **3.0% 以内（绿）** 容易做到，**3%–4%（黄）** 需要认真优化，**超过 4.0%（红）** 很难盈利。',
      },
      {
        term: '盈利所需加购率 / 结账率',
        en: 'Required ATC / IC Rate',
        formulas: ['盈利所需转化率 × 每单加购(结账)次数'],
        description: '要达到盈利所需的转化率，每 100 个访客里至少要有几个人加购，或进入结账。',
      },
      {
        term: '颜色预警机制',
        en: 'Traffic Light System',
        formulas: ['绿：健康', '黄：观察', '红：预警'],
        description:
          '全站用同一套颜色。绿色：达到盈利线，可以放大。黄色：在保本线以内或属于常规水平，继续观察。红色：超过保本线，或转化门槛太高，需要马上调整。',
      },
    ],
  },
];
