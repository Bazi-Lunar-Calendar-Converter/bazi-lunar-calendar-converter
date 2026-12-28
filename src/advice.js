// Advice phrases from https://github.com/ChesterRa/mingpan at c5a9dee80ff30c005ce5780e749494efee312abf,
// src/services/bazi/analyzers/YongShenAnalyzer.ts. Apache License 2.0, see vendor/mingpan-LICENSE.txt.
// Changes: turned into a table and translated into English. The health, exercise, diet, number,
// direction, season, time of day and timing parts are left out, and so is the sleeping position
// for Earth (中央位置, "central position"), which is not a direction. Each entry is [original, translation].

/** By favourable element. */
export const ADVICE = {
  Wood: {
    favorableIndustries: [['教育培訓', 'education and training'], ['出版印刷', 'publishing and printing'], ['醫療保健', 'healthcare'], ['時尚服飾', 'fashion and clothing'], ['農林業', 'agriculture and forestry']],
    idealRoles: [['教師', 'teacher'], ['設計師', 'designer'], ['治療師', 'therapist']],
    workEnvironment: [['綠化環境', 'a green environment']],
    dailyHabits: [['親近自然', 'spending time in nature'], ['持續學習成長', 'continuing to learn and grow']],
    hobbies: [['園藝種植', 'gardening'], ['閱讀學習', 'reading and study'], ['手工藝', 'handicrafts']],
    environment: [['綠色植物環境', 'surroundings with green plants']],
    socialActivities: [['戶外活動', 'outdoor activities'], ['學習成長', 'learning and personal growth']],
    partnerQualities: [['成長導向', 'growth-oriented'], ['支持鼓勵', 'supportive and encouraging']],
    colors: [['綠色', 'green'], ['青色', 'blue-green']],
  },
  Fire: {
    favorableIndustries: [['高科技產業', 'high tech'], ['娛樂傳媒', 'entertainment and media'], ['能源電力', 'energy and electricity'], ['餐飲業', 'food service'], ['市場營銷', 'marketing']],
    idealRoles: [['領導者', 'leader'], ['表演者', 'performer'], ['創新開發者', 'innovator and developer']],
    workEnvironment: [['明亮環境', 'a bright environment']],
    dailyHabits: [['社交活動', 'social activities'], ['創意表達', 'creative expression']],
    hobbies: [['表演藝術', 'performing arts'], ['烹飪', 'cooking'], ['藝術創作', 'making art']],
    environment: [['明亮溫暖環境', 'bright, warm surroundings']],
    socialActivities: [['社交聚會', 'social gatherings'], ['創意活動', 'creative activities']],
    partnerQualities: [['熱情積極', 'warm and positive'], ['充滿活力', 'full of energy']],
    colors: [['紅色', 'red'], ['紫色', 'purple']],
  },
  Earth: {
    favorableIndustries: [['房地產', 'real estate'], ['建築工程', 'construction'], ['農業種植', 'farming'], ['保險業', 'insurance'], ['管理諮詢', 'management consulting']],
    idealRoles: [['行政管理者', 'administrator'], ['顧問', 'consultant'], ['調解者', 'mediator']],
    workEnvironment: [['穩定環境', 'a stable environment']],
    dailyHabits: [['規律作息', 'a regular daily routine'], ['接地氣', 'staying down to earth'], ['保持穩定', 'keeping things stable']],
    hobbies: [['陶藝', 'pottery'], ['收藏', 'collecting'], ['廚藝', 'cooking']],
    environment: [['自然材質環境', 'surroundings with natural materials']],
    socialActivities: [['社區活動', 'community activities'], ['傳統聚會', 'traditional gatherings']],
    partnerQualities: [['可靠穩定', 'reliable and steady'], ['關懷照顧', 'caring']],
    colors: [['黃色', 'yellow'], ['棕色', 'brown']],
  },
  Metal: {
    favorableIndustries: [['金融銀行', 'finance and banking'], ['法律司法', 'law and justice'], ['精密科技', 'precision technology'], ['珠寶首飾', 'jewellery'], ['汽車機械', 'cars and machinery']],
    idealRoles: [['分析師', 'analyst'], ['工程師', 'engineer'], ['執行決策者', 'executive decision-maker']],
    workEnvironment: [['結構化環境', 'a structured environment']],
    dailyHabits: [['整理收納', 'tidying and organising'], ['自律守時', 'self-discipline and punctuality'], ['簡約生活', 'simple living']],
    hobbies: [['音樂', 'music'], ['科技玩物', 'tech gadgets'], ['精品收藏', 'collecting fine objects']],
    environment: [['整潔有序環境', 'clean, orderly surroundings']],
    socialActivities: [['精緻活動', 'refined events'], ['專業交流', 'professional exchange']],
    partnerQualities: [['自律嚴謹', 'self-disciplined and careful'], ['忠誠專一', 'loyal and devoted']],
    colors: [['白色', 'white'], ['金色', 'gold']],
  },
  Water: {
    favorableIndustries: [['貿易物流', 'trade and logistics'], ['運輸航運', 'transport and shipping'], ['通訊傳播', 'communications'], ['旅遊觀光', 'travel and tourism'], ['飲料酒水', 'drinks and beverages']],
    idealRoles: [['談判協商者', 'negotiator'], ['策略規劃師', 'strategic planner'], ['人脈經營者', 'networker']],
    workEnvironment: [['靈活環境', 'a flexible environment']],
    dailyHabits: [['保持彈性', 'staying flexible'], ['冥想靜心', 'meditation'], ['順其自然', 'letting things take their course']],
    hobbies: [['旅行', 'travel'], ['哲學思考', 'philosophical thinking'], ['音樂欣賞', 'listening to music']],
    environment: [['流水元素環境', 'surroundings with flowing water']],
    socialActivities: [['多元體驗', 'varied experiences'], ['知性交流', 'intellectual exchange']],
    partnerQualities: [['理解包容', 'understanding and tolerant'], ['靈活變通', 'flexible and adaptable']],
    colors: [['黑色', 'black'], ['藍色', 'blue']],
  },
};

