// Reader-facing text. Associations are those of Chinese tradition, not scientific claims.

export const STRENGTH_GUIDE = {
  weak: 'Your Day Master is weak: most of the chart draws on its energy instead of feeding it. Weak does not mean unlucky. It means you do best when support comes first and commitments second.',
  strong: 'Your Day Master is strong: the chart gives it plenty of support. Strong does not mean lucky. It means your energy needs a direction, such as responsibility, creative work or a concrete goal.',
  'balanced-weak': 'Your Day Master is fairly balanced and leans slightly weak. You can adapt to most situations, and a little extra support helps at demanding times.',
  'balanced-strong': 'Your Day Master is fairly balanced and leans slightly strong. You can adapt to most situations, and a clear goal helps you use your energy well.',
  special: 'Almost the whole chart points in one direction. Such a chart may follow a special structure, in which the usual rules can reverse. An automatic result could mislead you here, so no favourable element is given. Please have this chart read by an experienced practitioner.',
};

export const ELEMENT_GUIDE = {
  Wood: {
    colours: 'green and teal',
    directions: 'east and southeast',
    home: 'Add healthy plants, wooden furniture and natural fabrics. Keep the east side of your home or desk clear and well lit.',
    habits: 'Walk among trees, stretch in the morning and start one small thing you can grow over months.',
    work: 'Education, publishing, design, health support, gardening and other work that develops people or ideas.',
  },
  Fire: {
    colours: 'red, orange and purple',
    directions: 'south',
    home: 'Bring in daylight, warm lamps and a few warm accents. Make the south side of your home or desk bright and inviting.',
    habits: 'Get outside in daylight, move enough to feel warm and spend time with lively people.',
    work: 'Media, marketing, teaching on stage, technology, food, lighting and other visible or energetic work.',
  },
  Earth: {
    colours: 'yellow, beige and brown',
    directions: 'the centre, southwest and northeast',
    home: 'Use ceramics, stone and solid, low furniture. Keep the centre of your home open and free of clutter.',
    habits: 'Keep regular meals and bedtimes, cook or garden, and finish one task before starting the next.',
    work: 'Property, construction, agriculture, administration, care and other work built on trust and steadiness.',
  },
  Metal: {
    colours: 'white, grey and metallic tones',
    directions: 'west and northwest',
    home: 'Choose clean lines, a few metal objects and tidy storage. Sort out what you no longer use.',
    habits: 'Plan the week, clear your desk each evening and practise slow breathing.',
    work: 'Law, finance, engineering, quality control, crafts with tools and other work that needs precision.',
  },
  Water: {
    colours: 'black and dark blue',
    directions: 'north',
    home: 'Use dark blue accents, glass and flowing shapes. Keep a quiet corner for reading or rest, ideally to the north.',
    habits: 'Protect your sleep, walk near water, swim or keep a journal.',
    work: 'Research, trade, travel, logistics, communication and other work that involves movement or information.',
  },
};

export const ROLE_GUIDE = {
  companion: {
    name: 'Companion',
    meaning: 'the element of your own Day Master, linked to peers, friends and self-confidence',
    actions: [
      'Work with a partner or team instead of carrying everything alone.',
      'Join a group that meets regularly around something you care about.',
      'Ask a trusted friend for an opinion before a big commitment.',
    ],
    excess: 'Watch for stubbornness and needless competition. Agree on money and roles in writing when you work with friends.',
  },
  output: {
    name: 'Output',
    meaning: 'the element your Day Master produces, linked to expression, skill and creativity',
    actions: [
      'Make something others can see: write, build, cook, teach or perform.',
      'Set aside fixed time each week to practise one skill.',
      'Share your ideas early instead of waiting until they are perfect.',
    ],
    excess: 'Watch for overcommitting and speaking too soon. Leave free evenings and finish projects before adding new ones.',
  },
  wealth: {
    name: 'Wealth',
    meaning: 'the element your Day Master controls, linked to resources, practical results and money habits',
    actions: [
      'Turn ideas into a concrete plan with a date and a budget.',
      'Review your income and spending once a month.',
      'Choose projects with a result you can measure.',
    ],
    excess: 'Watch for chasing too many opportunities at once. Set priorities and avoid stretching yourself for quick results.',
  },
  officer: {
    name: 'Officer',
    meaning: 'the element that controls your Day Master, linked to structure, duty and recognition',
    actions: [
      'Take on a clear responsibility, with a deadline and someone to report to.',
      'Use routines and written goals to give your energy a frame.',
      'Work towards a recognised qualification or role.',
    ],
    excess: 'Watch for pressure and rules imposed by others. Set limits, share the load and plan recovery time.',
  },
  resource: {
    name: 'Resource',
    meaning: 'the element that feeds your Day Master, linked to learning, rest and support from others',
    actions: [
      'Find a mentor or teacher and meet them regularly.',
      'Take a course or read on one subject in depth.',
      'Schedule rest before busy periods, not only after them.',
    ],
    excess: 'Watch for overthinking and relying on others. Act on what you already know before you study more.',
  },
};
