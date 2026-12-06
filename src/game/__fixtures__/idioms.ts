import type { Idiom } from '../types';

// 只供第 1 階段試玩與測試，注音、釋義均非教育部正式資料。
export const fixtureIdioms: Idiom[] = [
  { id: '01', level: 1, entryId: 'fixture-01', text: '畫蛇添足', accepted: ['畫蛇添足'], difficulty: 5, zhuyin: '試用注音', definition: '試用釋義：多做了不必要的事情。', sourceUrl: '', image: '' },
  { id: '02', level: 2, entryId: 'fixture-02', text: '對牛彈琴', accepted: ['對牛彈琴'], difficulty: 5, zhuyin: '試用注音', definition: '試用釋義：對無法理解的人說話。', sourceUrl: '', image: '' },
  { id: '03', level: 3, entryId: 'fixture-03', text: '守株待兔', accepted: ['守株待兔'], difficulty: 5, zhuyin: '試用注音', definition: '試用釋義：守在原地等待僥倖。', sourceUrl: '', image: '' },
];