/** By the element of the Day Master. */
export const COMMUNICATION = {
  Wood: { communicationStyle: [['直接溝通', 'direct communication'], ['成長導向溝通', 'growth-oriented communication']], conflictResolution: [['尋求妥協', 'seeking compromise']] },
  Fire: { communicationStyle: [['熱情表達', 'warm expression'], ['激勵型溝通', 'motivating communication']], conflictResolution: [['表達釋放', 'expressing and releasing feelings']] },
  Earth: { communicationStyle: [['穩重踏實', 'calm and down-to-earth'], ['務實具體', 'practical and concrete']], conflictResolution: [['耐心等待', 'waiting patiently']] },
  Metal: { communicationStyle: [['精確清晰', 'precise and clear'], ['公正客觀', 'fair and objective']], conflictResolution: [['理性分析', 'rational analysis']] },
  Water: { communicationStyle: [['直覺感性', 'intuitive and emotional'], ['適應調整', 'adapting and adjusting']], conflictResolution: [['順勢化解', 'resolving it by going with the flow']] },
};

/** Feng shui by favourable element. */
export const FENG_SHUI = {
  Wood: {
    homeLayout: [['通風採光', 'good ventilation and natural light'], ['室內植物', 'indoor plants']],
    officeSetup: [['生長元素', 'elements of growth']],
    decorElements: [['高大物品', 'tall objects'], ['長方形裝飾', 'rectangular decorations']],
    plants: [['竹子', 'bamboo'], ['榕樹', 'banyan (ficus)']],
  },
  Fire: {
    homeLayout: [['明亮燈光', 'bright lighting']],
    officeSetup: [['明亮照明', 'bright lighting'], ['三角元素', 'triangular elements']],
    decorElements: [['蠟燭', 'candles'], ['三角形裝飾', 'triangular decorations']],
    plants: [['開花植物', 'flowering plants'], ['紅色花卉', 'red flowers']],
  },
  Earth: {
    homeLayout: [['中央穩定', 'a stable centre'], ['穩固佈局', 'a solid layout']],
    officeSetup: [['接地元素', 'grounding elements'], ['方形佈局', 'a square layout']],
    decorElements: [['石頭擺設', 'stone ornaments'], ['方形裝飾', 'square decorations']],
    plants: [['多肉植物', 'succulents'], ['低矮植物', 'low-growing plants']],
  },
  Metal: {
    homeLayout: [['整齊有序', 'tidy and orderly']],
    officeSetup: [['極簡設計', 'minimalist design'], ['圓形元素', 'round elements']],
    decorElements: [['金屬物品', 'metal objects'], ['圓形裝飾', 'round decorations']],
    plants: [['白色花卉', 'white flowers'], ['圓葉植物', 'round-leaved plants']],
  },
  Water: {
    homeLayout: [['流水裝飾', 'flowing-water decorations']],
    officeSetup: [['流水擺設', 'a flowing-water ornament'], ['曲線設計', 'curved design']],
    decorElements: [['水族箱', 'an aquarium'], ['波浪形裝飾', 'wave-shaped decorations']],
    plants: [['蓮花', 'lotus'], ['水生植物', 'aquatic plants']],
  },
};

