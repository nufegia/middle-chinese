// 離線測試實際網頁中的選讀程式。限用本專案原始碼，不執行外部網頁。
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
const args=process.argv.slice(2),idx=args.indexOf('--cpp');
const cpp=idx<0?null:args.splice(idx,2)[1];
if(idx>=0)assert(cpp,'請指定含 test.sent 與 test.lb 的 CPP 目錄');
const filename=args[0] || path.join(__dirname,'..','dist','中古漢語查字.html');
const page=fs.readFileSync(filename,'utf8');
const payload=page.split('<script id="data" type="application/json">')[1].split('</script>')[0];
const script=page.split('<script>').at(-1).split('</script>')[0];
const engine=script.replace(/const palette=[\s\S]+?const sections=/,'const sections=').split('const mainInput=')[0];
const doc={getElementById:id=>id==='data'?{textContent:payload}:{},addEventListener(){}};
const scope={document:doc};
vm.runInNewContext(engine+`
globalThis.reader={W,T,X,G,I,Q,readPlan,modernOf,entryKey,findKey,profile,annotate,readingOf,optionsFor,
 M,V,H,Z,raw,bookHeads,cut,rhymeList,readingSense,labelForOption,
 setReading,preserveChoices,asText,asTable,readingFields,wordSources,dictionarySources,
 getArchiveRows,examplesIndex,recordPaths,reviewLink,arcItem,fullGloss,head,lineNo,D,N,E};
}
startReader(JSON.parse(document.getElementById("data").textContent));`,scope,{filename:'reader.js'});
const a=scope.reader;
const {annotate,asTable,asText,readingOf,optionsFor,setReading,preserveChoices,profile,entryKey,W}=a;

// 每個字次有可回查的校錄行。「韓」是𩏑條的另一檢索鍵。
assert.equal(Object.keys(a.E).length,417);
assert.equal(Object.keys(a.D).length,2168);
assert.equal(Object.values(a.D).filter(([,joint])=>joint).length,99);
assert.equal(new Set(Array.from({length:25333},(_,n)=>a.lineNo(n+1))).size,25332);
assert.equal(a.lineNo(4594),a.lineNo(4595));
assert.equal(a.head('507',3),'韓');
assert.match(a.fullGloss('507',3),/𩏑‧亦作韓/);
assert.match(a.fullGloss('2230',14),/^古文（四‧/);
for(const j of [2,3])assert.match(a.fullGloss('2485',j),/病也/);
assert.equal(a.head('2485',4),'韛');
for(const j of [4,5])assert.match(a.fullGloss('2485',j),/韋囊吹火/);
assert.equal(a.head('1326',3),'芧');
assert.equal(a.head('2882',2),'𠤎');
for(const [s,n,id] of [['一行人寫下一行字',1,'887'],['一行人寫下一行字',6,'852'],
 ['僕射與射箭',1,'2872'],['僕射與射箭',3,'2878'],['學而時習之，不亦說乎',7,'3507'],
 ['知者樂水，仁者樂山。知者樂，仁者壽。',2,'2806'],['知者樂水，仁者樂山。知者樂，仁者壽。',10,'3572'],
 ['今我來思，雨雪霏霏',4,'2331']]){
 assert.equal(annotate(s).rows[n].choice.i,id,s);
}
const merged=annotate('头发与出发').rows;
assert.equal(merged[1].choice.w,'髮');
assert.equal(merged[4].choice.w,'發');
assert.notEqual(merged[1].choice.j,merged[4].choice.j);

