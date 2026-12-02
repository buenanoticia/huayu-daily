// Independent bridge exercises aligned with the titles, pages and grammar of
// 來！學華語 volumes 5–6. The textbook's passages, images and audio are not copied.
// Pronunciation uses dictionary tones: 一/不 and third-tone sandhi are not respelled.
// Katakana is an approximate reading aid; the trailing digit is the lexical tone.
const initials = {b:'ㄅ',p:'ㄆ',m:'ㄇ',f:'ㄈ',d:'ㄉ',t:'ㄊ',n:'ㄋ',l:'ㄌ',g:'ㄍ',k:'ㄎ',h:'ㄏ',j:'ㄐ',q:'ㄑ',x:'ㄒ',zh:'ㄓ',ch:'ㄔ',sh:'ㄕ',r:'ㄖ',z:'ㄗ',c:'ㄘ',s:'ㄙ'};
const finals = {a:'ㄚ',o:'ㄛ',e:'ㄜ',ai:'ㄞ',ei:'ㄟ',ao:'ㄠ',ou:'ㄡ',an:'ㄢ',en:'ㄣ',ang:'ㄤ',eng:'ㄥ',ong:'ㄨㄥ',er:'ㄦ',i:'ㄧ',ia:'ㄧㄚ',ie:'ㄧㄝ',iao:'ㄧㄠ',iu:'ㄧㄡ',ian:'ㄧㄢ',in:'ㄧㄣ',iang:'ㄧㄤ',ing:'ㄧㄥ',iong:'ㄩㄥ',u:'ㄨ',ua:'ㄨㄚ',uo:'ㄨㄛ',uai:'ㄨㄞ',ui:'ㄨㄟ',uan:'ㄨㄢ',un:'ㄨㄣ',uang:'ㄨㄤ',ueng:'ㄨㄥ',v:'ㄩ',ve:'ㄩㄝ',van:'ㄩㄢ',vn:'ㄩㄣ','':''};
const glides = {yi:'i',ya:'ia',ye:'ie',yao:'iao',you:'iu',yan:'ian',yin:'in',yang:'iang',ying:'ing',yong:'iong',yu:'v',yue:'ve',yuan:'van',yun:'vn',wu:'u',wa:'ua',wo:'uo',wai:'uai',wei:'ui',wan:'uan',wen:'un',wang:'uang',weng:'ueng'};
const kana = {
 ou:'オウ',a:'ア',ai:'アイ',an:'アン',ang:'アン',ao:'アオ',ba:'バー',bai:'バイ',ban:'バン',bang:'バン',bao:'バオ',bei:'ベイ',ben:'ベン',bi:'ビー',bian:'ビエン',biao:'ビャオ',bie:'ビエ',bing:'ビン',bo:'ボー',bu:'ブー',
 cai:'ツァイ',can:'ツァン',cang:'ツァン',cao:'ツァオ',ce:'ツァー',ceng:'ツェン',cha:'チャー',chai:'チャイ',chan:'チャン',chang:'チャン',chao:'チャオ',che:'チャー',chen:'チェン',cheng:'チョン',chi:'チー',chong:'チョン',chou:'チョウ',chu:'チュー',chuan:'チュアン',chuang:'チュアン',ci:'ツー',cong:'ツォン',cu:'ツー',cuo:'ツオ',
 da:'ダー',dai:'ダイ',dan:'ダン',dang:'ダン',dao:'ダオ',de:'ダ',deng:'ドン',di:'ディー',dian:'ディエン',diao:'ディャオ',ding:'ディン',dong:'ドン',dou:'ドウ',du:'ドゥー',duan:'ドゥアン',dui:'ドゥエイ',duo:'ドゥオ',
 e:'ウー',en:'エン',er:'アル',fa:'ファー',fan:'ファン',fang:'ファン',fei:'フェイ',fen:'フェン',feng:'フォン',fo:'フォー',fou:'フォウ',fu:'フー',
 gai:'ガイ',gan:'ガン',gang:'ガン',gao:'ガオ',ge:'グー',gei:'ゲイ',gen:'ゲン',geng:'ゴン',gong:'ゴン',gou:'ゴウ',gu:'グー',gua:'グア',guan:'グアン',guang:'グアン',gui:'グエイ',guo:'グオ',
 hai:'ハイ',han:'ハン',hang:'ハン',hao:'ハオ',he:'フー',hei:'ヘイ',hen:'ヘン',heng:'ホン',hong:'ホン',hou:'ホウ',hu:'フー',hua:'ホア',huan:'ホアン',huang:'ホアン',hui:'ホエイ',hun:'フン',huo:'ホオ',
 ji:'ジー',jia:'ジア',jian:'ジエン',jiang:'ジアン',jiao:'ジアオ',jie:'ジエ',jin:'ジン',jing:'ジン',jiong:'ジオン',jiu:'ジウ',ju:'ジュイ',juan:'ジュエン',jue:'ジュエ',jun:'ジュン',
 kai:'カイ',kan:'カン',kang:'カン',kao:'カオ',ke:'クー',ken:'ケン',kong:'コン',kou:'コウ',ku:'クー',kuai:'クアイ',kuan:'クアン',kun:'クン',
 la:'ラー',lai:'ライ',lan:'ラン',lang:'ラン',lao:'ラオ',le:'ラ',lei:'レイ',leng:'ロン',li:'リー',lian:'リエン',liang:'リャン',liao:'リャオ',lie:'リエ',lin:'リン',ling:'リン',liu:'リウ',long:'ロン',lou:'ロウ',lu:'ルー',luan:'ルアン',lun:'ルン',luo:'ルオ',lv:'リュイ',lve:'リュエ',
 ma:'マー',mai:'マイ',man:'マン',mang:'マン',mao:'マオ',me:'マ',mei:'メイ',men:'メン',meng:'モン',mi:'ミー',mian:'ミエン',miao:'ミャオ',min:'ミン',ming:'ミン',mo:'モー',mou:'モウ',mu:'ムー',
 na:'ナー',nai:'ナイ',nan:'ナン',nao:'ナオ',ne:'ナ',nei:'ネイ',neng:'ノン',ni:'ニー',nian:'ニエン',niang:'ニャン',niao:'ニャオ',nin:'ニン',ning:'ニン',niu:'ニウ',nong:'ノン',nu:'ヌー',nv:'ニュイ',
 pa:'パー',pai:'パイ',pan:'パン',pang:'パン',pao:'パオ',pei:'ペイ',pen:'ペン',peng:'ポン',pi:'ピー',pian:'ピエン',piao:'ピャオ',pin:'ピン',ping:'ピン',po:'ポー',pu:'プー',
 qi:'チー',qia:'チア',qian:'チエン',qiang:'チアン',qiao:'チアオ',qie:'チエ',qin:'チン',qing:'チン',qiong:'チオン',qiu:'チウ',qu:'チュイ',quan:'チュエン',que:'チュエ',qun:'チュン',
 ran:'ラン',rang:'ラン',rao:'ラオ',re:'ラー',ren:'レン',reng:'ロン',ri:'リー',rong:'ロン',rou:'ロウ',ru:'ルー',ruan:'ルアン',rui:'ルエイ',ruo:'ルオ',
 sai:'サイ',san:'サン',sang:'サン',se:'スー',sen:'セン',sha:'シャー',shan:'シャン',shang:'シャン',shao:'シャオ',she:'シャー',shen:'シェン',sheng:'ション',shi:'シー',shou:'ショウ',shu:'シュー',shua:'シュア',shuai:'シュアイ',shuan:'シュアン',shuang:'シュアン',shui:'シュエイ',shun:'シュン',shuo:'シュオ',si:'スー',song:'ソン',sou:'ソウ',su:'スー',suan:'スアン',sui:'スエイ',sun:'スン',suo:'スオ',
 ta:'ター',tai:'タイ',tan:'タン',tang:'タン',tao:'タオ',te:'ター',teng:'トン',ti:'ティー',tian:'ティエン',tiao:'ティャオ',tie:'ティエ',ting:'ティン',tong:'トン',tou:'トウ',tu:'トゥー',tuan:'トゥアン',tui:'トゥエイ',tuo:'トゥオ',
 wa:'ワー',wai:'ワイ',wan:'ワン',wang:'ワン',wei:'ウェイ',wen:'ウェン',weng:'ウォン',wo:'ウォ',wu:'ウー',
 xi:'シー',xia:'シア',xian:'シエン',xiang:'シアン',xiao:'シアオ',xie:'シエ',xin:'シン',xing:'シン',xiong:'シオン',xiu:'シウ',xu:'シュイ',xuan:'シュエン',xue:'シュエ',xun:'シュン',
 ya:'ヤー',yan:'イエン',yang:'ヤン',yao:'ヤオ',ye:'イエ',yi:'イー',yin:'イン',ying:'イン',yong:'ヨン',you:'ヨウ',yu:'ユイ',yuan:'ユエン',yue:'ユエ',yun:'ユン',
 za:'ザー',zai:'ザイ',zan:'ザン',zang:'ザン',zao:'ザオ',ze:'ズー',zen:'ゼン',zeng:'ゾン',zha:'ジャー',zhai:'ジャイ',zhan:'ジャン',zhang:'ジャン',zhao:'ジャオ',zhe:'ジャー',zhen:'ジェン',zheng:'ジョン',zhi:'ジー',zhong:'ジョン',zhou:'ジョウ',zhu:'ジュー',zhuan:'ジュアン',zhuang:'ジュアン',zhui:'ジュエイ',zhun:'ジュン',zhuo:'ジュオ',zi:'ズー',zong:'ゾン',zou:'ゾウ',zu:'ズー',zuan:'ズアン',zui:'ズエイ',zun:'ズン',zuo:'ズオ'
};
function syllable(s) {
  const m = /^([a-zv]+)([0-4])$/.exec(s);
  if (!m || !kana[m[1]]) throw new Error(`Unknown pronunciation: ${s}`);
  const base=m[1], tone=Number(m[2]);
  let initial='', final=base;
  if (glides[base]) final=glides[base];
  else {
    initial=(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/.exec(base)||[''])[0];
    final=base.slice(initial.length);
    if (['zh','ch','sh','r','z','c','s'].includes(initial) && final==='i') final='';
    if (['j','q','x'].includes(initial) && final.startsWith('u')) final='v'+final.slice(1);
  }
  if (!(final in finals)) throw new Error(`Unknown final: ${s}/${final}`);
  const zhuyin=(tone===0?'˙':'')+(initials[initial]||'')+finals[final]+({1:'',2:'ˊ',3:'ˇ',4:'ˋ',0:''}[tone]);
  let roman=base.replaceAll('v','ü');
  if(tone) {
    let i=roman.indexOf('a');
    if(i<0) i=roman.indexOf('e');
    if(i<0 && roman.includes('ou')) i=roman.indexOf('o');
    if(i<0) { for(let p=roman.length-1;p>=0;p--) if('aeiouü'.includes(roman[p])) {i=p;break;} }
    const marks={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
    if(i<0) throw new Error(`No vowel: ${s}`);
    roman=roman.slice(0,i)+marks[roman[i]][tone-1]+roman.slice(i+1);
  }
  return {zhuyin,pinyin:roman,kana:kana[base]+tone};
}
function say(zh, numbered, ja) {
  const sounds=numbered.trim().split(/\s+/).map(syllable);
  if ((zh.match(/\p{Script=Han}/gu)||[]).length!==sounds.length) throw new Error(`Syllable count mismatch: ${zh}`);
  return {zh,zhuyin:sounds.map(s=>s.zhuyin).join(' '),pinyin:sounds.map(s=>s.pinyin).join(' '),kana:sounds.map(s=>s.kana).join(' '),ja};
}

export const lessons56 = [
  {
    id:'b5-l1',book:5,number:1,title:'住宅的類型',titleJa:'住まいを比べる',page:2,
    goal:'住まいの条件を比較し、譲れない条件と理由を伝える。',
    grammar:{point:'条件が変わっても結果は同じ',explanation:'「どんな条件でも」を前半に置き、後半で共通する希望や判断を述べます。部屋の広さと交通の便利さを分けて考えましょう。'},
    sentences:[say('我想在臺灣租安靜的公寓，無論房間大小，都要有方便的交通。','wo3 xiang3 zai4 tai2 wan1 zu1 an1 jing4 de0 gong1 yu4 wu2 lun4 fang2 jian1 da4 xiao3 dou1 yao4 you3 fang1 bian4 de0 jiao1 tong1','台湾で静かなアパートを借りたいです。部屋の大小にかかわらず、交通が便利なことが必要です。'),say('我的預算不高，所以先比較租金，再看看附近有沒有超市和車站。','wo3 de0 yu4 suan4 bu4 gao1 suo3 yi3 xian1 bi3 jiao4 zu1 jin1 zai4 kan4 kan4 fu4 jin4 you3 mei2 you3 chao1 shi4 he2 che1 zhan4','予算が多くないので、まず家賃を比べ、そのあと近くにスーパーや駅があるか見ます。')],
    vocabulary:[say('公寓','gong1 yu4','アパート'),say('預算','yu4 suan4','予算'),say('租金','zu1 jin1','家賃・賃料')],
    reading:{question:'部屋の広さにかかわらず、必要と考えているのは何ですか。',options:['交通の便利さ','広い庭','新しい家具'],answer:0,explanation:'前半で広さは問わず、後半で交通が便利であることを条件にしています。'},
    writing:{prompt:'借りたい住まいについて、予算と家賃を比べながら希望を2文以上で書いてください。',minChars:35,keywords:['預算','租金'],order:['我想在臺灣租','安靜的公寓','，','無論','房間大小','，','都要有','方便的交通','。']},
    speaking:{prompt:'2つの住まいを比べ、どちらを選ぶかと理由を説明してください。架空の物件で構いません。',seconds:60,checklist:['比較した条件を2つ挙げた','自分の希望を伝えた','選んだ理由を説明した']}
  },
  {
    id:'b5-l2',book:5,number:2,title:'建築和生活的改變',titleJa:'建物と暮らしの変化',page:18,
    goal:'建物の特徴を暮らし方と結び付け、異なる好みを比べる。',
    grammar:{point:'2つの対象を対比する',explanation:'一方の好みを述べたあと、「一方、もう一方は」と対比します。何が違うのかを具体的な設備で説明します。'},
    sentences:[say('我喜歡有庭院的老房子，妹妹則喜歡有電梯的大樓，因為搬東西比較方便。','wo3 xi3 huan1 you3 ting2 yuan4 de0 lao3 fang2 zi0 mei4 mei0 ze2 xi3 huan1 you3 dian4 ti1 de0 da4 lou2 yin1 wei4 ban1 dong1 xi1 bi3 jiao4 fang1 bian4','私は庭のある古い家が好きですが、妹は荷物を運びやすいのでエレベーターのあるビルが好きです。'),say('如果社區有共用的空間，我希望大家能在那裡聊天，也能一起閱讀。','ru2 guo3 she4 qu1 you3 gong4 yong4 de0 kong1 jian1 wo3 xi1 wang4 da4 jia1 neng2 zai4 na4 li3 liao2 tian1 ye3 neng2 yi1 qi3 yue4 du2','地域に共用スペースがあれば、そこでみんなが話したり一緒に読書したりできるといいです。')],
    vocabulary:[say('建築','jian4 zhu2','建築・建物'),say('庭院','ting2 yuan4','庭'),say('電梯','dian4 ti1','エレベーター')],
    reading:{question:'妹がエレベーターのある建物を好む理由は何ですか。',options:['庭が広いから','荷物を運ぶのに便利だから','家賃が必ず安いから'],answer:1,explanation:'理由として、物を運ぶ便利さが挙げられています。家賃については述べていません。'},
    writing:{prompt:'庭のある家とエレベーターのある建物を比べ、自分の生活に合う方を書いてください。',minChars:35,keywords:['庭院','電梯'],order:['我喜歡','有庭院的老房子','，','妹妹則喜歡','有電梯的大樓','，','因為','搬東西','比較方便','。']},
    speaking:{prompt:'今の住まいと理想の住まいを比べ、暮らしがどう変わるか話してください。',seconds:60,checklist:['2つの建物を比較した','設備や空間に触れた','暮らしへの影響を説明した']}
  },
  {
    id:'b5-l3',book:5,number:3,title:'鐵道之旅',titleJa:'鉄道で旅する',page:34,
    goal:'旅の手段について、魅力を2つ以上挙げて説明する。',
    grammar:{point:'利点を重ねて伝える',explanation:'「だけでなく、さらに」と、並列の利点を付け加えます。理由は同じ内容を繰り返さず、異なる視点を選びます。'},
    sentences:[say('我想搭火車去小鎮旅行，不僅能看風景，也能在車上整理照片。','wo3 xiang3 da1 huo3 che1 qu4 xiao3 zhen4 lv3 xing2 bu4 jin3 neng2 kan4 feng1 jing3 ye3 neng2 zai4 che1 shang4 zheng3 li3 zhao4 pian4','列車で小さな町へ旅行したいです。景色を見るだけでなく、車内で写真も整理できます。'),say('比起一直趕路，我更想在喜歡的車站停留，慢慢看看附近的街道。','bi3 qi3 yi1 zhi2 gan3 lu4 wo3 geng4 xiang3 zai4 xi3 huan1 de0 che1 zhan4 ting2 liu2 man4 man4 kan4 kan4 fu4 jin4 de0 jie1 dao4','ずっと移動を急ぐより、気に入った駅で立ち止まり、近くの通りをゆっくり見たいです。')],
    vocabulary:[say('鐵道','tie3 dao4','鉄道'),say('風景','feng1 jing3','景色'),say('停留','ting2 liu2','立ち寄る・滞在する')],
    reading:{question:'車内で、景色を見るほかに何をしたいと言っていますか。',options:['料理を作る','自転車を直す','写真を整理する'],answer:2,explanation:'後半では車内で写真を整理できることを、もう1つの利点として述べています。'},
    writing:{prompt:'鉄道旅行の計画を立て、見たい景色と立ち寄りたい場所について書いてください。',minChars:35,keywords:['風景','停留'],order:['我想搭火車','去小鎮旅行','，','不僅','能看風景','，','也能','在車上','整理照片','。']},
    speaking:{prompt:'列車とほかの移動手段を比べ、今回の旅行でどちらを選ぶか話してください。',seconds:60,checklist:['移動手段を比較した','利点を2つ伝えた','行ってみたい場所を述べた']}
  },
  {
    id:'b5-l4',book:5,number:4,title:'單車自在行',titleJa:'自転車で出かける',page:50,
    goal:'いつもの行動と、気に入った道の特徴を説明する。',
    grammar:{point:'ある時期に繰り返す行動',explanation:'「いつもその時期になると」という前半に、習慣的な行動を続けます。その中で特に好きなものも伝えてみましょう。'},
    sentences:[say('每到週末，我都想騎單車去河邊，其中最喜歡的是樹多又安靜的路段。','mei3 dao4 zhou1 mo4 wo3 dou1 xiang3 qi2 dan1 che1 qu4 he2 bian1 qi2 zhong1 zui4 xi3 huan1 de0 shi4 shu4 duo1 you4 an1 jing4 de0 lu4 duan4','週末になると、いつも自転車で川辺に行きたくなります。特に木が多く静かな区間が好きです。'),say('這次我想選比較短的路線，留點時間休息，也能仔細欣賞沿途的風景。','zhe4 ci4 wo3 xiang3 xuan3 bi3 jiao4 duan3 de0 lu4 xian4 liu2 dian3 shi2 jian1 xiu1 xi2 ye3 neng2 zi3 xi4 xin1 shang3 yan2 tu2 de0 feng1 jing3','今回は短めのルートを選び、休憩の時間も残して、途中の景色をじっくり楽しみたいです。')],
    vocabulary:[say('單車','dan1 che1','自転車'),say('路線','lu4 xian4','ルート'),say('沿途','yan2 tu2','道中・沿道')],
    reading:{question:'特に好きな道の特徴はどれですか。',options:['木が多く静か','車が多くにぎやか','坂が長く急'],answer:0,explanation:'話し手は木が多いことと静かなことを挙げています。'},
    writing:{prompt:'自転車で走りたいルートを決め、途中で見たいものや休憩場所を説明してください。',minChars:35,keywords:['路線','沿途'],order:['每到週末','，','我都想','騎單車','去河邊','，','其中','最喜歡的是','樹多又安靜的路段','。']},
    speaking:{prompt:'短いルートと長いルートを比べ、自分に合ったサイクリングを提案してください。',seconds:60,checklist:['道の特徴を述べた','休憩も含めて計画した','選んだ理由を伝えた']}
  },
  {
    id:'b5-l5',book:5,number:5,title:'與媽祖同行',titleJa:'媽祖の行事を知る',page:68,
    goal:'文化行事について、調べたいことと記録の方法を説明する。',
    grammar:{point:'道具と目的を結び付ける',explanation:'「何を使って、何をするか」を示します。文化行事については、まず現地の説明を確認する場面を練習します。'},
    sentences:[say('我想用照片來記錄媽祖活動，再請朋友介紹沿途的故事和參加的規矩。','wo3 xiang3 yong4 zhao4 pian4 lai2 ji4 lu4 ma1 zu3 huo2 dong4 zai4 qing3 peng2 you3 jie4 shao4 yan2 tu2 de0 gu4 shi4 he2 can1 jia1 de0 gui1 ju3','写真を使って媽祖の行事を記録し、そのあと友人に道中の話や参加時の決まりを紹介してもらいたいです。'),say('參加以前，我會先問清楚哪些地方可以拍照，也想了解大家參加的原因。','can1 jia1 yi3 qian2 wo3 hui4 xian1 wen4 qing1 chu3 na3 xie1 di4 fang1 ke3 yi3 pai1 zhao4 ye3 xiang3 liao3 jie3 da4 jia1 can1 jia1 de0 yuan2 yin1','参加前に、どこで撮影できるかを確認し、皆さんが参加する理由も知りたいです。')],
    vocabulary:[say('媽祖','ma1 zu3','媽祖'),say('記錄','ji4 lu4','記録する'),say('規矩','gui1 ju3','決まり・作法')],
    reading:{question:'友人に紹介してもらいたいことは何ですか。',options:['ホテルの割引だけ','道中の話や参加時の決まり','試験の日程'],answer:1,explanation:'写真で記録したいという希望に続き、物語や行事の決まりを知りたいと述べています。'},
    writing:{prompt:'行事を見学するとしたら、何を記録したいか、どのような決まりを確認したいか書いてください。',minChars:40,keywords:['記錄','規矩'],order:['我想用照片','來記錄','媽祖活動','，','再請朋友','介紹','沿途的故事','和','參加的規矩','。']},
    speaking:{prompt:'初めて文化行事を見学する友人に、事前に確認したいことを3つ伝えてください。',seconds:60,checklist:['行事に関心を示した','確認したいことを述べた','現地の決まりを尊重する表現を使った']}
  },
  {
    id:'b5-l6',book:5,number:6,title:'原住民族的祭典',titleJa:'先住民族の祭典を学ぶ',page:84,
    goal:'祭典を調べる目的と、見学前に確認したいことを表す。',
    grammar:{point:'行動の目的を述べる',explanation:'前半に目的を置き、後半にそのための行動を続けます。異なる祭典を一括りにせず、個別の説明を調べる姿勢を練習します。'},
    sentences:[say('我為了了解祭典的意義而閱讀介紹，也會先詢問哪些活動開放參觀。','wo3 wei4 le0 liao3 jie3 ji4 dian3 de0 yi4 yi4 er2 yue4 du2 jie4 shao4 ye3 hui4 xian1 xun2 wen4 na3 xie1 huo2 dong4 kai1 fang4 can1 guan1','祭典の意味を知るために紹介文を読み、どの行事を見学できるかも先に尋ねます。'),say('我想聽當地人的說明，記下自己還不了解的部分，再比較不同祭典的特色。','wo3 xiang3 ting1 dang1 di4 ren2 de0 shuo1 ming2 ji4 xia4 zi4 ji3 hai2 bu4 liao3 jie3 de0 bu4 fen4 zai4 bi3 jiao4 bu4 tong2 ji4 dian3 de0 te4 se4','現地の人の説明を聞き、まだ分からない点をメモしてから、異なる祭典の特色を比べたいです。')],
    vocabulary:[say('祭典','ji4 dian3','祭典'),say('意義','yi4 yi4','意味・意義'),say('詢問','xun2 wen4','尋ねる')],
    reading:{question:'紹介文を読む目的は何ですか。',options:['旅行代金を計算するため','撮影機材を選ぶため','祭典の意味を理解するため'],answer:2,explanation:'最初に、祭典の意義を理解するという目的が示されています。'},
    writing:{prompt:'祭典について知りたいことを2つ選び、何を尋ねたいかとその理由を書いてください。',minChars:40,keywords:['意義','詢問'],order:['我為了','了解祭典的意義','而','閱讀介紹','，','也會先詢問','哪些活動','開放參觀','。']},
    speaking:{prompt:'見学前に主催者へ尋ねるつもりで、参加できる範囲や作法について丁寧に質問してください。',seconds:60,checklist:['目的を述べた','決め付けず質問した','確認したい点を2つ以上挙げた']}
  },
  {
    id:'b5-l7',book:5,number:7,title:'臺灣味',titleJa:'台湾の味を言葉にする',page:102,
    goal:'食べ物の魅力を複数の特徴で説明する。',
    grammar:{point:'2つの特徴を同時に述べる',explanation:'「どちらも備えている」という形で、味や雰囲気など2つの特徴を並べます。自分の感想として表す練習です。'},
    sentences:[say('這次旅行，我想找既有家常味又有創意的小吃，並記下喜歡它的原因。','zhe4 ci4 lv3 xing2 wo3 xiang3 zhao3 ji4 you3 jia1 chang2 wei4 you4 you3 chuang4 yi4 de0 xiao3 chi1 bing4 ji4 xia4 xi3 huan1 ta1 de0 yuan2 yin1','今回の旅行では、家庭的な味と工夫の両方がある軽食を探し、好きな理由を書き留めたいです。'),say('對我來說，介紹美食不只是說好吃，還要說明材料、口感和難忘的經驗。','dui4 wo3 lai2 shuo1 jie4 shao4 mei3 shi2 bu4 zhi3 shi4 shuo1 hao3 chi1 hai2 yao4 shuo1 ming2 cai2 liao4 kou3 gan3 he2 nan2 wang4 de0 jing1 yan4','私にとって料理の紹介は、おいしいと言うだけでなく、材料や食感、忘れられない体験も説明することです。')],
    vocabulary:[say('小吃','xiao3 chi1','軽食・屋台料理'),say('創意','chuang4 yi4','独創性・工夫'),say('口感','kou3 gan3','食感')],
    reading:{question:'どのような軽食を探したいと言っていますか。',options:['家庭的な味と工夫の両方があるもの','とにかく値段が高いもの','必ず辛いもの'],answer:0,explanation:'家庭的な味と独創性という、2つの特徴を並べています。'},
    writing:{prompt:'好きな軽食を1つ選び、味だけでなく食感や工夫にも触れて紹介してください。',minChars:40,keywords:['小吃','口感'],order:['這次旅行','，','我想找','既有家常味','又有創意的','小吃','，','並記下','喜歡它的原因','。']},
    speaking:{prompt:'友人に料理を薦めるつもりで、特徴を2つと、好きな理由を説明してください。',seconds:60,checklist:['料理を具体的に紹介した','特徴を2つ挙げた','個人の感想として理由を述べた']}
  },
  {
    id:'b5-l8',book:5,number:8,title:'臺灣節慶美食',titleJa:'行事食と思い出',page:118,
    goal:'行事食と文化や個人の思い出とのつながりを説明する。',
    grammar:{point:'あるものを別の観点から捉える',explanation:'「〜を、〜として捉える」と位置付けます。家庭による違いを残しながら、自分の経験や質問したい内容を書きます。'},
    sentences:[say('我把節慶美食當作認識文化的起點，想請朋友說說家裡怎麼準備年菜。','wo3 ba3 jie2 qing4 mei3 shi2 dang4 zuo4 ren4 shi4 wen2 hua4 de0 qi3 dian3 xiang3 qing3 peng2 you3 shuo1 shuo1 jia1 li3 zen3 me0 zhun3 bei4 nian2 cai4','行事食を文化を知る出発点と捉え、友人に家で正月料理をどう準備するか話してもらいたいです。'),say('我想比較兩種節慶食品的材料和做法，也想聽聽它們帶給家人的回憶。','wo3 xiang3 bi3 jiao4 liang3 zhong3 jie2 qing4 shi2 pin3 de0 cai2 liao4 he2 zuo4 fa3 ye3 xiang3 ting1 ting1 ta1 men0 dai4 gei3 jia1 ren2 de0 hui2 yi4','2つの行事食の材料や作り方を比べ、家族にとってどんな思い出があるかも聞いてみたいです。')],
    vocabulary:[say('節慶','jie2 qing4','祝祭・年中行事'),say('年菜','nian2 cai4','正月料理'),say('回憶','hui2 yi4','思い出')],
    reading:{question:'友人に聞きたいのは何ですか。',options:['駅までの道順','家で正月料理をどう準備するか','仕事の給料'],answer:1,explanation:'家庭での正月料理の準備について、友人に話してもらいたいと述べています。'},
    writing:{prompt:'家庭や地域の行事食を紹介し、その行事に結び付く思い出を書いてください。',minChars:40,keywords:['節慶','回憶'],order:['我把','節慶美食','當作','認識文化的起點','，','想請朋友','說說','家裡怎麼準備年菜','。']},
    speaking:{prompt:'2つの行事食を比べ、材料・作り方・個人の思い出から2点以上説明してください。',seconds:75,checklist:['2つの食べ物を比較した','文化や行事とのつながりを述べた','自分の経験と一般説明を区別した']}
  },
  {
    id:'b5-l9',book:5,number:9,title:'陶瓷與藍染',titleJa:'陶芸と藍染めを体験する',page:136,
    goal:'材料が作品に変わる過程と、作る目的を伝える。',
    grammar:{point:'材料を別の形に変える',explanation:'材料を先に示してから、動作と完成した形を述べます。出来上がった作品をどう使いたいかも加えます。'},
    sentences:[say('我想把親手染好的布做成小袋子，送給朋友，並介紹製作時的經驗。','wo3 xiang3 ba3 qin1 shou3 ran3 hao3 de0 bu4 zuo4 cheng2 xiao3 dai4 zi0 song4 gei3 peng2 you3 bing4 jie4 shao4 zhi4 zuo4 shi2 de0 jing1 yan4','自分で染めた布を小さな袋にして友人へ贈り、作ったときの体験も紹介したいです。'),say('比起買現成的作品，我更想參加體驗課，看看材料怎麼慢慢改變。','bi3 qi3 mai3 xian4 cheng2 de0 zuo4 pin3 wo3 geng4 xiang3 can1 jia1 ti3 yan4 ke4 kan4 kan4 cai2 liao4 zen3 me0 man4 man4 gai3 bian4','完成品を買うより、体験教室に参加して、材料が少しずつ変化する様子を見たいです。')],
    vocabulary:[say('陶瓷','tao2 ci2','陶磁器'),say('藍染','lan2 ran3','藍染め'),say('製作','zhi4 zuo4','製作する')],
    reading:{question:'染めた布を何にしたいと言っていますか。',options:['本棚','湯飲み','小さな袋'],answer:2,explanation:'材料は布で、作りたい完成品は小さな袋です。'},
    writing:{prompt:'藍染めの体験で作ってみたい物を挙げ、製作の過程と完成後の使い道を想像して書いてください。',minChars:40,keywords:['藍染','製作'],order:['我想把','親手染好的布','做成','小袋子','，','送給朋友','，','並介紹','製作時的經驗','。']},
    speaking:{prompt:'陶芸か藍染めの体験を選び、作りたい物と選んだ理由を説明してください。',seconds:60,checklist:['材料と完成品を述べた','作る過程を順番に話した','体験したい理由を伝えた']}
  },
  {
    id:'b5-l10',book:5,number:10,title:'木雕與油紙傘',titleJa:'木彫りと油紙傘',page:152,
    goal:'見学の中心となるテーマと、比べたい観点を説明する。',
    grammar:{point:'中心とする内容を示す',explanation:'「〜を中心にする」と範囲を示し、そのあとで具体的な見学目的を加えます。工芸の説明では材料と作り方を分けます。'},
    sentences:[say('這次工藝參觀以木雕和油紙傘為主，我想比較材料，也想聽師傅介紹做法。','zhe4 ci4 gong1 yi4 can1 guan1 yi3 mu4 diao1 he2 you2 zhi3 san3 wei2 zhu3 wo3 xiang3 bi3 jiao4 cai2 liao4 ye3 xiang3 ting1 shi1 fu4 jie4 shao4 zuo4 fa3','今回の工芸見学は木彫りと油紙傘が中心です。材料を比べ、職人から作り方も聞きたいです。'),say('不論作品大小，我都想了解製作者花了多少時間，以及最困難的步驟。','bu4 lun4 zuo4 pin3 da4 xiao3 wo3 dou1 xiang3 liao3 jie3 zhi4 zuo4 zhe3 hua1 le0 duo1 shao3 shi2 jian1 yi3 ji2 zui4 kun4 nan2 de0 bu4 zhou4','作品の大小にかかわらず、作者がどれほど時間をかけ、どの工程が最も難しかったか知りたいです。')],
    vocabulary:[say('木雕','mu4 diao1','木彫り'),say('油紙傘','you2 zhi3 san3','油紙傘'),say('工藝','gong1 yi4','工芸')],
    reading:{question:'今回の見学で中心となるのは何ですか。',options:['木彫りと油紙傘','駅と空港','野球と映画'],answer:0,explanation:'見学の対象を示したうえで、材料と作り方を比較したいと述べています。'},
    writing:{prompt:'木彫りと油紙傘の見学計画を書き、職人に質問したいことを2つ加えてください。',minChars:40,keywords:['木雕','油紙傘'],order:['這次工藝參觀','以','木雕和油紙傘','為主','，','我想比較材料','，','也想聽師傅','介紹做法','。']},
    speaking:{prompt:'工芸品を紹介するつもりで、見た目・材料・作る人への質問を話してください。',seconds:75,checklist:['対象を紹介した','比較する観点を述べた','知りたい工程を質問した']}
  },
  {
    id:'b6-l1',book:6,number:1,title:'老屋的故事',titleJa:'古い家の新しい役割',page:2,
    goal:'建物の再利用について、決め付けを避けて自分の案を示す。',
    grammar:{point:'必ずそうとは限らない',explanation:'一般的な見方に対して「必ずしもそうではない」と幅を持たせます。否定で終わらず、別の使い方を提案します。'},
    sentences:[say('我覺得老屋不見得只能用來拍照，也可以成為讓鄰居讀書聊天的地方。','wo3 jue2 de0 lao3 wu1 bu4 jian4 de0 zhi3 neng2 yong4 lai2 pai1 zhao4 ye3 ke3 yi3 cheng2 wei2 rang4 lin2 ju1 du2 shu1 liao2 tian1 de0 di4 fang1','古い家は必ずしも写真を撮るためだけの場所ではなく、近所の人が読書やおしゃべりをする場所にもなれると思います。'),say('如果能保留原來的窗戶和院子，我想把空房間整理成小型的閱讀空間。','ru2 guo3 neng2 bao3 liu2 yuan2 lai2 de0 chuang1 hu4 he2 yuan4 zi0 wo3 xiang3 ba3 kong1 fang2 jian1 zheng3 li3 cheng2 xiao3 xing2 de0 yue4 du2 kong1 jian1','元の窓や庭を残せるなら、空き部屋を小さな読書スペースに整えたいです。')],
    vocabulary:[say('老屋','lao3 wu1','古い家'),say('保留','bao3 liu2','残す・保存する'),say('鄰居','lin2 ju1','近所の人')],
    reading:{question:'話し手は古い家をどう使えると考えていますか。',options:['写真撮影だけに使う','近所の人が読書や会話をする場所にする','必ず取り壊す'],answer:1,explanation:'写真撮影だけに限定せず、地域の交流に使う可能性を提案しています。'},
    writing:{prompt:'古い家を再利用する案を考え、何を残し、何を新しくしたいか書いてください。',minChars:50,keywords:['老屋','保留'],order:['我覺得','老屋','不見得','只能用來拍照','，','也可以成為','讓鄰居','讀書聊天的地方','。']},
    speaking:{prompt:'古い建物を再利用する企画を1分ほどで紹介してください。残したいものと新しい役割を述べましょう。',seconds:75,checklist:['具体的な案を提示した','残す理由を説明した','地域の利用者を想像した']}
  },
  {
    id:'b6-l2',book:6,number:2,title:'智慧新生活',titleJa:'使いやすいスマート生活',page:18,
    goal:'便利さと使いやすさについて、自分の考えを言い換える。',
    grammar:{point:'別の言葉で説明し直す',explanation:'自分の主張に「言い換えれば」と補足します。同じ内容を、聞き手が具体的に想像できる表現に置き換えます。'},
    sentences:[say('我希望手機操作更簡單，換句話說，功能再多，也要讓第一次使用的人看得懂。','wo3 xi1 wang4 shou3 ji1 cao1 zuo4 geng4 jian3 dan1 huan4 ju4 hua4 shuo1 gong1 neng2 zai4 duo1 ye3 yao4 rang4 di4 yi1 ci4 shi3 yong4 de0 ren2 kan4 de0 dong3','スマートフォンの操作がもっと簡単になってほしいです。言い換えれば、機能が多くても初めて使う人に分かる必要があります。'),say('我想先試用新的設備，確認它能解決我的問題，再決定要不要購買。','wo3 xiang3 xian1 shi4 yong4 xin1 de0 she4 bei4 que4 ren4 ta1 neng2 jie3 jue2 wo3 de0 wen4 ti2 zai4 jue2 ding4 yao4 bu4 yao4 gou4 mai3','新しい機器をまず試し、自分の問題を解決できるか確認してから、購入するか決めたいです。')],
    vocabulary:[say('操作','cao1 zuo4','操作'),say('功能','gong1 neng2','機能'),say('設備','she4 bei4','設備・機器')],
    reading:{question:'機能の多さに加えて求めているのは何ですか。',options:['必ず高価であること','複雑な設定が必要なこと','初めて使う人にも分かること'],answer:2,explanation:'言い換えの部分で、初めて使う人の理解を重視する考えが示されています。'},
    writing:{prompt:'使ったことのある機器を例に、便利な機能と操作で改善してほしい点を書いてください。',minChars:50,keywords:['功能','操作'],order:['我希望','手機操作','更簡單','，','換句話說','，','功能再多','，','也要讓','第一次使用的人','看得懂','。']},
    speaking:{prompt:'新しい機器を薦める友人に、自分が重視する条件を説明し、言い換えを1回使ってください。',seconds:75,checklist:['自分の条件を提示した','分かりやすく言い換えた','具体的な利用場面を挙げた']}
  },
  {
    id:'b6-l3',book:6,number:3,title:'看見福爾摩沙',titleJa:'台湾の風景を見に行く',page:36,
    goal:'旅行の優先順位と、今回は見送る予定を説明する。',
    grammar:{point:'別の話題に切り替えて補足する',explanation:'先に主な予定を述べ、「〜については」と別の対象に移ります。行く場所と後で考える場所を整理します。'},
    sentences:[say('這次旅行我想先去看山和海，至於市區的景點，等下次有空再慢慢安排。','zhe4 ci4 lv3 xing2 wo3 xiang3 xian1 qu4 kan4 shan1 he2 hai3 zhi4 yu2 shi4 qu1 de0 jing3 dian3 deng3 xia4 ci4 you3 kong4 zai4 man4 man4 an1 pai2','今回の旅行ではまず山と海を見たいです。市街地の観光地については、次に時間があるときゆっくり計画します。'),say('我想把自然風景和城市生活分開體驗，這樣比較能記住每個地方的特色。','wo3 xiang3 ba3 zi4 ran2 feng1 jing3 he2 cheng2 shi4 sheng1 huo2 fen1 kai1 ti3 yan4 zhe4 yang4 bi3 jiao4 neng2 ji4 zhu4 mei3 ge4 di4 fang1 de0 te4 se4','自然の景色と街の暮らしを分けて体験したいです。その方が各地の特色を覚えやすいと思います。')],
    vocabulary:[say('景點','jing3 dian3','観光スポット'),say('市區','shi4 qu1','市街地'),say('特色','te4 se4','特色')],
    reading:{question:'市街地の観光はいつ計画したいと言っていますか。',options:['次に時間があるとき','今日の深夜に必ず','旅行前にすべて終えた'],answer:0,explanation:'今回は山と海を優先し、市街地については次回の余裕があるときに考える予定です。'},
    writing:{prompt:'行ってみたい観光地を2種類に分け、今回は何を優先するか理由とともに書いてください。',minChars:50,keywords:['景點','特色'],order:['這次旅行','我想先去','看山和海','，','至於','市區的景點','，','等下次有空','再慢慢安排','。']},
    speaking:{prompt:'友人に旅の計画を説明してください。今回は行く場所と、次回に回す場所を区別しましょう。',seconds:75,checklist:['優先順位を伝えた','話題の切り替えを使った','選択の理由を説明した']}
  },
  {
    id:'b6-l4',book:6,number:4,title:'悠遊離島',titleJa:'離島の旅を計画する',page:54,
    goal:'行きたい場所の理由と、計画で確認したい点を伝える。',
    grammar:{point:'理由を取り立てて説明する',explanation:'「〜なのは、〜だからです」と、理由に焦点を当てます。希望と、実際に確認する必要があることを分けて話します。'},
    sentences:[say('我之所以想去離島，是因為喜歡海邊的風景，不過出發前要先確認交通。','wo3 zhi1 suo3 yi3 xiang3 qu4 li2 dao3 shi4 yin1 wei4 xi3 huan1 hai3 bian1 de0 feng1 jing3 bu4 guo4 chu1 fa1 qian2 yao4 xian1 que4 ren4 jiao1 tong1','離島へ行きたいのは海辺の景色が好きだからですが、出発前に交通を確認する必要があります。'),say('如果原來的行程需要改變，我會保留彈性，把想去的地方留到下次。','ru2 guo3 yuan2 lai2 de0 xing2 cheng2 xu1 yao4 gai3 bian4 wo3 hui4 bao3 liu2 tan2 xing4 ba3 xiang3 qu4 de0 di4 fang1 liu2 dao4 xia4 ci4','元の旅程を変更する必要があれば柔軟に考え、行きたい場所を次回に取っておきます。')],
    vocabulary:[say('離島','li2 dao3','離島'),say('行程','xing2 cheng2','旅程'),say('彈性','tan2 xing4','柔軟性')],
    reading:{question:'離島へ行きたい理由は何ですか。',options:['必ず安く行けるから','海辺の景色が好きだから','交通確認が不要だから'],answer:1,explanation:'海辺の風景が好きという個人の理由です。交通の状況は出発前に確認します。'},
    writing:{prompt:'離島旅行の希望と旅程を書き、予定を変える場合の代案も加えてください。',minChars:50,keywords:['離島','行程'],order:['我之所以','想去離島','，','是因為','喜歡海邊的風景','，','不過','出發前','要先確認交通','。']},
    speaking:{prompt:'同行者に、島へ行きたい理由と、予定変更時の代案を伝えてください。',seconds:75,checklist:['理由を強調して説明した','確認する項目を挙げた','代案を用意した']}
  },
  {
    id:'b6-l5',book:6,number:5,title:'臺灣戲曲─歌仔戲',titleJa:'歌仔戲を楽しむ入口',page:72,
    goal:'理解できない部分があっても、鑑賞の方法を提案する。',
    grammar:{point:'条件を認めても意思は変わらない',explanation:'「たとえ〜でも」と不利な条件を認め、続けたいことやできることを述べます。鑑賞前の予想として練習します。'},
    sentences:[say('就算聽不懂每句臺詞，我也想先看演員的動作，再讀字幕了解故事。','jiu4 suan4 ting1 bu4 dong3 mei3 ju4 tai2 ci2 wo3 ye3 xiang3 xian1 kan4 yan3 yuan2 de0 dong4 zuo4 zai4 du2 zi4 mu4 liao3 jie3 gu4 shi4','たとえすべての台詞が聞き取れなくても、まず俳優の動きを見てから字幕を読み、物語を理解したいです。'),say('我對歌仔戲還不熟悉，所以想先看簡短的介紹，再分享自己喜歡的片段。','wo3 dui4 ge1 zi3 xi4 hai2 bu4 shu2 xi1 suo3 yi3 xiang3 xian1 kan4 jian3 duan3 de0 jie4 shao4 zai4 fen1 xiang3 zi4 ji3 xi3 huan1 de0 pian4 duan4','歌仔戲にはまだ詳しくないので、まず短い紹介を見てから、気に入った場面を共有したいです。')],
    vocabulary:[say('歌仔戲','ge1 zi3 xi4','台湾の伝統演劇・歌仔戲'),say('臺詞','tai2 ci2','台詞'),say('字幕','zi4 mu4','字幕')],
    reading:{question:'台詞がすべて分からない場合、どうしたいと言っていますか。',options:['鑑賞を必ず諦める','音を完全に消す','動作を見てから字幕を読む'],answer:2,explanation:'演員の動作を観察することと、字幕を読むことを順に挙げています。'},
    writing:{prompt:'歌仔戲を初めて見るとしたら、台詞や字幕をどう使って楽しむか書いてください。',minChars:50,keywords:['臺詞','字幕'],order:['就算','聽不懂每句臺詞','，','我也想','先看演員的動作','，','再讀字幕','了解故事','。']},
    speaking:{prompt:'言語が十分に分からない演劇を楽しむ方法を、友人に2つ提案してください。',seconds:75,checklist:['難しい点を認めた','楽しむ方法を2つ伝えた','鑑賞してみたい理由を述べた']}
  },
  {
    id:'b6-l6',book:6,number:6,title:'臺灣布袋戲的魅力',titleJa:'布袋戲の魅力を比べる',page:88,
    goal:'気に入った表現と、より重視する要素を対比して伝える。',
    grammar:{point:'前の内容を認めつつ転じる',explanation:'前半の評価を認めてから、「しかし」と別の視点へ進みます。好きな点と、さらに知りたい点を分けます。'},
    sentences:[say('我喜歡布袋戲的燈光效果，然而比起熱鬧的場面，我更想了解角色的心情。','wo3 xi3 huan1 bu4 dai4 xi4 de0 deng1 guang1 xiao4 guo3 ran2 er2 bi3 qi3 re4 nao4 de0 chang3 mian4 wo3 geng4 xiang3 liao3 jie3 jue2 se4 de0 xin1 qing2','布袋戲の照明効果は好きですが、にぎやかな場面よりも、登場人物の気持ちをもっと知りたいです。'),say('如果有機會看師傅操作戲偶，我想觀察手的動作，再試著說明表演的細節。','ru2 guo3 you3 ji1 hui4 kan4 shi1 fu4 cao1 zuo4 xi4 ou3 wo3 xiang3 guan1 cha2 shou3 de0 dong4 zuo4 zai4 shi4 zhe0 shuo1 ming2 biao3 yan3 de0 xi4 jie2','職人が人形を操る様子を見る機会があれば、手の動きを観察してから、演技の細部を説明してみたいです。')],
    vocabulary:[say('布袋戲','bu4 dai4 xi4','台湾の伝統的な人形劇・布袋戲'),say('角色','jue2 se4','登場人物・役柄'),say('戲偶','xi4 ou3','劇で用いる人形')],
    reading:{question:'話し手が、派手な場面以上に知りたいのは何ですか。',options:['登場人物の気持ち','会場の駐車料金','人形の販売価格だけ'],answer:0,explanation:'照明効果を評価しつつ、さらに関心があるものとして役柄の心情を挙げています。'},
    writing:{prompt:'布袋戲を見た、または見ると想像して、登場人物と人形の動きについて感想を書いてください。',minChars:50,keywords:['角色','戲偶'],order:['我喜歡','布袋戲的燈光效果','，','然而','比起熱鬧的場面','，','我更想了解','角色的心情','。']},
    speaking:{prompt:'映像の効果と物語のどちらに関心があるか、両方のよい点を認めながら話してください。',seconds:75,checklist:['2つの観点を示した','対比の表現を使った','個人の好みを理由付きで述べた']}
  },
  {
    id:'b6-l7',book:6,number:7,title:'養生飲食',titleJa:'食文化と自分の選び方',page:106,
    goal:'食文化を学びながら、自分の立場から食事の選び方を説明する。',
    grammar:{point:'どの立場から考えるかを示す',explanation:'「〜の立場から考えると」と視点を明示します。ここでは食文化と好みを扱い、食品の効能や治療効果は判断しません。'},
    sentences:[say('從旅行者的角度來看，我想先了解菜單上的食材，再選適合自己口味的餐點。','cong2 lv3 xing2 zhe3 de0 jiao3 du4 lai2 kan4 wo3 xiang3 xian1 liao3 jie3 cai4 dan1 shang4 de0 shi2 cai2 zai4 xuan3 shi4 he2 zi4 ji3 kou3 wei4 de0 can1 dian3','旅行者の立場からは、まずメニューの食材を知り、自分の好みに合う料理を選びたいです。'),say('我想請朋友介紹家裡常做的湯，聽聽食材和做法，也了解它對家人的意義。','wo3 xiang3 qing3 peng2 you3 jie4 shao4 jia1 li3 chang2 zuo4 de0 tang1 ting1 ting1 shi2 cai2 he2 zuo4 fa3 ye3 liao3 jie3 ta1 dui4 jia1 ren2 de0 yi4 yi4','友人に家でよく作るスープを紹介してもらい、材料や作り方を聞き、家族にとっての意味も知りたいです。')],
    vocabulary:[say('飲食','yin3 shi2','飲食・食生活'),say('食材','shi2 cai2','食材'),say('口味','kou3 wei4','味の好み')],
    reading:{question:'料理を選ぶ前に何を知りたいと言っていますか。',options:['料理人の旅行歴','メニューに使われている食材','店の建設費'],answer:1,explanation:'先に食材を理解してから、自分の味の好みに合う料理を選ぶと述べています。'},
    writing:{prompt:'旅行先で料理を選ぶとき、食材や自分の好みをどう確認するか書いてください。',minChars:50,keywords:['食材','口味'],order:['從旅行者的角度來看','，','我想先了解','菜單上的食材','，','再選','適合自己口味的餐點','。']},
    speaking:{prompt:'家で親しまれている料理を1つ紹介し、食材・作り方・家族との思い出を話してください。',seconds:75,checklist:['食材を説明した','個人や家庭の経験として話した','効能を断定せず文化や好みを述べた']}
  },
  {
    id:'b6-l8',book:6,number:8,title:'臺灣的飲料世界',titleJa:'飲み物と過ごし方',page:122,
    goal:'飲み物を楽しむ場所の、広がった役割を説明する。',
    grammar:{point:'役割が広がったことを述べる',explanation:'「もはや〜だけでなく、さらに〜でもある」と、自分にとっての意味の広がりを示します。具体的な過ごし方を添えます。'},
    sentences:[say('對我來說，茶館不再只是喝茶的地方，更是能安靜讀書和跟朋友聊天的空間。','dui4 wo3 lai2 shuo1 cha2 guan3 bu4 zai4 zhi3 shi4 he1 cha2 de0 di4 fang1 geng4 shi4 neng2 an1 jing4 du2 shu1 he2 gen1 peng2 you3 liao2 tian1 de0 kong1 jian1','私にとって茶館は、もはやお茶を飲むだけの場所でなく、静かに読書したり友人と話したりできる空間です。'),say('我點飲料時會先問甜度和冰塊的選擇，再按照當天的心情決定喝什麼。','wo3 dian3 yin3 liao4 shi2 hui4 xian1 wen4 tian2 du4 he2 bing1 kuai4 de0 xuan3 ze2 zai4 an4 zhao4 dang1 tian1 de0 xin1 qing2 jue2 ding4 he1 shen2 me0','飲み物を注文するときは、まず甘さや氷の選択肢を聞いてから、その日の気分で飲むものを決めます。')],
    vocabulary:[say('茶館','cha2 guan3','茶館'),say('甜度','tian2 du4','甘さの程度'),say('飲料','yin3 liao4','飲み物')],
    reading:{question:'話し手にとって茶館はどんな場所ですか。',options:['飲み物を買ってすぐ帰るだけの場所','運動の大会を開く場所','読書や友人との会話もできる場所'],answer:2,explanation:'飲茶に加えて、読書や会話をする空間としての意味を述べています。'},
    writing:{prompt:'お気に入りの茶館やカフェを想像し、飲み物とそこでの過ごし方を紹介してください。',minChars:50,keywords:['茶館','飲料'],order:['對我來說','，','茶館','不再只是','喝茶的地方','，','更是','能安靜讀書','和跟朋友聊天的空間','。']},
    speaking:{prompt:'友人と過ごす店を提案し、飲み物以外に気に入っている点も説明してください。',seconds:75,checklist:['店や空間を紹介した','役割の広がりを述べた','自分の好みを具体的に説明した']}
  },
  {
    id:'b6-l9',book:6,number:9,title:'臺灣教育制度及觀念之改變',titleJa:'学び方と価値観',page:138,
    goal:'学びをどう捉えるかを、自分の経験に結び付けて説明する。',
    grammar:{point:'あるものをどう位置付けるか',explanation:'「〜を、〜と見なす」と自分の捉え方を述べます。制度全体を断定せず、自分の学習経験や希望を根拠にします。'},
    sentences:[say('我把學習視為長期的探索，不只看考試分數，也重視實際運用和自己的興趣。','wo3 ba3 xue2 xi2 shi4 wei2 chang2 qi2 de0 tan4 suo3 bu4 zhi3 kan4 kao3 shi4 fen1 shu4 ye3 zhong4 shi4 shi2 ji4 yun4 yong4 he2 zi4 ji3 de0 xing4 qu4','学びを長期的な探究と捉え、試験の点数だけでなく実際に使うことや自分の興味も重視しています。'),say('回想以前的學習經驗，我希望課堂有更多討論，讓學生練習說明自己的想法。','hui2 xiang3 yi3 qian2 de0 xue2 xi2 jing1 yan4 wo3 xi1 wang4 ke4 tang2 you3 geng4 duo1 tao3 lun4 rang4 xue2 sheng1 lian4 xi2 shuo1 ming2 zi4 ji3 de0 xiang3 fa3','以前の学習経験を振り返ると、授業に議論がもっとあり、学生が自分の考えを説明する練習ができるとよいと思います。')],
    vocabulary:[say('學習','xue2 xi2','学習・学ぶこと'),say('探索','tan4 suo3','探究する'),say('興趣','xing4 qu4','興味')],
    reading:{question:'話し手が点数以外に重視しているのは何ですか。',options:['実際の運用と自分の興味','制服の色だけ','試験の回数だけ'],answer:0,explanation:'学習を長期的な探究と捉え、実際に使う力や興味も大切にしています。'},
    writing:{prompt:'自分にとって学習とは何かを説明し、興味を続けるための具体的な工夫を書いてください。',minChars:60,keywords:['學習','興趣'],order:['我把學習','視為','長期的探索','，','不只看','考試分數','，','也重視','實際運用','和自己的興趣','。']},
    speaking:{prompt:'以前の学び方と今の学び方を比べ、続けたい点と変えたい点を話してください。',seconds:90,checklist:['自分の経験を根拠にした','2つの学び方を比較した','具体的な改善案を示した']}
  },
  {
    id:'b6-l10',book:6,number:10,title:'臺灣之光',titleJa:'活躍を支えるもの',page:154,
    goal:'成果について、単純化しすぎず複数の要因を考える。',
    grammar:{point:'思い込みに対して否定を強める',explanation:'「決して〜だけではない」と、予想や思い込みを修正します。そのあとに、自分が考える別の要因を挙げます。'},
    sentences:[say('我認為成功並不只靠天分，持續練習和團隊合作，也值得我們認真了解。','wo3 ren4 wei2 cheng2 gong1 bing4 bu4 zhi3 kao4 tian1 fen4 chi2 xu4 lian4 xi2 he2 tuan2 dui4 he2 zuo4 ye3 zhi2 de2 wo3 men0 ren4 zhen1 liao3 jie3','成功は才能だけによるものではなく、継続的な練習やチームでの協力も、しっかり知る価値があると思います。'),say('介紹欣賞的人物時，我想先確認他的經歷，再說明哪些努力讓我受到鼓勵。','jie4 shao4 xin1 shang3 de0 ren2 wu4 shi2 wo3 xiang3 xian1 que4 ren4 ta1 de0 jing1 li4 zai4 shuo1 ming2 na3 xie1 nu3 li4 rang4 wo3 shou4 dao4 gu3 li4','尊敬する人物を紹介するときは、まず経歴を確認し、そのあとどの努力に励まされたか説明したいです。')],
    vocabulary:[say('天分','tian1 fen4','才能'),say('團隊','tuan2 dui4','チーム'),say('努力','nu3 li4','努力')],
    reading:{question:'才能以外に挙げられている要因は何ですか。',options:['運だけ','継続的な練習とチームの協力','生まれた月'],answer:1,explanation:'才能だけで成功を説明せず、練習と協力にも注目しています。'},
    writing:{prompt:'尊敬する人物やチームを1つ選び、確認できる事実と自分が感じた魅力を分けて書いてください。',minChars:60,keywords:['團隊','努力'],order:['我認為','成功','並不只靠天分','，','持續練習','和團隊合作','，','也值得我們','認真了解','。']},
    speaking:{prompt:'尊敬する人やチームについて、成果だけでなく努力や協力にも触れて紹介してください。',seconds:90,checklist:['事実と感想を区別した','成果を支える要因を2つ挙げた','自分が学びたい点を述べた']}
  },
  {
    id:'b6-l11',book:6,number:11,title:'臺灣參與國際社會的理念與實踐',titleJa:'交流と協力を考える',page:174,
    goal:'交流で大切にしたいことを示し、身近な協力の方法を提案する。',
    grammar:{point:'価値や要点のあるところを示す',explanation:'「価値は〜にある」と主張の核心を述べます。国や集団を一括りにせず、自分が参加する架空の交流活動として考えます。'},
    sentences:[say('我認為交流的價值在於互相了解，先聽對方的需要，再討論可以合作的方式。','wo3 ren4 wei2 jiao1 liu2 de0 jia4 zhi2 zai4 yu2 hu4 xiang1 liao3 jie3 xian1 ting1 dui4 fang1 de0 xu1 yao4 zai4 tao3 lun4 ke3 yi3 he2 zuo4 de0 fang1 shi4','交流の価値は相互理解にあると思います。まず相手の必要としていることを聞き、そのあと協力の方法を話し合います。'),say('如果參加國際交流活動，我想分享語言學習的經驗，也願意聽取不同的意見。','ru2 guo3 can1 jia1 guo2 ji4 jiao1 liu2 huo2 dong4 wo3 xiang3 fen1 xiang3 yu3 yan2 xue2 xi2 de0 jing1 yan4 ye3 yuan4 yi4 ting1 qu3 bu4 tong2 de0 yi4 jian4','国際交流に参加するなら、語学学習の経験を共有し、異なる意見にも耳を傾けたいです。')],
    vocabulary:[say('交流','jiao1 liu2','交流'),say('合作','he2 zuo4','協力'),say('價值','jia4 zhi2','価値')],
    reading:{question:'協力の方法を話し合う前に何をしますか。',options:['すべて自分だけで決める','相手の意見を否定する','相手が必要としていることを聞く'],answer:2,explanation:'まず相手の必要を聞き、そのあと協力方法を話し合うという順序です。'},
    writing:{prompt:'身近な国際交流の活動を想像し、大切にしたいことと協力できることを具体的に書いてください。',minChars:60,keywords:['交流','合作'],order:['我認為','交流的價值','在於','互相了解','，','先聽','對方的需要','，','再討論','可以合作的方式','。']},
    speaking:{prompt:'語学交流会を企画するつもりで、目的・相手に聞きたいこと・協力の方法を話してください。',seconds:90,checklist:['交流の目的を明確にした','相手の希望を確かめる姿勢を示した','実行できる協力を提案した']}
  }
];
