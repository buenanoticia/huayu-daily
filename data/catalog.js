import { lessons12 } from './book1-2.js';
import { lessons34 } from './book3-4.js';
import { lessons56 } from './book5-6.js';

export const books = [
  {id:1,level:'A1',name:'はじめの一歩',theme:'あいさつ・家族・毎日のこと',eid:682,japaneseEid:705,count:10},
  {id:2,level:'A1',name:'暮らしのことば',theme:'食事・買い物・天気・予定',eid:683,japaneseEid:719,count:10},
  {id:3,level:'A2',name:'会話が広がる',theme:'出会い・仕事・旅・経験',eid:684,count:10},
  {id:4,level:'A2–B1',name:'台湾で暮らす',theme:'交通・住まい・街・文化',eid:685,count:10},
  {id:5,level:'B1',name:'台湾を深く知る',theme:'建築・旅・食・伝統工芸',eid:698,count:10},
  {id:6,level:'B2',name:'考えを伝える',theme:'伝統と変化・教育・社会',eid:718,count:11},
];
export const lessons = [...lessons12,...lessons34,...lessons56];
export const lessonMap = new Map(lessons.map(l=>[l.id,l]));
export const bookUrl = (book, japanese=false) => 'https://www.huayuworld.org/Ebook/ebookDetail?EID=' + ((japanese&&book.japaneseEid)||book.eid);
export const resources = [
  {id:'huayu101',name:'華語101',owner:'台湾華語教育資源センター',skills:['listening','speaking'],level:'初級',url:'https://lmit.edu.tw/lc/huayu101/',description:'交通、買い物、宿泊などの生活会話。日本語表示と男女の音声で、場面ごとの言い方を確認。'},
  {id:'dictionary',name:'國語辭典簡編本',owner:'台湾 教育部',skills:['reading','listening'],level:'全レベル',url:'https://dict.concised.moe.edu.tw/',description:'繁体字の語彙、注音、意味を確認する辞典。気になった語を検索して、音声も聞いてみましょう。'},
  {id:'strokes',name:'國字標準字體筆順學習網',owner:'台湾 教育部',skills:['writing'],level:'全レベル',url:'https://stroke-order.learningweb.moe.edu.tw/',description:'繁体字と注音符号の筆順を確認。ノートに書くときの参照に。'},
  {id:'tocfl-lr',name:'TOCFL 聴解・読解 模擬問題',owner:'国家華語測験推動工作委員会',skills:['listening','reading'],level:'A1〜',url:'https://tocfl.edu.tw/tocfl/index.php/exam/test/page/1',description:'公式の問題と音声で実力を確かめる。A2では「入門基礎級」から。'},
  {id:'tocfl-s',name:'TOCFL 口語 模擬問題と回答例',owner:'国家華語測験推動工作委員会',skills:['speaking'],level:'初級〜',url:'https://tocfl.edu.tw/tocfl/index.php/teach/test/page/37',description:'公式の課題、回答音声、講評。自分の回答を録音し、伝わる内容になっているか比較。'},
  {id:'tocfl-w',name:'TOCFL 作文の課題例',owner:'国家華語測験推動工作委員会',skills:['writing'],level:'A1〜',url:'https://tocfl.edu.tw/tocfl/index.php/test/writing/list/4',description:'写真描写や短い手紙を書く練習へ。独自の短文練習に慣れたら、目的のある作文に挑戦。'},
  {id:'tbcl',name:'華語文分級標準查詢系統',owner:'台湾 国家教育研究院',skills:['reading','writing'],level:'全レベル',url:'https://bcoct.naer.edu.tw/MTSS/',description:'語彙・漢字・文法のレベルを調べる。学習範囲を見直すときの参照に。'},
  {id:'textbook',name:'全球華文網：來！學華語',owner:'台湾 僑務委員会',skills:['reading','listening','writing','speaking'],level:'A1〜B2',url:'https://www.huayuworld.org/Ebook/LearnMandarin',description:'このアプリの主教材。各冊の課本・利用可能な作業本・教師手冊・音声に進めます。'}
];