// 簡繁合併、借音和同音異字都要核對到字次。切語仍保留在音韻資料與書證中。
{
 const glyphs=new Set([...a.raw.keys(),...a.bookHeads.keys(),...[a.M,a.V,a.H,a.Z,W.extra].flatMap(Object.keys)]);
 let forms=0,paths=0,tabs=0;
 for(const z of glyphs){
  const ref=profile(z),dict=W.senses[z];
  if(ref.paths.length<2){assert.equal(dict,undefined,z);continue}
  forms++;
  assert(dict,z);
  assert.equal(Object.keys(dict).length,ref.paths.length,z);
  const nav=a.rhymeList(ref.list[0].i,ref.list);
  if(ref.list.length===1)assert.equal(nav,'',z);
  else{
   tabs+=ref.list.length;
   assert.equal(nav.match(/data-read=/g)?.length,ref.list.length,z);
   assert.equal(nav.match(/aria-pressed="true"/g)?.length,1,z);
  }
  for(const p of ref.paths){
   const s=a.readingSense(p),key=z+' '+entryKey(p),fq=a.cut(p.i);
   assert(s&&s===s.trim()&&Array.from(s).length<=10,key);
   assert.doesNotMatch(s,/反切|切語|直音|小韻|索引|上同|同上|字表收錄|前版|舊版|…/u,key);
   const label=a.labelForOption(p,{z,ref,auto:ref.paths[0]});
   assert(label.includes(s)&&!label.includes(fq),key);
   if(nav){
    const button=nav.split('data-read="'+p.i+'"')[1].split('</button>')[0];
    assert(button.includes(s)&&!button.includes(fq),key);
   }
   assert.notEqual(s,'古義未詳',key);
   paths++;
  }
 }
 assert.equal(forms,Object.keys(W.senses).length);
 for(const [z,expect]of Object.entries({
  别:['離別','辨別','彆扭'],別:['離別','辨別'],行:['行走','行列','行輩','品行'],
  发:['發起、發出','頭髮'],生:['生長','雞生卵'],樂:['喜樂','愛好','音樂']
 }))assert.deepEqual(Array.from(profile(z).paths,a.readingSense),expect,z);
 assert.equal(W.senses['杆'][517001],'欄杆');
 assert.equal(W.senses['干'][517001],'干犯、兵器');
 assert.equal(W.senses['蕩'][1841001],'簡易');
 assert.match(a.rhymeList('0',profile('笈').list),/書箱<small>又讀/);
 console.log('選讀短釋',forms,'字形',paths,'條',tabs,'個切換標籤');
}

