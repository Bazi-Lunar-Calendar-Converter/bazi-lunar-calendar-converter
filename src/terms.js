// English names for the ten Heavenly Stems, twelve Earthly Branches and Five Elements.
const stem = (pinyin, element, polarity) => ({ pinyin, element, polarity });
const branch = (pinyin, element, polarity, animal) => ({ pinyin, element, polarity, animal });

export const STEMS = {
  甲: stem('Jia', 'Wood', 'Yang'),
  乙: stem('Yi', 'Wood', 'Yin'),
  丙: stem('Bing', 'Fire', 'Yang'),
  丁: stem('Ding', 'Fire', 'Yin'),
  戊: stem('Wu', 'Earth', 'Yang'),
  己: stem('Ji', 'Earth', 'Yin'),
  庚: stem('Geng', 'Metal', 'Yang'),
  辛: stem('Xin', 'Metal', 'Yin'),
  壬: stem('Ren', 'Water', 'Yang'),
  癸: stem('Gui', 'Water', 'Yin'),
};

export const BRANCHES = {
  子: branch('Zi', 'Water', 'Yang', 'Rat'),
  丑: branch('Chou', 'Earth', 'Yin', 'Ox'),
  寅: branch('Yin', 'Wood', 'Yang', 'Tiger'),
  卯: branch('Mao', 'Wood', 'Yin', 'Rabbit'),
  辰: branch('Chen', 'Earth', 'Yang', 'Dragon'),
  巳: branch('Si', 'Fire', 'Yin', 'Snake'),
  午: branch('Wu', 'Fire', 'Yang', 'Horse'),
  未: branch('Wei', 'Earth', 'Yin', 'Goat'),
  申: branch('Shen', 'Metal', 'Yang', 'Monkey'),
  酉: branch('You', 'Metal', 'Yin', 'Rooster'),
  戌: branch('Xu', 'Earth', 'Yang', 'Dog'),
  亥: branch('Hai', 'Water', 'Yin', 'Pig'),
};

export const ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