/** Directions, which not everyone can follow. sleep applies to the most favourable element only. */
export const DIRECTIONS = {
  Wood: { sleep: ['頭向東方', 'sleep with your head towards the east'], other: ['辦公桌面向東方', 'have your desk facing east'] },
  Fire: { sleep: ['頭向南方', 'sleep with your head towards the south'], other: ['南方區域', 'make use of the south area of your home'] },
  Earth: {},
  Metal: { sleep: ['頭向西方', 'sleep with your head towards the west'], other: ['西方區域', 'make use of the west area of your home'] },
  Water: { sleep: ['頭向北方', 'sleep with your head towards the north'], other: ['北方區域', 'make use of the north area of your home'] },
};

/**
 * Easier steps for each favourable element, worded by this project. Not a translation.
 * from: the mingpan phrase a step is based on, or null for a general Five Elements association.
 * alsoBrings: another element the step carries. It is not shown to people for whom that element is unfavourable.
 */
export const EASY_STEPS = {
  Wood: [
    { text: 'keep a small green plant, such as bamboo, on your desk or windowsill', from: '竹子' },
    { text: 'choose wood or bamboo for small things, such as a tray or a picture frame', from: '木質材料、竹製品' },
    { text: 'add a touch of green with cushions, curtains or a blanket', from: '綠色' },
    { text: 'hang a picture of trees or a forest', from: null },
  ],
  Fire: [
    { text: 'put a warm, bright lamp in the room you use most', from: '明亮燈光' },
    { text: 'add a touch of red or purple with a cushion or a picture', from: '紅色、紫色' },
    { text: 'light a candle in the evening, and never leave it unattended', from: '蠟燭' },
    { text: 'keep a flowering plant where you see it often', from: '開花植物', alsoBrings: 'Wood' },
    { text: 'hang a picture of a sunrise', from: null },
  ],
  Earth: [
    { text: 'use a ceramic vase, bowl or mug', from: '陶瓷' },
    { text: 'place a stone ornament on a shelf', from: '石頭擺設' },
    { text: 'add yellow or brown with a rug or cushions', from: '黃色、棕色' },
    { text: 'keep a small succulent', from: '多肉植物', alsoBrings: 'Wood' },
    { text: 'hang a picture of mountains', from: null },
  ],
  Metal: [
    { text: 'choose metal for small things, such as a lamp, a clock or a picture frame', from: '金屬物品' },
    { text: 'use a round tray or bowl', from: '圓形裝飾' },
    { text: 'add white or gold with bedding, curtains or small decorations', from: '白色、金色' },
    { text: 'keep one surface, such as your desk, clear and tidy', from: '整齊有序' },
    { text: 'put white flowers on the table', from: '白色花卉', alsoBrings: 'Wood' },
    { text: 'hang a metal wind chime', from: null },
  ],
  Water: [
    { text: 'place a small tabletop fountain in your living room or office', from: '流水擺設' },
    { text: 'use a glass vase or bowl', from: '玻璃' },
    { text: 'add black or blue with cushions, a rug or a blanket', from: '黑色、藍色' },
    { text: 'choose fabrics or decorations with a wave pattern', from: '波浪形裝飾' },
    { text: 'hang a picture of a lake or the sea', from: null },
  ],
};

const english = (group) => Object.fromEntries(Object.entries(group).map(([key, list]) => [key, list.map(([, text]) => text)]));

/** analysis: the answer of analyse(). dayMasterElement: 'Wood', 'Fire', 'Earth', 'Metal' or 'Water'. */
export function advise({ favourable, unfavourable }, dayMasterElement) {
  return {
    // Same order as favourable, most useful element first.
    byElement: favourable.map((element, i) => {
      const { plants, ...fengShui } = english(FENG_SHUI[element]);
      const { sleep, other } = DIRECTIONS[element];
      return {
        element,
        ...english(ADVICE[element]),
        // Plants belong to Wood, so they are left out where Wood is unfavourable.
        fengShui: unfavourable.includes('Wood') ? fengShui : { ...fengShui, plants },
        directions: [i === 0 && sleep, other].filter(Boolean).map(([, text]) => text),
        easySteps: EASY_STEPS[element].filter(({ alsoBrings }) => !unfavourable.includes(alsoBrings)).map(({ text }) => text),
      };
    }),
    // For career and feng shui.
    elementsToAvoid: unfavourable,
    ...english(COMMUNICATION[dayMasterElement]),
  };
}

export const DISCLAIMER = [
  'The results and suggestions on this page are based on traditional Chinese BaZi. They are for general information and personal interest only, are not scientifically proven, and do not predict or guarantee any outcome.',
  'They are not medical, psychological, legal, financial or career advice. Please do not base important decisions on them alone, and ask a qualified professional where needed. You are responsible for how you use this information.',
];