// 用字條鍵核對繁簡共用的辨析。索引疑讀可回查，不能再由異體或詞例帶回選讀。
{
 const records=a.getArchiveRows('readings'),seen=new Set(),counts={};
 for(const row of records){
  const {z,p,i,item,alias,sense,text}=row,{status,key}=item;
  counts[status]=(counts[status]||0)+1;
  assert(sense&&text&&a.arcItem(row,'readings').includes(sense),z);
  const ref=p?.m||item;
  assert(ref.urls?.length&&ref.urls.every(([label,url])=>label&&/^https:\/\//.test(url)),z);
  assert.equal(a.recordPaths(row,'readings').length,status==='index'?0:1,z);
  for(const glyph of [z,...alias]){
   const id=glyph+' '+key;
   assert(!seen.has(id),id);seen.add(id);
   assert(a.reviewLink(glyph).includes('data-query="'+glyph+'"'),id);
   if(status==='index'){
    assert(!p&&item.bk.length&&item.indexAt&&item.fq&&a.X[i],id);
    assert(!profile(glyph).paths.some(path=>path.i===i),id);
   }else{
    const path=profile(glyph).paths.find(x=>String(entryKey(x))===key);
    assert(path&&p&&path.i===i&&a.readingSense(path)===sense,id);
   }
  }
 }
 assert.deepEqual(counts,{witness:6,proposal:7,sound:4,index:7});
 assert.equal(seen.size,31);
 assert.equal(a.reviewLink('行'),'');
 assert.equal(W.senses['臼'][3205023],'雙手捧物');
 assert.equal(W.senses['檣'][2257002],'枯立的樹');
 assert.equal(W.senses['鋰'][112001],'麗金（古訓）');
 console.log('異讀辨析',records.length,'條，繁簡合計',seen.size,'處');
}

// 測例格式為字頭與小韻次序。同音異字可在次序後加「.字頭」。

let cases=0,marks=0;
function check(text,chars){
 const b=annotate(text);
 assert.equal(b.missing,0,text+' missing '+b.rows.filter(r=>!r.choice).map(r=>r.z));
 for(const [z,values] of Object.entries(chars)){
  const rows=b.rows.filter(r=>r.z===z);
  assert.equal(rows.length,values.length,z+' mark count '+text);
  for(let k=0;k<rows.length;k++){
   const row=rows[k],x=String(values[k]).split('.');
   if(x[0])assert.equal(row.choice.i,x[0],text+' '+z+(k+1)+' '+row.cue?.text);
   if(x[1])assert.equal(row.choice.w,x[1],text+' '+z+(k+1)+' '+row.cue?.text);
   marks++;
  }
 }
 cases++;
}
check('银行行长步行回家，向我们打招呼。',{行:[852,852,887],长:[1826]});
check('离别、辨别、别扭。',{别:[3517,3519,'2397.彆']});
check('榆樹、榆翟、榆狄。',{榆:[261,'668.褕','668.褕'],翟:[3679]});
check('咖啡、咖喱、笑咖咖、咖咖那、咖咖娜。',{咖:[3610,3436,778,778,759,759,759,759]});
check('杵臼、斟酌、船檣、樯、天潢、平坦、母親、叮嚀、唼佞、窵窅。',{臼:[1941],斟:[1049],檣:[828],樯:[828],潢:[845],坦:[1552],母:[1956],叮:[935],唼:[3821],窵:[2759]});
check('離別、辨別、分別多年。',{別:[3517,3519,3517]});
check('這位銀行行長步行去銀行，路過一行白鷺。',{行:[852,852,887,852,852],長:[1826]});
check('一行人沿著河岸走，寫下一行字。',{行:[887,852]});
check('一目十行、一言一行、品行、行輩、行人。',{行:[852,2957,2957,2927,887]});
check('行行重行行，与君生别离。',{行:[887,887,887,887],重:[56]});
check('行行出状元，当然行。',{行:[852,852,887]});
check('頭髮長得很長。長安城的孩子長大後成了校長。',{長:[1826,815,815,1826,1826]});
check('她的头发长长了。',{长:[1826,815],发:['3363.髮']});
check('这场音乐会长达三个小时。',{乐:[3267],长:[815]});
check('今天音乐会的乐曲使人快乐。',{乐:[3267,3267,3572]});
check('有朋自遠方來，不亦樂乎？知者樂水，仁者樂山，知者樂。',{樂:[3572,2806,2806,3572],知:['2171.智','2171.智']});
check('學而時習之，不亦說乎？有朋自遠方來，不亦樂乎？人不知而不慍，不亦君子乎？',{說:['3507.悅'],樂:[3572],知:[124]});
check('知之者不如好之者，好之者不如樂之者。',{好:[2823,2823],樂:[3572]});
check('子曰：由！誨女知之乎？知之為知之，不知為不知，是知也。',{女:['1329.汝'],為:['89.為','89.為'],知:[124,124,124,124,124,'2171.智']});
check('曾子曰：吾日三省吾身，為人謀而不忠乎？與朋友交而不信乎？傳不習乎？',{曾:[973],省:[1895],為:[2157],傳:[639]});
check('吾嘗終日而思矣。三思而後行。三人行，必有我師焉。',{三:[3127,1090],行:[887,887],焉:[643]});
check('老師教我讀書，學校的教育很好。',{教:[688,2791]});
check('好好学习，好读书，爱好音乐。',{好:[1725,1725,2823,2823],乐:[3267]});
check('明朝皇帝和明朝有意抱琴来。',{朝:[661,660]});
check('我爱去重庆。今天重新认识了重量的重要。',{重:[56,56,1176,1176]});
check('你还没有把书还给我。',{还:[543,543]});
check('近处是好去处，处理好这件事。',{处:[2313,2313,1331]});
check('處處聞啼鳥。請處理一下。',{處:[2313,2313,1331]});
check('怎麼睡一覺醒來，還覺得困？',{覺:[2791,3266]});
check('數數。數數。數錢。數量。數見不鮮。',{數:[1368,2333,1368,2333,1368,2333,3270]});
check('他一边听音乐，一边看乐谱，很快乐。',{乐:[3267,3267,3572]});
check('頭髮與發行。',{髮:['3363.髮'],發:['3363.發']});
check('头发，出发，理发，发布，发型，发行。',{发:['3363.髮','3363.發','3363.髮','3363.發','3363.髮','3363.發']});
check('一见钟情，钟声响起。',{钟:['45.鍾','45.鐘']});
check('白云悠悠，人云亦云，子曰诗云。',{云:['456.雲','456.云','456.云','456.云']});
check('好恶分明，厌恶恶行。',{恶:['2354.惡','2354.惡','3580.惡'],行:[2957]});
check('唯仁者能好人，能惡人。',{好:[2823],惡:[2354]});
check('会计去开会议。',{会:[2434,2432]});
check('将军将士兵们分成两行。',{将:[2911,820],行:[852]});
check('将军在重庆重新读《论语》，给校长作报告。',{将:[2911],重:[56,56],论:[441],长:[1826]});
check('行走、品行、銀行、行輩。',{行:[887,2957,852,2927]});
check('上山，山上；下山，山下。',{上:[1827,2905],下:[2870,1772]});
check('君不見黃河之水天上來，奔流到海不復回。',{上:[2905],復:[3055],見:[2702]});
check('白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',{尽:[1474],更:[2950],上:[1827]});
check('朝辞白帝彩云间，千里江陵一日还。两岸猿声啼不住，轻舟已过万重山。',{朝:[660],过:[739],重:[56],还:[543]});
check('床前明月光，疑是地上霜。举头望明月，低头思故乡。',{上:[2905],思:[190]});
check('昔我往矣，楊柳依依。今我來思，雨雪霏霏。',{雨:[2331]});
check('春眠不覺曉，處處聞啼鳥。夜來風雨聲，花落知多少？',{覺:[3266],處:[2313,2313],聞:[455],雨:[1352],少:[1681]});
check('好雨知时节，当春乃发生。',{好:[1725],雨:[1352],发:['3363.發']});
check('关关雎鸠，在河之洲。窈窕淑女，君子好逑。参差荇菜，左右流之。',{参:[1070],差:[120],好:[1725]});
check('孔子曾說，曾子每天反省。',{曾:[975,973],省:[1895]});
check('人參、參加、參差不齊。',{參:[1067,1073,1070]});
check('世界和平，隨聲附和。',{和:[753,2838]});
check('入選傳記，代代相傳，傳舍。',{傳:[2743,639,2749]});
check('日记里的话传给了朋友。',{里:['1295.裏'],传:[639]});
check('頭髮發白，髮型時髦。',{髮:['3363.髮','3363.髮'],發:['3363.發']});
check('厭惡，唼喋，唼佞，鳧鴈皆唼夫梁藻兮，喋血。',{唼:[3860,3821,'3783.𠯗'],喋:[3857,3838]});
check('垃圾桶、砝碼、楔子、溘然長逝。',{圾:[3779],砝:[3870],楔:[3467],溘:[3786]});
check('咔嚓，咔唑，水饺，妞妞，筻口。',{咔:[3610,3428],饺:['1704.絞'],妞:['1929.紐','1929.紐'],筻:[2950]});
check('听音乐，听任大家自由行动。',{听:[941,3000],乐:[3267],行:[887]});
check('長江，長城，長安，長大，行長，縣長。',{長:[815,815,815,1826,1826,1826]});
check('她正在打量我的身高和體重。',{量:[807],重:[1176]});
check('東、張、莊、章、初、崇、生、俟。',{張:[816],莊:[825],章:[811],初:[227],崇:[7],生:[884]});

check('出差未必出差錯。參差荇菜，病已差。',{差:[330,783,120,2459]});
check('他请人出差，交差的时候出了差错。',{差:[330,330,783]});
check('他中了彩票，我今天中午也中奖了。你猜中了吗？',{中:[2112,3,2112,2112]});
check('我从书中了解到避暑的方法，免得中暑。',{中:[3,2112]});
check('擊中了正中央的紅心，百發百中。',{中:[2112,3,2112]});
check('太行山上有行人，一行白鹭上青天。',{行:[852,887,852],上:[2905,1827]});
check('將登太行雪滿山。鞋不太行。',{行:[852,887]});
check('一行人看到了一行大雁。',{行:[887,852]});
check('風急天高猿嘯哀，渚清沙白鳥飛回。無邊落木蕭蕭下，不盡長江滾滾來。',{下:[2870],長:[815]});
check('李白乘舟將欲行，忽聞岸上踏歌聲。',{行:[887],上:[2905]});
check('他走下了山，山下停着一辆车。',{下:[2870,1772]});
check('他在教室里教学生读书，这是他教学生涯的开始。',{教:[2791,688,2791],里:['1295.裏']});
check('人之初，性本善。性相近，習相遠。苟不教，性乃遷。教之道，貴以專。昔孟母，擇鄰處。子不學，斷機杼。',{教:[688,2791],處:[1331],斷:[1575]});
check('文质彬彬，物质、人质和质押、周郑交质。',{质:[3285,3285,2217,2217,2217]});
check('切断、判断、折断。两人同心，其利断金。',{断:[1575,2657,1575,1575]});
check('鄭人有且置履者，先自度其足。吾忘持度。寧信度。',{度:[3570,2343,2343]});
check('為天地立心，為生民立命，為往聖繼絕學，為萬世開太平。',{為:[2157,2157,2157,2157]});
check('夫妻相、夫妻相处、相互学习、相空间。',{相:[2919,819,819,2919]});
check('她的头发越长越长，孩子也越长越高。',{长:[1826,815,1826],发:['3363.髮']});
check('惟有淚千行。她看見了一行飛雁。',{行:[852,852]});
check('看見一隻小鳥朝我飛來。朝如青絲暮成雪。',{朝:[661,660]});
check('好讀書不好讀書，好讀書不好讀書。',{好:[1725,2823,2823,1725]});
check('好读书，不好读书；\n好读书，不好读书。',{好:[1725,2823,2823,1725]});
check('好读书，不求甚解。',{好:[2823]});
check('学 而 时 习 之 ， 不 亦 说 乎 ？',{说:['3507.悅']});
check('见贤思齐焉，焉知非福。',{焉:[643,642]});
check('干干净净地干起活，树干、饼干。',{干:['517.乾','517.乾','2639.幹','2639.幹','517.乾']});
check('數一數人數。屈指可數。',{數:[1368,1368,2333,1368]});
check('斗分子、分子筛、车上吐茵、挨时间、尽里头、仆大夫。',{斗:[3068],分:[2589,459],筛:[335],吐:[2346],挨:[333],尽:[1475],仆:[3196]});
check('晒干处理，信以为真，触底反弹。',{干:['517.乾'],弹:[515]});


check('出差別出差錯，請看出差別。',{差:[330,783,783]});
check('小明教學生動手做實驗，老師的教學生活也很充實。',{教:[688,2791]});
check('中秋，中了头奖，正中红心。',{中:[3,2112,2112]});
check('好 讀 書， 不 好 讀 書；好 讀 書， 不 好 讀 書。',{好:[1725,2823,2823,1725]});

// 同字異義、相鄰詞界和古今分讀。預期值指《小韻表》的次序，必要時也核對字頭。
check('快樂地演奏音樂。知者樂水，仁者樂山。',{樂:[3572,3267,2806,2806]});
check('伯樂音樂，樂音與快樂。',{樂:[3572,3267,3267,3572]});
check('仆射善射箭，仆人跌倒。',{射:[2872,2878],仆:['3196.僕','3196.僕']});
check('左僕射善射，右僕射好飲酒。',{射:[2872,2878,2872],好:[2823],飲:[1998]});
check('飲馬長城窟，歸而飲酒。',{飲:[3093,1998]});
check('衣冠楚楚，衣錦還鄉。',{衣:[221,2290],冠:[530]});
check('單親家庭與親家相見。',{親:[408,2571]});
check('单亲家庭和亲家。',{亲:[408,2571]});
check('朝發白帝，朝廷，朝鮮王朝。',{朝:[660,661,660,661]});
check('風波不興，興盡晚回舟。',{興:[961,3011]});
check('蔓菁與藤蔓，蔓延。',{蔓:[536,2599,2599]});
check('楷樹下練習楷書。',{楷:[340,1425]});
check('瀑布與瀑雨。',{瀑:[3196,2816]});
check('閒人和閒暇，中間與間隔。',{閒:['557.閑','557.閑'],間:[556,2685]});
check('衣錦夜行。品行端正，行路艱難。',{衣:[2290],行:[887,2957,887]});
check('我在银行工作，正在处理行业标准，明日出门旅行。',{行:[852,852,887],处:[1331]});
check('外行看熱鬧，內行看門道，門口有人看門。',{行:[852,852],看:[2641,2641,519]});
check('校長校對書稿，杜甫讀書破萬卷。',{校:[2790,2791],卷:[2731]});
check('卷起袖子，批改試卷。',{卷:[1645,2731]});
check('教授教學生，教學相長。',{教:[2791,688,2791]});
check('他是教授，她在教孩子讀書。',{教:[2791,688]});
check('數星星和數學，屢次數諫。',{數:[1368,2333,3270]});
check('數見不鮮，鮮為人知。',{鮮:[598,1619],數:[3270]});
check('出將入相，他將要歸來。',{將:[2911,820]});
check('朝朝暮暮，燕京春燕。',{朝:[660,660],燕:[582,2707]});
check('山重水複，重新估量重量。',{重:[56,56,1176]});
check('調素琴，查聲調，核對曲調。',{調:[651,2762,2762]});
check('我看見山外風吹草低見牛羊。',{見:[2702,2705]});
check('養了一只小鸟，我只有一只。',{只:['3656.隻','87.只','3656.隻']});
check('一行白鷺上青天，一行人去銀行。',{行:[852,887,852]});
check('同學們說起遊說與傳說，不亦說乎？',{說:[3511,2393,3511,'3507.悅']});
check('樂評與樂壇，歡樂。',{樂:[3267,3267,3572]});
check('發展、頭髮、发际线和发布会。',{发:['3363.髮','3363.發']});
check('大夫看病，士大夫論道。',{大:[2427,2832]});
check('彭蠡、范蠡，亦及芍陂。',{蠡:[1393,1393],芍:[3556]});
check('十年樹木，百年樹人。以人為鏡。',{為:[89]});
check('風聲雨聲讀書聲，舉酒屬客。',{屬:[3244]});
check('假日重逢，前往銀行辦理手續。',{重:[56],行:[852]});
check('一行人沿河而行，寫下一行詩。音樂會上，大家都很快樂。',{行:[887,887,852],樂:[3267,3572]});
check('長安城內長成，長髮又長長了。',{長:[815,1826,815,1826,815]});


console.log('句例',cases,'指定讀音',marks);
for(const s of ['学而时习之，不亦说乎？','行行重行行','好好學習','銀行行長步行','天々向上','頭髮與發行','頭髮與发型','𬭊𨧀〇']){
 const b=annotate(s);
 const marked=b.rows.findIndex(r=>r.ref.paths.length>1||r.cue?.other);
 if(marked<0)continue;
 const r=b.rows[marked],old=r.choice,copy=asText(b,true);
 const other=optionsFor(r).find(p=>p.id!==old.id);
 if(!other)continue;
 assert(setReading(r,other));
 assert(!setReading(r,{i:other.i,j:other.j}));
 assert.equal(r.choice,other);
 const after=annotate('這是'+s);preserveChoices(b,after);
 assert.equal(after.rows[marked+2].choice.id,other.id);
 assert.equal(b.rows.filter(r=>r.choice!==r.auto).length,1);
 assert(setReading(r,r.auto));assert.equal(asText(b,true),copy);
}



// 將容易錯分的搭配兩兩連寫，並改變標點，測試相鄰詞例是否互相干擾。
const pairs=[
 ['銀行行長',[[1,852],[2,852],[3,1826]]],
 ['行人',[[0,887]]],['行走',[[0,887]]],['一行字',[[1,852]]],['一行人',[[1,887]]],
 ['音樂',[[1,3267]]],['快樂',[[1,3572]]],['伯樂',[[1,3572]]],['樂器',[[0,3267]]],
 ['知者樂水',[[0,2171],[2,2806]]],['禮樂',[[1,3267]]],['快樂地',[[1,3572]]],
 ['單親家庭',[[1,408]]],['親家',[[0,2571]]],
 ['教授教學生',[[0,2791],[2,688]]],['看門道',[[0,2641]]],['看門人',[[0,519]]],
 ['春燕',[[1,2707]]],['燕京',[[0,582]]],['朝鮮',[[0,660]]],['朝廷',[[0,661]]],
 ['校對',[[0,2791]]],['學校',[[1,2790]]],
 ['飲馬',[[0,3093]]],['飲酒',[[0,1998]]],['衣冠',[[0,221],[1,530]]],['衣錦還鄉',[[0,2290]]],
 ['蔓菁',[[0,536]]],['蔓延',[[0,2599]]],['楷樹',[[0,340]]],['楷書',[[0,1425]]],
 ['數學',[[0,2333]]],['數一數',[[0,1368],[2,1368]]],['數諫',[[0,3270]]],
 ['水波不興',[[3,961]]],['興盡晚回舟',[[0,3011]]],['射箭',[[0,2878]]],['僕射',[[1,2872]]],
 ['相見',[[0,819]]],['丞相',[[1,2919]]],['頭髮',[[1,3363,'髮']]],['發展',[[0,3363,'發']]],
 ['山重水複',[[1,56]]],['重要',[[0,1176]]],['重逢',[[0,56]]],['慎重',[[1,1176]]],
 ['一行白鷺',[[1,852]]],['教學生涯',[[0,2791]]],['閒人',[[0,557]]],
 ['行行重行行',[[0,887],[1,887],[2,56],[3,887],[4,887]]],['發行',[[1,887]]]
];
let pairTests=0,pairMarks=0;
for(const separator of ['，','。\n','；','、','']){
 for(const [x,xs]of pairs)for(const [y,ys]of pairs){
  const text=x+separator+y,rows=a.annotate(text).rows;
  pairTests++;
  for(const [offset,list]of [[0,xs],[x.length,ys]])for(const [pos,id,w]of list){
    const r=rows[pos+offset],p=r.choice;pairMarks++;
    assert(p&&+p.i===id&&(!w||p.w===w),text+' 第 '+(offset+pos+1)+' 字');
  }
 }
}
console.log('詞界組合',pairTests,'檢查字位',pairMarks);

// 更換語境時，即使原字仍是同一個尾字，也不可帶入另一詞的改讀。
for(const [first,next,z] of [['快樂','音樂','樂'],['遠行','銀行','行'],['校長','身長','長']]){
 const b=annotate(first),r=b.rows[1],after=annotate(next);
 assert.equal(r.z,z);
 const p=optionsFor(r).find(p=>p.i!==r.auto.i&&p.i!==after.rows[1].auto.i);
 if(p){
  assert(setReading(r,p));
  preserveChoices(b,after);
  assert.equal(after.rows[1].choice,after.rows[1].auto,next);
 }
}

// 釋文、異體與實際朗讀必須能落在同一小韻。
let fixed=0,terms=0,mapped=0,positions=0;
const categories={A:0,B開:0,B合:0,影:0},finals=new Set();
for(const [i,r] of Object.entries({...a.X,...a.Q})){
 const value=a.readPlan(i);
 assert.equal(value.ipa,r[0],i);
 assert.equal(value.combined,r[0],i);
 assert.match(value.v,/^(?:[jwɥɹʋ]?[ieuoaɑəɛʌ][iumnptkŋ]?|uo[iŋk])$/u,i);
 if(value.initial==='影')assert(value.ipa.startsWith('ʔ'),i);
 if(value.group==='B')assert.equal(value.v[0],value.hu==='開'?'ɹ':'ʋ',i);
 if(a.X[i]){
  finals.add(value.v);
  if(value.initial==='影')categories.影++;
  if(value.group==='A')categories.A++;
  if(value.group==='B')categories['B'+value.hu]++;
 }
}
assert.equal(finals.size,162);
assert.deepEqual(categories,{A:159,B開:164,B合:43,影:228});
// 同字異切、字書補讀均按記錄查表。諄 A 也有 [ʋ]，不能憑介音推斷重紐類別。
for(const [i,final,ipa]of [
 ['1207','支B合','kʰʋɛ˧˥'],['1244','支B合','ɡʋɛ˩˧'],['449','諄A','kʋən˥'],
 ['b5069','侵B','kʰɹim˥˧'],['b6711','術','hʋət˥']
]){
 const value=a.readPlan(i);
 assert.equal(value.final,final,i);
 assert.equal(value.ipa,ipa,i);
}
// 九元音、五介音。查字、連讀及逐字匯出須一致。
for(const [text,expected] of [
 ['卑碑葵逵一乙','pjɛ˥ pɹɛ˥ ɡɥə˨ ɡʋə˨ ʔit˥ ʔɹit˥'],
 ['蜜密頻貧','mit˨ mɹit˨ bin˨ bɹin˨'],
 ['巾麇均君','kɹin˥ kʋin˥ kʋən˥ kɥən˥'],
 ['飛霏肥微','pʋi˥ pʰʋi˥ bʋi˨ mʋi˨'],
 ['機歸龜','kɹi˥ kʋi˥ kʋə˥'],
 ['嬀媧','kʋɛ˥ kwɛ˥'],
 ['毅藝胃衞','ŋɹi˧˩ ŋjɛi˧˩ ɦʋi˧˩ ɦɥɛi˧˩'],
 ['臻櫛諄術','ʈʂɹən˥ ʈʂɹət˥ tɕʋən˥ ʑʋət˨'],
 ['依威幽妖音乙','ʔɹi˥ ʔʋi˥ ʔɹu˥ ʔɹɛu˥ ʔɹim˥ ʔɹit˥'],
 ['幽黝幼','ʔɹu˥ ʔɹu˧˥ ʔɹu˥˧'],
 ['揿撳搇','kʰɹim˥˧ kʰɹim˥˧ kʰɹim˥˧'],
 ['書卷','ɕjo˥ kʋɛn˥˧'],['卷舒','kʋɛn˧˥ ɕjo˥'],
 ['該雞恢睽','kʌi˥ kɛi˥ kʰwʌi˥ kʰwɛi˥'],
 ['樓聊幽憂腰妖','lou˨ lɛu˨ ʔɹu˥ ʔju˥ ʔjɛu˥ ʔɹɛu˥']
]){
 const b=annotate(text),sounds=expected.split(' ');
 assert.equal(asText(b),sounds.map(s=>'['+s+']').join(' '),text);
 sounds.forEach((ipa,n)=>{
  assert.equal(a.readPlan(b.rows[n].choice.i).combined,ipa,b.rows[n].z);
  assert.equal(a.readingFields(b,n)[3],'['+ipa+']',b.rows[n].z);
 });
}
for(const rows of Object.values(a.T)){
 for(const [word,pos,i,w]of rows){
  const p=annotate(word).rows[pos].choice;
  assert(p&&p.i===i&&p.w===w,word);
  terms++;
 }
}
for(const [wd,entries]of Object.entries(W.fixed)){
 for(const word of new Set([wd,W.examples[wd]])){
  const b=annotate(word);
  for(const [pos,id,n,other]of entries){
   const row=b.rows[pos],p=row.choice;
   const same=row.z==='為'&&p.w==='為'&&id===89001&&entryKey(p)===89002;
   assert(entryKey(p)===id||same,word+' '+row.z);
   if(other){
    assert.equal(p.z,other);
    for(const opt of optionsFor(row)){
     const title=a.labelForOption(opt,row);
     assert(title&&!title.includes(a.cut(opt.i))&&!title.includes('小韻'),word);
    }
   }
   const note=W.notes[n];
   assert(note&&(!note[1]||W.sources[note[1]]),word);
  }
 }
 fixed+=entries.length;
}
for(const [word,marks]of Object.entries(W.lex)){
 if(!Array.isArray(marks))continue;
 mapped++;
 const b=annotate(word);
 for(let k=1;k<marks.length;k+=2){
  const pos=marks[k],row=b.rows[pos];
  assert.equal(entryKey(row.choice),marks[k+1],word);
  assert.equal(row.cue.text,word);
  assert.equal(row.cue.position,pos);
  positions++;
 }
}
assert.equal(mapped,W.nlex);
assert.equal(positions,W.crossSites+W.soloSites);
console.log('依字條與詞義選讀',fixed,'字表詞例',terms,'詞典詞形',mapped,'選讀位置',positions);

// 逐個核對檔案、選讀與匯出三處的字次和出處，避免用同一讀音掩蓋錯誤引用。
let citations=0,aligned=0;
const rows=a.getArchiveRows('terms'),used=new Set();
assert.equal(rows.length,a.examplesIndex.length+positions);
for(const t of rows){
 const {word,pos,p}=t, b=annotate(word), r=b.rows[pos];
 const key=word+'#'+pos;
 assert(!used.has(key),key);
 used.add(key);
 assert.equal(r.choice.id,p.id,key);
 assert.equal(r.choice.w,p.w,key);
 assert(a.recordPaths(t,'terms').some(path=>path.id===p.id),key);
 if(!t.dictionary)continue;
 const refs=a.wordSources(r);
 assert.deepEqual(refs,a.dictionarySources(word,pos),key);
 if(t.tags.includes('aligned')){assert(refs.length>=2,key);aligned++}
 else assert.equal(refs.length,1,key);
 const fields=a.readingFields(b,pos);
 assert.equal(fields.length,22);
 assert.equal(fields[13],word);
 for(const source of refs){
  assert(source.value&&source.line>0&&/\/blob\/[a-f0-9]{40}\/.*#L\d+$/.test(source.url),key);
  assert(fields[15].includes(source.label+' '+source.value)&&fields[16].includes(source.url),key);
  citations++;
 }
}
assert.equal(aligned,W.crossSites);
console.log('檔案詞例',rows.length,'互校字位',aligned,'出處引用',citations);

// 首頁選文可逐字標音，作者與篇名不混入原文。
const library=script.split('const library=')[1].split('const readings=')[0];
const works=vm.runInNewContext(library).flatMap(t=>t[1]);
let han=0;
for(const [title,,,lead,text] of works){
 const book=annotate(text);
 assert(text.includes(lead),title);
 assert.equal(book.missing,0,title);
 assert(book.rows.every(r=>readingOf(r)),title);
 han+=book.rows.length;
}
console.log('詩文',works.length,'篇／段',han,'字。全部通過。');


// 選用的 CPP 對照。只讀本機資料，將句中指定字的現代讀音與可區分的小韻對照。
// 先以標籤判斷是否可比，再把移除所有標記的原句交給選讀程式。
if(cpp){
 const lines=k=>fs.readFileSync(path.join(cpp,'test.'+k),'utf-8').trimEnd().split(/\r?\n/);
 const input=lines('sent'),labels=lines('lb');
 assert.equal(input.length,labels.length);
 const weak=new Set(['待核','音類推配','同訓參照','單讀參照','國語參照','校字參照','今義借讀']);
 const tones=['\u0304','\u0301','\u030C','\u0300'];
 function numbered(s){
  const t=s.replaceAll('ü','v').normalize('NFD');
  const n=tones.findIndex(mark=>t.includes(mark));
  return t.replaceAll(/\p{M}/gu,'')+(n<0?'5':String(n+1));
 }
 function describes(p){
  const reading=a.modernOf(p),key=a.entryKey(p);
  const py=(reading[0]||'').normalize('NFC').match(/[a-zāáǎàêēéěèīíǐìōóǒòūúǔùüǖǘǚǜḿńňǹ]+/gu)||[];
  return {key,i:p.i,syllables:new Set(py.map(numbered)),
   valid:typeof key==='number'&&['收字','對應'].includes(p.v)&&!weak.has(reading[2])};
 }
 const heads=new Set();
 let total=0,agree=0;
 for(let n=0;n<input.length;n++){
  const parts=input[n].split('▁');
  if(parts.length!==3)continue;
  const [prefix,z,suffix]=parts,label=labels[n];
  const opts=Array.from(profile(z).paths,describes);
  const valid=opts.filter(x=>x.valid);
  if(new Set(valid.map(x=>x.i)).size<2)continue;
  const possible=opts.filter(x=>x.syllables.has(label));
  if(!possible.some(x=>x.valid)||new Set(possible.map(x=>x.i)).size!==1)continue;
  if(!valid.some(v=>v.syllables.size&&!v.syllables.has(label)&&v.i!==possible[0].i))continue;
  const r=annotate(prefix+z+suffix).rows.find(r=>r.start===prefix.length);
  assert(r&&r.z===z,'字位不符，請核對 CPP 第 '+(n+1)+' 例');
  total++;heads.add(z);
  if(r.choice&&possible.some(x=>x.key===entryKey(r.choice)))agree++;
 }
 assert(total>0,'無可比字位，請核對 CPP 版本');
 console.log('CPP 測試集',input.length,'例，可比字頭',heads.size,'現代讀音對應一致',agree+'/'+total,(100*agree/total).toFixed(2)+'%');
}
