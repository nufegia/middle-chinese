
'use strict';
function startReader(data, pendingComposition=false){
const $=id=>document.getElementById(id);
const {X,G,M,Q={},BK={},E={},L,A,N,I,O,D,F,R,S,V,H,U,Z,T,W}=data;
const palette=$('palette'),mode=$('mode'),schemeQuery=window.matchMedia('(prefers-color-scheme: dark)');
function paletteOpen(show){
 palette.hidden=!show;mode.setAttribute('aria-expanded',String(show));
}
function paintTheme(value){
 const el=document.documentElement;
 if(value==='light'||value==='dark')el.dataset.appearance=value;
 else{delete el.dataset.appearance;value='auto'}
 for(const b of palette.querySelectorAll('[data-theme]')){
  b.setAttribute('aria-pressed',String(b.dataset.theme===value));
  if(b.dataset.theme===value){
   mode.title='外觀 · '+b.textContent;
   mode.setAttribute('aria-label',mode.title);
  }
 }
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(el).getPropertyValue('--bg').trim();
}
paintTheme(document.documentElement.dataset.appearance);
schemeQuery.addEventListener('change',()=>paintTheme(document.documentElement.dataset.appearance));
window.addEventListener('storage',e=>{if(e.key==='guangyun.appearance')paintTheme(e.newValue)});
mode.addEventListener('click',()=>{paletteOpen(palette.hidden);mode.blur()});
palette.addEventListener('click',e=>{
 const b=e.target.closest('[data-theme]');if(!b)return;
 const value=b.dataset.theme;
 paintTheme(value);paletteOpen(false);
 try{localStorage.setItem('guangyun.appearance',value)}catch{}
});
for(const name of ['pointerdown','focusin','click'])document.addEventListener(name,e=>{
 if(!palette.hidden&&!$('appearance').contains(e.target))paletteOpen(false);
});
const sections=['一','二','三','四','五'], volumes=['上平聲','下平聲','上聲','去聲','入聲'];
const links={
 norm:'https://www.gov.cn/zhengce/content/2013-08/19/W020130822615096093968.pdf#page=',
 part:'https://dict.revised.moe.edu.tw/dictView.jsp?ID=84189&la=0&powerMode=0',
 chong:'https://www.cuhk.edu.hk/ics/journal/articles/v46p055.pdf#page=2',
 hyzd:'https://github.com/kfcd/hyzd/blob/04987755b16264636c01d28df4d96fa14dadd210/dist/tsv/繁體/漢語字典_(漢語拼音_帶調).txt#L',
 yyzd:'https://github.com/kfcd/yyzd/blob/6cfb10f9ab8061b0357cf7b27c4333a275dacc28/dist/tsv/繁體/粵語字典_(粵拼).txt#L',
 nk:'https://github.com/nk2028/tshet-uinh-data/blob/99fcf87c3b492d39959f19fb5c4cae8f37ae14e4/韻書/廣韻.csv#L',
 yt:'https://ytenx.org/kyonh/',
 bx:'https://sites.lsa.umich.edu/ocbaxtersagart/wp-content/uploads/sites/1415/2025/03/BaxterSagartOCbyMandarinMC2014-09-20.pdf#page=',
 opencc:'https://github.com/BYVoid/OpenCC/blob/master/data/dictionary/STCharacters.txt',
 rime:'https://github.com/rime/rime-cantonese/blob/9e609bae850c82f83d66e7ce11646bb63ec66cb4/jyut6ping3.chars.dict.yaml',
 unicode:'https://www.unicode.org/cgi-bin/GetUnihanData.pl?codepoint=',
 gram:'https://github.com/nk2028/tshet-uinh-examples/blob/main/',
 chem:'https://m.thepaper.cn/newsDetail_forward_1318606',
 element:'https://img.chemsoc.org.cn/web/2018/12/%E5%85%83%E7%B4%A0%E5%91%A8%E6%9C%9F%E8%A1%A8%E4%B8%AD%E6%96%87%E7%89%882018123.pdf'
};
const icons={
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',out:'<path d="M5 19 18 6M6 6h12v12"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eq=(a,b)=>String(a)===String(b);
const unique=xs=>[...new Set(xs.filter(Boolean))];
const arr=s=>[...s];
const code=c=>c.codePointAt(0).toString(16).toUpperCase();
const count=n=>n.toLocaleString('en-US');
const ipa=p=>{
 const pitch=p.match(/^(.+?)([˥˦˧˨˩]+)$/);
 const core=pitch&&!/^[˥˦˧˨˩]+$/.test(p)?esc(pitch[1])+'<span class="pitch">'+pitch[2]+'</span>':esc(p);
 return `<span class="ipa">[${core}]</span>`;
};
const raw=new Map(),refs=new Map(),bookHeads=new Map(),rhymeNums=Object.keys(X), letters=Object.keys(M);
const originals=new Map(), offsets=Object.entries(O).reverse();
const lex=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('out')}</a>`;
const unihan=(w,label)=>arr(w).length===1?lex(links.unicode+code(w),label||'Unihan · '+w):'';
const zdic=(w,label)=>lex('https://www.zdic.net/hant/'+encodeURIComponent(w),label||'漢典 · '+w);
const cuhk=(w,label)=>lex('https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word='+encodeURIComponent(w),label||'漢語多功能字庫 · '+w);
const jyut=(w,label)=>lex('https://jyut.net/query?q='+encodeURIComponent(w),label||'粵音資料集叢 · '+w);
const special='⿱𱡘正',specialRaw='⿱⿰来攵正';
const named=z=>F[z]||z;
const toneRow=i=>X[i]||Q[i];
const gid=(i,j)=>Q[i]?i:I[i][0]+(+j)-1;
const rec=(i,j)=>N[gid(i,j)]||{};
const at=(i,j)=>Q[i]?(Number(j)===1?[Q[i][1],'']:undefined):G[i][Number(j)-1];
const head=(i,j)=>named(rec(i,j).corr||at(i,j)[0]);
const fullGloss=(i,j)=>D[gid(i,j)]?.[0]||at(i,j)[1];
const fontGlyph=z=>named(z)===special?`<span class="composed" role="img" aria-label="俗整，${specialRaw}" title="${specialRaw}"><span aria-hidden="true">&#xe000;</span></span>`:esc(named(z));
const hanButton=(z,i='',j='',cls='',title='')=>`<button type="button" class="char ${cls}" data-z="${esc(z)}" data-i="${esc(i)}" data-j="${esc(j)}" title="${esc(title||('查「'+named(z)+'」'))}">${fontGlyph(z)}</button>`;
const wordBtn=(z,i='',j='')=>hanButton(z,i,j,'inline');
const charsOf=m=>m?m[2].split('、').filter(Boolean):[];
const titleOfRhyme=i=>X[i][4].replace(/[AB]/g,'');
const cut=i=>toneRow(i)[2]?toneRow(i)[2]+'切':I[i][2]?.read||'無反切';
const push=(map,key,entry)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(entry)};
for(const [a,b] of Object.entries(F))originals.set(b,a);
const notation=unique([...Object.keys(F),special]).sort((a,b)=>b.length-a.length);
for(const i of rhymeNums)G[i].forEach(([w],k)=>{
 const j=k+1,c=head(i,j);push(raw,c,[i,j]);
});
for(const z of letters)for(const a of M[z][5]){
 const [i,w,,kind,,,,,,,meta]=a;
 if(w!==z)push(refs,w,[z,i]);
 // 只反查字書切語直接所屬的字頭（如「搇」），不把借讀字的義項帶回本字。
 if(Q[i]?.[1]===w&&kind==='補讀'&&meta.cutAt===w)push(bookHeads,w,[z,a]);
}
const textGlyphs=s=>Object.keys(F).reduce((v,w)=>v.split(w).join(fontGlyph(w)),esc(s));
function modernOf(p){return p.m.r||R[p.id]||['','','待核']}
function tagFor(p){return p.v==='擬讀'?'擬讀':Q[p.i]?'字書補讀':p.v==='收字'?'字表收錄':p.v==='對應'?p.k:p.v}
function locate(i,w){if(Q[i])return w===Q[i][1]?[1]:[];return G[i].map(([g],k)=>g===w?k+1:null).filter(Boolean)}
function readPlan(i){
 const [ipa0,rh,f,initial,section,tone,degree,hu,final]=toneRow(i);
 let fn=final.replace('A','');
 if(fn==='眞'||fn==='質')fn+='開';
 const group=final.match(/[AB]/)?.[0]||'';
 const low=A.low.includes(initial), mark=A.tone[tone][Number(low)];
 const c=A.initials[initial], v=A.fin[fn], combined=(c+v).replace(/^jj/,'j')+mark;
 const tname=(low?'低':'高')+({平:'平',上:'升',去:'降',入:'平'}[tone]);
 return {i,ipa:ipa0,rh,f,initial,section,tone,degree,hu,final,fn,group,low,mark,tname,c,v,combined,she:A.she[fn]};
}
// Each path is resolved to a character occurrence, not merely to a rhyme or a transcription.
function lookup(z){
 const groups=new Map(),seen=new Set();
 function add(i,j,w,k,v,s,n,m={},origin=z){
  const id=gid(i,j),key=String(id);
  if(seen.has(key))return;
  const p={z,i,j,w,id,k,v,s,n,m,origin};
  seen.add(key);
  if(!groups.has(i))groups.set(i,{i,paths:[],a:readPlan(i)});
  groups.get(i).paths.push(p);
 }
 function personal(a,origin=z){
  const [i,w,k,v,s,n,,,,,meta]=a;
  const m={...meta};
  if(origin!==z&&!m.form&&!m.norm&&!m.via){
   const field=(V[z]||[]).find(a=>a[0]===origin)?.[1];
   if(field)m.form=[z,field];
  }
  for(const j of locate(i,w))add(i,j,w,k,v,s,n,m,origin);
 }
 if(M[z])M[z][5].forEach(a=>personal(a));
 // When a traditional spelling is queried, import only its own path. Do not assume all spellings share a reading.
 if(!M[z])for(const [parent] of V[z]||[]){
  const m=M[parent],forms=charsOf(m);
  for(const a of m[5]){
   const [i,w,k,v,s,n,,,,,meta]=a;
   if(meta.normAt)continue;
   if(!Q[i]&&w===z&&raw.has(z)){
    if(v==='收字'){
     const own={...meta};
     for(const field of ['form','norm','restriction','also'])delete own[field];
     for(const j of locate(i,w))add(i,j,w,'本字收錄',v,'字表',n,own,z);
    }else personal(a,parent);
   }else if((meta.via===z&&!meta.variantAt)||meta.form?.[0]===z||
      (forms.length===1&&!raw.has(z)&&!meta.via&&v!=='收字')){
    personal(a,parent);
   }else if(z==='為'&&w==='爲'&&i==='2157'){
    for(const j of locate(i,w))add(i,j,w,'異體對讀','對應','Unihan kSemanticVariant','「為」與「爲」互列字形變體。',{variant:'kSemanticVariant'});
   }
  }
 }
 for(const [i,j]of raw.get(z)||[]){
  const w=at(i,j)[0],note=rec(i,j);
  const kind=note.corr?'字頭校正':F[w]?'組字對照':'本字收錄';
  add(i,j,w,kind,note.corr?'對應':'收字','字表',note.note||'',{});
 }
 for(const [i,w,k,j]of H[z]||[]){
  if(k==='字書校字'){
   add(i,j,w,k,'對應','《漢語大字典》、字表',`按字義參照「${z}」，此處保留字表「${w}」的原文。`,{});
   continue;
  }
  add(i,j,w,k,'對應',k==='校本字形'?'NK2028 校錄、字表':'小韻表、字表',
   k==='校本字形'?`校錄作「${z}」，本表作「${w}」。`:`小韻表作「${z}」，字表首字作「${w}」。`,{nk:k==='校本字形'?z:''});
 }
 for(const a of Z[z]||[])personal(a);
 if(!groups.size)for(const [origin,a]of bookHeads.get(z)||[]){
  const [i,w,k,v,s,n,,,,,meta]=a;
  add(i,1,w,k,v,s,n,{...meta,via:''},origin);
 }
 if(!groups.size)for(const a of W.extra[z]||[])add(...a);
 return {list:[...groups.values()],nsounds:new Set([...groups.keys()].map(i=>toneRow(i)[0])).size};
}
let state={tokens:[],index:0,z:'',list:[],i:'',j:null,nsounds:0};
const displayTokens=tokens=>tokens.map(z=>z===special?'\ue000':z).join('');
// 逐位選讀。字形歸併只用來查詞，輸出讀音一律回到實際字次。
// A numeric reading key is 1000 * 小韻次序 + 字次序. Book supplements retain b-keys.
const entryKey=p=>Q[p.i]?p.i:(+p.i)*1000+Number(p.j);
// 一個字次可供幾個字借音。短釋須同時對上查詢字形和字次，不能借用定位字的義項。
const readingSense=p=>W.senses[p.z]?.[entryKey(p)]||'';
const groupSense=paths=>unique(paths.map(readingSense)).join('、');
const senseOf=p=>p.m.use?.word||(!p.m.proxy&&p.v!=='擬讀'?W.labels[entryKey(p)]:'')||
 modernOf(p)[3]||p.m.sense||'';
const dictCache=new Map();
function profile(z){
 if(dictCache.has(z))return dictCache.get(z);
 const item=lookup(z),paths=item.list.flatMap(g=>g.paths);
 const result={...item,z,paths,norm:W.norm[z]||z};
 if(dictCache.size>=24000)dictCache.clear();
 dictCache.set(z,result);
 return result;
}
const normalizeWord=word=>arr(word).map(t=>W.norm[t]||t).join('');
const isHanChar=c=>/[\p{Unified_Ideograph}\u3007\uf900-\ufaff\u{2f800}-\u{2fa1f}\u{30000}-\u{3347f}]/u.test(c);
const isSelector=c=>/[\ufe00-\ufe0f\u{e0100}-\u{e01ef}]/u.test(c);
const seqStart=new Set(notation.map(x=>arr(x)[0]));
function scanText(text){
 let rows=[],leading='',end=0;
 for(let n=0;n<text.length;){
  const start=n;
  let z=String.fromCodePoint(text.codePointAt(n)),glyph=z,k=z.length;
  if(z==='U'||z==='u'||z==='0'){
   const m=/^(?:U\+|0x)([a-f\d]{4,6})\b/i.exec(text.slice(n,n+9));
   if(m){
    const cp=parseInt(m[1],16);
    if(cp<=0x10ffff&&isHanChar(String.fromCodePoint(cp))){glyph=z=String.fromCodePoint(cp);k=m[0].length}
   }
  }
  if(seqStart.has(z)||z==='\ue000'){
   const seq=notation.find(o=>text.startsWith(o,n));
   if(seq){glyph=z=named(seq);k=seq.length}
   else if(z==='\ue000')glyph=z=special;
  }
  n+=k;
  // Fold Unicode compatibility Han only for lookup, preserving the original in exports.
  if(/^[\uf900-\ufaff\u{2f800}-\u{2fa1f}]$/u.test(z)&&!raw.has(z)&&!M[z])z=z.normalize('NFC');
  if(z==='々'&&rows.length&&start===end)z=rows[rows.length-1].z;
  else if(z!==special&&!isHanChar(z)&&!raw.has(z)&&!M[z])continue;
  if(n<text.length){
   const s=String.fromCodePoint(text.codePointAt(n));
   if(isSelector(s)){glyph+=s;n+=s.length}
  }
  if(rows.length)rows[rows.length-1].after=text.slice(end,start);
  else leading=text.slice(0,start);
  const ref=profile(z);
  rows.push({z,glyph,start,end:n,norm:ref.norm,ref,after:'',auto:null,choice:null,cue:null});
  end=n;
 }
 if(rows.length)rows[rows.length-1].after=text.slice(end);
 else leading=text;
 return {text,leading,rows};
}
const tokenize=s=>scanText(s).rows.map(r=>r.z);
let termIndex=null;
function termKeys(){
 if(termIndex)return termIndex;
 termIndex=new Map();
 for(const [z,terms]of Object.entries(T))for(const [word,pos,i,w]of terms){
  const p=profile(z).paths.find(p=>p.i===i&&p.w===w);
  if(p)push(termIndex,normalizeWord(word),[pos,entryKey(p),word,z]);
 }
 return termIndex;
}
function findKey(ref,key){
 if(key==null)return;
 const exact=ref.paths.find(p=>entryKey(p)===key);
 if(exact||typeof key!=='number')return exact;
 // Equivalent written forms may have distinct entries in one 小韻. Never import a reading from a different group.
 const same=ref.list.find(g=>Number(g.i)===Math.floor(key/1000));
 return same?.paths.length===1?same.paths[0]:undefined;
}
function prefer(row){
 const ref=row.ref;
 return findKey(ref,W.pref[row.norm])||ref.paths[0]||null;
}
// 「認為｜孩子們」「稱為｜世界第一」中的動詞已完整，不能讓右側較長的
// 「為孩子們」「為世界」反過來改讀。只保護已命中詞例的字位，不據單字推音。
const weiVerbs=new Set('认为 以为 成为 作为 视为 称为 改为 转为 设为 列为 评为 译为 变为 判为 化为 定为 誉为 写为 称之为 被誉为'.split(' '));
function readRun(rows,left,right){
 if(right-left===1)return;
 const n=right-left,terms=termKeys(),score=new Float64Array(n+1),words=new Array(n),chosen=new Array(n),ends=new Int32Array(n);
 // Work backwards within an uninterrupted run of Han characters. A word boundary can
 // suppress false matches such as 長長 spanning 行長 / 長大.
 for(let f=n-1;f>=0;f--){
  let s='',literal='',list=null;
  score[f]=score[f+1];ends[f]=f+1;
  for(let g=f;g<Math.min(f+W.limit,n);g++){
   const r=rows[left+g];s+=r.norm;literal+=r.z;
   if(g===f)continue;
   // 疑字或專名只提示校讀，不參與斷詞、換字或選音。重疊時保留較完整的一條。
   const hint=W.cautions[s];
   if(hint){
    const [pos,kind,why,source,edits]=hint,row=rows[left+f+pos];
    if(!row.caution||row.caution.size<g-f+1){
     const edit=row.glyph===row.z?edits?.[row.z]:null;
     row.caution={kind,why,source,edit,text:literal,size:g-f+1};
    }
   }
   // 「可以｜為你」「工作｜為我們」的左詞已完整，避開跨界的動詞。
   if(f&&((s==='以为'&&rows[left+f-1].norm==='可')||
          (s==='作为'&&'工合创'.includes(rows[left+f-1].norm))))break;
   // 「十里鋪｜設伏」保留驛鋪名。里程後的「鋪設管道」仍是動詞。
   if(s==='铺设'&&f>=2&&g+1<n&&'伏卡岗'.includes(rows[left+g+1].norm)&&
      rows[left+f-1].norm==='里'&&W.fixed[rows[left+f-2].norm+'里铺'])break;
   // 「一支｜行軍隊伍」的量詞不能和後面的動詞連成銀行的「支行」。
   if(s==='支行'&&f&&g+1<n&&'一二三四五六七八九十两几每这那各'.includes(rows[left+f-1].norm)&&
      '军进动走驶'.includes(rows[left+g+1].norm))break;
   // 「回家後｜調高音量」不取「後調某地」的調任義。
   if(s==='后调'&&g+1<n&&'高低整节和试制'.includes(rows[left+g+1].norm))break;
   const key=Object.hasOwn(W.lex,s)?W.lex[s]:null;
   const fixed=Object.hasOwn(W.fixed,s)?W.fixed[s]:null,known=terms.get(s);
   if(!fixed&&!known&&key===null)continue;
   const length=g+1-f,weight=Array.isArray(key)?key[0]:(key||0);
   const title=fixed?.some(v=>W.notes[v[2]][1]);
   const gain=(length-1)*9+(length>=3?3:0)+weight*.55+(title?19:fixed?8:known?8:0);
   const item={f,g:g+1,length,literal,fixed,known,key,title};
   if(fixed||known||Array.isArray(key))(list??=[]).push(item);
   if(score[g+1]+gain>=score[f]){score[f]=score[g+1]+gain;ends[f]=g+1;chosen[f]=item}
  }
  words[f]=list;
 }
 const align=new Int32Array(n),inside=new Uint8Array(n),owner=new Array(n);
 for(let pos=0;pos<n;pos=ends[pos])if(chosen[pos]){
  align[pos]=chosen[pos].g;
  inside.fill(1,pos+1,chosen[pos].g);
  owner.fill(chosen[pos],pos,chosen[pos].g);
 }
 const dictionary=new Array(n);
 for(let pos=0;pos<n;pos++){
  if(!words[pos])continue;
  for(const w of words[pos]){
   const whole=align[w.f]===w.g;
   // 避開「伯樂｜音樂」中跨越詞界的「樂音」，保留詞內有效的短例。
   if(!whole&&w.length===2&&inside[w.f]){
    if(align[w.f+1])continue;
    // 「校長｜發」已取職位義，不能再用「長髮」的另一半把「发」讀成頭髮。
    const leftWord=owner[w.f];
    const anchor=leftWord.fixed?.find(([k])=>leftWord.f+k===w.f);
    if(anchor&&w.fixed?.some(([k,key])=>k===0&&key!==anchor[1]))continue;
   }
   // 「執行｜長髮」「看店｜鋪床」兩段都有明確字義。三字短例不可只取
   // 相鄰詞的第一個字，將其中一段拆散，例如誤取「執行長」或「看店鋪」。
   if(!whole&&w.length===3){
    const first=owner[w.f],last=owner[w.g-1];
    if(first?.f===w.f&&first.g===w.g-1&&first.fixed&&last?.fixed?.some(([n])=>n===0))continue;
   }
   const bonus=w.f===0&&w.g===n?5:whole?4:0;
   const apply=(k,code,base,mode,note=0,other='')=>{
    const row=rows[left+pos+k];
    if(!k&&row.norm==='为'&&row.cue?.mode==='fixed'&&row.cue.from<left+pos){
     const start=row.cue.from-left;
     const verb=normalizeWord(row.cue.text).slice(0,pos-start+1);
     if(weiVerbs.has(verb))return;
    }
    const p=findKey(other?profile(other):row.ref,code);
    if(!p)return;
    const exact=entryKey(p)===code;
    if(!exact&&(mode==='word'||row.z==='發'||row.z==='髮'||row.z==='鍾'||row.z==='鐘'||row.z==='雲'||row.z==='裡'))return;
    // 同層先取較完整的詞例，避免「教學生」蓋過「教學生涯」。
    // 任何長度的詞典詞形都不能蓋過有字條或義項的短例。
    const rank=base+w.length*(mode==='word'?3:7)+bonus+(exact?1:0)+(note&&W.notes[note][1]?2:0);
    const cue={p,mode,rank,note,other,position:k,text:w.literal,from:left+pos,to:left+w.g};
    if(mode==='word'){
     const prior=dictionary[pos+k];
     if(!prior||prior.rank<rank)dictionary[pos+k]=cue;
     return;
    }
    if(row.cue&&row.cue.rank>=rank)return;
    row.cue=cue;
    row.auto=p;
   };
   if(w.fixed)for(const [k,code,note,other]of w.fixed)apply(k,code,57,'fixed',note,other);
   if(w.known)for(const [k,code,text,z]of w.known)apply(k,code,(text===w.literal&&z===rows[left+pos+k].z)?55:53,'term');
   // 長詞可能只註明一處。可由同一詞的首部或尾部補齊其他字次，
   // 但不可把兩個詞的首尾拼成新詞。
   const outer=owner[pos];
   const within=outer&&(outer.fixed||outer.known)&&w.g<=outer.g&&(w.f===outer.f||w.g===outer.g);
   // 「應盡」只註明「應」。若末字沒有被選讀，容許它另起一個完整的
   // 高權重詞，如「盡量」「盡快」。不拆散右邊已經配好的詞。
   const tail=outer?.g===pos+1&&outer.f<pos&&outer.fixed&&Array.isArray(w.key)&&w.key[0]>=8&&
     !outer.fixed.some(([k])=>outer.f+k===pos)&&
     (align[pos+1]===w.g||owner.slice(pos+1,w.g).every(x=>!x));
   if((whole||within||tail||(w.f===0&&w.g===n))&&Array.isArray(w.key)){
    for(let j=1;j<w.key.length;j+=2)apply(w.key[j],w.key[j+1],15,'word');
   }
  }
 }
 for(let j=0;j<n;j++){
  const d=dictionary[j];
  if(!d)continue;
  const row=rows[left+j],c=row.cue;
  // 有明確義項時不得易讀。字次相同且整詞有據時，保留較完整的出處。
  if(c&&(c.other||c.p!==d.p||c.from<d.from||c.to>d.to||c.to-c.from>=d.to-d.from))continue;
  if(c&&W.notes[c.note]?.[2]&&!W.notes[c.note][1])d.note=c.note;
  row.cue=d;row.auto=d.p;
 }
}
// 對聯、跨分句的用典。只在編定句讀的位置接受標點，保留原文的行款。
const spansByFirst=new Map();
for(const [word,gaps]of Object.entries(W.spans||{})){
 const seq=arr(word);
 push(spansByFirst,seq[0],{seq,word,gaps});
}
function readAcross(rows){
 for(let start=0;start<rows.length;start++){
  const options=spansByFirst.get(rows[start].norm);if(!options)continue;
  for(const {seq,word,gaps}of options){
   const end=start+seq.length;
   if(end>rows.length)continue;
   let ok=true;
   for(let j=0;j<seq.length;j++){
    const row=rows[start+j];
    if(row.norm!==seq[j]){ok=false;break}
    if(j+1<seq.length&&row.after&&!(gaps.includes(j+1)?/^[ \t\u3000，、。；：！？,.!?:;\r\n]{1,8}$/u:/^[ \u3000\t]{1,3}$/u).test(row.after)){ok=false;break}
   }
   if(!ok)continue;
   const text=rows.slice(start,end).map((r,j)=>r.glyph+(j+1<seq.length?r.after.replace(/\s+/gu,' '):'')).join('');
   for(const [k,code,note,other] of W.fixed[word]){
    const row=rows[start+k],p=findKey(other?profile(other):row.ref,code);
    const rank=seq.length*7+100;
    if(!p||row.cue?.rank>rank)continue;
    row.cue={p,mode:'fixed',rank,note,other:other||'',text,from:start,to:end};
    row.auto=p;
   }
  }
 }
}

// 數量和上下文規則沿用已核詞例的字條及出處，顯示及匯出仍取原句。
function matchExample(row,example,from,to,text,mode='count',position=to-from-1){
 const mark=W.fixed[example]?.find(([pos])=>arr(example)[pos]===row.norm);
 if(!mark)return;
 const [,code,note]=mark,p=findKey(row.ref,code);
 if(!p||entryKey(p)!==code)return;
 row.cue={mode,p,note,text,from,to,position};
 row.auto=p;
}
// 賓語前可插入人名、番號或地名。單位名還須有調往的方向或任職動作。
const dispatch=/^\p{Script=Han}{1,7}?(?:所部|部队|兵马|援军|大军|军团|军)(?=进攻|出击|驰援|增援|驻守|出征|迎战|阻击|进驻|围攻|攻打|前往|北上|南下|入城|回防)/u;
const transfer=/^\p{Script=Han}{1,6}?(?:分局|支行|分部|分校|分厂|办事处|总局|分公司|分院|总站)/u;
const military=/(?:攻克|攻陷|城破|战败|兵败|围城|劝降|招降|被俘|俘获|擒获|俘虏|战俘|守军|守将|叛军)[\p{Script=Han}，,]{0,14}(?:他们|他|众人)$/u;
const troops=/(?:敌军|守军|敌将|守将|将士|俘虏|战俘|叛军)(?:在?被(?:包围|俘|围)后?|战败后)?$/u;
const refusal=/(?:仍然|依然|仍|始终|坚决|迟迟|誓死|宁死|死也)?不降$/u;
function readContext({rows,text}){
 for(let k=0;k<rows.length;k++){
  const row=rows[k];
  // 有明確的短詞就不借用周圍的話題。「圜丘」「蔓菁」各循其本義。
  if(!row.cue&&(row.norm==='圜'||row.norm==='蔓')){
   const near=normalizeWord(text.slice(Math.max(0,row.start-24),row.start));
   if(row.norm==='圜'&&/(?:韩国|南韩)[\p{Script=Han}，,]{0,8}币[\p{Script=Han}，,]{0,8}[「“"]?$/u.test(near))
    matchExample(row,'每圜',k,k+1,row.glyph,'context');
   if(row.norm==='蔓'&&rows[k+1]?.norm!=='菁'&&/(?:植物|植株|藤本|南瓜|丝瓜|葡萄)\p{Script=Han}{0,9}$/u.test(near))
    matchExample(row,'蔓卷',k,k+1,row.glyph,'context');
  }
  if(row.norm==='调'&&!row.cue){
   const after=normalizeWord(text.slice(row.end,row.end+18));
   const unit=dispatch.exec(after)?.[0],dest=unit||transfer.exec(after)?.[0];
   if(dest&&(unit||/^[到往至入回]/u.test(dest)||/^(?:任职|工作|担任|上班|报到|挂职)/u.test(after.slice(dest.length)))){
    const to=k+1+arr(dest).length;
    if(to<=rows.length)matchExample(row,unit?'调军':'调任',k,to,text.slice(row.start,rows[to-1].end),'context',0);
   }
  }
  if(row.norm!=='降'||row.cue?.mode!=='word'||normalizeWord(row.cue.text)!=='不降')continue;
  // 「不降價」「氣溫不降」不取投降義。只接受同句的交戰、勸降、俘獲語境。
  if(k+1<rows.length&&!/[，,。！？!?；;：:\n]/u.test(row.after))continue;
  const before=normalizeWord(text.slice(Math.max(0,row.end-48),row.end));
  const ending=refusal.exec(before);
  if(!ending)continue;
  const subject=before.slice(0,ending.index);
  const battle=troops.exec(subject)||military.exec(subject);
  if(battle){
   const from=k+1-arr(before.slice(battle.index).replace(/[，,]/gu,'')).length;
   if(from>=0)matchExample(row,'拒降',from,k+1,text.slice(rows[from].start,row.end),'context');
  }
 }
}
// 數字不併入漢字串。「第 12 行」等用量詞例的字次，保留原數字作為選讀依據。
// 不跨過標點、換行或英數代號，也不把「一行人」「五行」「只要」拆開。
const countedWords={行:'一行字',只:'一只',卷:'第二卷',重:'第一重',种:'一种',幢:'一幢',假:'两天假'};
function readCounts({rows,leading,text:original}){
 const space=s=>/^[ \t\u3000]{0,3}$/u.test(s);
 for(let k=0;k<rows.length;k++){
  const row=rows[k],z=row.norm,example=countedWords[z];
  // 有量值和長度單位才拆開職銜讀法，如「全線總長 12 公里」。
  if(z==='长'&&rows[k-1]?.norm==='总'&&space(rows[k-1].after)){
   const m=/^[ \t\u3000]*(?:是|為|为|約|约|達|达)?[ \t\u3000]*[0-9０-９一二三四五六七八九十百千万萬两兩零〇]{1,12}(?:[.．點点][0-9０-９一二三四五六七八九零〇]{1,4})?[ \t\u3000]*(?:公里|英里|千米|公尺|公分|毫米|厘米|米|丈|尺|里|km\b|m\b)/iu.exec(original.slice(row.end,row.end+32));
   if(m)matchExample(row,'总长度',k-1,k+1,original.slice(rows[k-1].start,row.end)+m[0]);
   continue;
  }
  if(!example||row.ref.nsounds<2)continue;
  const days=z==='假'&&rows[k-1]?.norm==='天'&&space(rows[k-1].after);
  if(z==='假'&&!days)continue;
  let from=k-(days?1:0),suffix='';
  const gap=from?rows[from-1].after:leading;
  const digits=/(?:^|[^\p{L}\p{N}_.+－-])([0-9０-９]{1,10})[ \t\u3000]{0,3}$/u.exec(gap);
  if(!digits){
   const first=from;
   while(from>0&&first-from<12&&space(rows[from-1].after)&&/^[一二三四五六七八九十百千万两零〇几]$/u.test(rows[from-1].norm))from--;
   if(from===first)continue;
  }
  const ordinal=from>0&&rows[from-1].norm==='第'&&(digits?
   /^[ \t\u3000]{0,3}[0-9０-９]+[ \t\u3000]{0,3}$/u.test(gap):space(rows[from-1].after));
  if(ordinal)from--;
  for(let i=k+1;i<Math.min(k+5,rows.length)&&space(rows[i-1].after);i++)suffix+=rows[i].norm;
  const line=z==='行'&&/^(?:字|诗|文字|文本|代码|数据|记录|空格|日志|标题|正文|内容|表格|汉字)/u.test(suffix);
  const kind=z==='种'&&/^(?:花|树|蔬菜|菜|水果|地形)/u.test(suffix);
  const building=z==='幢'&&/^(?:楼|房|大楼|大厦|建筑|公寓|别墅|顶层|坐落|身处|商业楼|办公楼|住宅)/u.test(suffix);
  if(row.cue){
   // 只容許明確的計數語境消除相鄰誤配，例如「第十五行」「兩種花」。
   const w=normalizeWord(row.cue.text);
   if(!(w==='五行'&&(ordinal||line))&&!(kind&&w.startsWith('种'))&&!(building&&w.startsWith('幢')))continue;
  }
  if(z==='行'){
   const multiple=digits||k-from>1||!['一','五'].includes(rows[k-1]?.norm);
   if(!line&&!ordinal&&!(multiple&&(!suffix||/^(?:有|是|的|中|就|即可|以内|以上|以下)/u.test(suffix))))continue;
   if(/^(?:星|业|程|李|动|人|走|为|政|军|驶)/u.test(suffix))continue;
  }
  if(z==='只'&&(/^(?:卖|售|剩|能|要|限|用|需|是|有|好|得|收|支持|提供|允许|开|到|花了|去|看)/u.test(suffix)||digits?.[1].length>3))continue;
  if(z==='卷'&&!ordinal&&!/^(?:本|书|文集|全集|小说|史书)/u.test(suffix))continue;
  if(z==='重'&&!ordinal&&!/^(?:天|门|奏|保险|验证|认证|保障|身份|身分|含义|意义|打击|关卡)/u.test(suffix))continue;
  if(z==='种'&&!kind)continue;
  if(z==='幢'&&!building)continue;
  const text=(ordinal?'第':'')+(digits?digits[1]:rows.slice(from+Number(ordinal),days?k-1:k).map(r=>r.z).join(''))+(days?'天':'')+row.z;
  matchExample(row,example,from,k+1,text);
 }
}
function annotate(text){
 const book=scanText(text),rows=book.rows;
 for(let first=0;first<rows.length;){
  let last=first+1;
  while(last<rows.length&&(!rows[last-1].after||/^[ \u3000\t]{1,3}$/u.test(rows[last-1].after)))last++;
  readRun(rows,first,last);
  first=last;
 }
 readAcross(rows);
 readContext(book);
 readCounts(book);
 let multi=0,other=0,missing=0;
 for(const row of rows){
  if(!row.auto)row.auto=prefer(row);
  row.choice=row.auto;
  if(!row.auto)missing++;
  if(row.ref.paths.length>1||row.cue?.other){multi++;if(!row.cue&&row.ref.nsounds>1)other++}
 }
 return {...book,multi,other,missing};
}
function optionsFor(row){
 let list=row.ref.paths.slice();
 if(row.cue?.other)list=[row.auto,...list.filter(p=>p.id!==row.auto.id)];
 return list;
}
function readingOf(row){return row?.choice?toneRow(row.choice.i)[0]:''}
function setReading(row,p){
 if(!p||!optionsFor(row).includes(p))return false;
 row.choice=p;return true;
}
function asText(book,withChars=false,preview=false){
 let out=preview?esc(book.leading):book.leading,join=false;
 for(const row of book.rows){
  const phon=readingOf(row),z=book.text.slice(row.start,row.end);
  if(join)out+=' ';
  const token=phon?(withChars?z+'['+phon+']':'['+phon+']'):z+'[—]';
  out+=preview?'<span>'+esc(token)+'</span>'+esc(row.after):token+row.after;
  join=!row.after;
 }
 return out;
}
function preserveChoices(before,after){
 if(!before||!before.rows.some(r=>r.choice!==r.auto))return;
 const a=before.text,b=after.text;
 let l=0,r=0;
 while(l<Math.min(a.length,b.length)&&a[l]===b[l])l++;
 while(r<Math.min(a.length,b.length)-l&&a[a.length-1-r]===b[b.length-1-r])r++;
 const changes=new Map(),anchors=new Map();
 const anchor=(rows,n)=>[rows[n-1]?.norm,rows[n+1]?.norm];
 for(let n=0;n<before.rows.length;n++){
  const r=before.rows[n];
  if(r.choice!==r.auto)anchors.set(r,anchor(before.rows,n));
 }
 for(const x of before.rows){
  if(x.choice===x.auto)continue;
  if(x.end<=l)changes.set(x.start,x);
  else if(x.start>=a.length-r)changes.set(x.start+b.length-a.length,x);
 }
 for(let n=0;n<after.rows.length;n++){
  const y=after.rows[n],x=changes.get(y.start);
  if(x?.z!==y.z||x.auto?.id!==y.auto?.id)continue;
  if(x.cue||y.cue){
   if(!x.cue||!y.cue||normalizeWord(x.cue.text)!==normalizeWord(y.cue.text))continue;
  }else if(!anchor(after.rows,n).some((z,i)=>z&&z===anchors.get(x)[i]))continue;
  setReading(y,optionsFor(y).find(p=>p.id===x.choice.id&&p.z===x.choice.z));
 }
}
// Compatibility with lexical lookups in the evidence archive.
function contextual(tokens,index,list){
 const row=annotate(displayTokens(tokens)).rows[index];
 if(!row?.cue)return;
 const p=row.cue.p;
 const q=list.find(a=>a.i===p.i);
 return q?{i:p.i,j:q.paths.find(t=>t.id===p.id)?.j||q.paths[0].j,text:row.cue.text}:undefined;
}


// Keep navigation responsive during a fast scan through a word. WebKit limits rapid history changes.
let historyTimer, recentChanges=[];
function updateLocation(hash,useReplace){
 clearTimeout(historyTimer);
 if(hash===location.hash)return;
 const now=Date.now();recentChanges=recentChanges.filter(time=>now-time<31000);
 if(recentChanges.length>=72){
  historyTimer=setTimeout(()=>{updateLocation(hash,useReplace);if(book)saveReader()},Math.max(380,recentChanges[0]+31050-now));
  return;
 }
 try{
  history[useReplace?'replaceState':'pushState'](null,'',hash||location.href.split('#')[0]);
  recentChanges.push(now);
 }catch(_){if(location.hash!==hash)location.hash=hash}
}
// Browsing short entries and returning to a passage share a single search field.
// The URL holds an opaque page id. No typed passage is sent to a server.
const visits=new Map();
let book=null,bookId='',readerPage=0,backTo='',lastVisit=0,activePick=-1;
const pageSize=240;
function singleLine(b){return b.rows.length<=5&&!b.leading&&!b.rows.some(r=>r.after)}
function rawText(){return book?.text??displayTokens(state.tokens)}
function activeReader(){return !!book&&!$('reader').hidden}
// Save the active reading with this browser history entry, including only
// explicit changes. A reload in the same tab restores this text and its page.
let saveTask=0;
function saveReader(){
 clearTimeout(saveTask);
 if(!book||!bookId||location.hash!=='#read/'+bookId)return;
 const changes=[];
 book.rows.forEach((r,k)=>{if(r.choice&&r.choice!==r.auto)changes.push([k,r.choice.z,r.choice.i,r.choice.j])});
 const saved={id:bookId,text:book.text,changes,index:state.index,page:readerPage,y:window.scrollY};
 const old=history.state?.saved;
 if(old&&old.id===saved.id&&old.text===saved.text&&old.page===saved.page&&old.index===saved.index&&old.y===saved.y&&JSON.stringify(old.changes)===JSON.stringify(changes))return;
 const now=Date.now();
 recentChanges=recentChanges.filter(t=>now-t<31000);
 if(recentChanges.length>=72){
  saveTask=setTimeout(saveReader,Math.max(400,recentChanges[0]+31050-now));return;
 }
 try{history.replaceState({saved},'');recentChanges.push(now)}catch(_){}
}
function loadReader(id){
 const saved=history.state?.saved;
 if(!saved||saved.id!==id||typeof saved.text!=='string'||!Array.isArray(saved.changes))return;
 const b=annotate(saved.text);
 if(!b.rows.length)return;
 for(const tuple of saved.changes){
  if(!Array.isArray(tuple))continue;
  const [k,z,i,j]=tuple,r=b.rows[k];
  if(!Number.isSafeInteger(k)||!r)continue;
  setReading(r,optionsFor(r).find(p=>p.z===z&&p.i===i&&p.j===j));
 }
 const safe=num=>Number.isSafeInteger(num)&&num>=0?num:0;
 return {book:b,index:safe(saved.index),page:safe(saved.page),y:Math.max(0,Number(saved.y)||0)};
}

function rememberReader(){
 if(!book||!bookId)return;
 let v=visits.get(bookId);
 if(!v||v.book!==book){v={book};visits.set(bookId,v)}
 Object.assign(v,{index:state.index,page:readerPage,y:window.scrollY});
 clearTimeout(saveTask);saveTask=setTimeout(saveReader,420);
 while(visits.size>18)visits.delete(visits.keys().next().value);
}
function backButton(){
 const on=backTo&&visits.has(backTo)&&!book;
 $('backToText').hidden=!on;
 if(on)$('backName').textContent=count(visits.get(backTo).book.rows.length)+' 字';
}
function readerVisit(b,index=0,replace=false,restore='',page=0,scroll=0){
 if(dlg.open)dlg.close();
 cancelLive();paletteOpen(false);leaveArchive();
 if(book&&book!==b&&!replace)rememberReader();
 const id=restore||(replace&&bookId?bookId:(Date.now().toString(36)+'-'+(++lastVisit)));
 bookId=id;book=b;backTo='';activePick=-1;readerPage=page;
 const k=Math.max(0,Math.min(index,b.rows.length-1));
 state={tokens:b.rows.map(r=>r.z),index:k,z:b.rows[k]?.z||'',list:[],i:'',j:'',visible:[]};
 if(!restore)updateLocation('#read/'+id,replace);
 layout('passage',b.text);
 document.body.classList.toggle('short',singleLine(b));
 document.title='逐字注音 · 中古漢語';
 $('results').hidden=true;$('results').replaceChildren();
 renderReader();
 if(singleLine(b))inlineEntry(k);
 $('announce').textContent=passageStatus();
 finishNavigation(scroll);
 rememberReader();if(!restore&&(!typingNow||!replace||!history.state?.saved))saveReader();
}
function resumeReader(id,viaBack=false){
 const v=visits.get(id)||loadReader(id);if(!v)return false;
 if(viaBack)updateLocation('#read/'+id,false);
 readerVisit(v.book,v.index,false,id,v.page,v.y);
 if(viaBack)saveReader();
 return true;
}
function go(tokens,index=0,i='',j='',useReplace=false){
 if(!archiveNode.hidden)rememberY();
 if(dlg.open)dlg.close();
 if(tokens.length>1){
  const text=displayTokens(tokens);
  let b=book&&text===displayTokens(state.tokens)?book:annotate(text);
  const row=b.rows[index];
  if(row&&i){const p=optionsFor(row).find(p=>p.i===i&&(!j||eq(p.j,j)));if(p)row.choice=p}
  readerVisit(b,index,useReplace);return;
 }
 rememberReader();
 if(book&&tokens.length&&!typingNow)backTo=bookId;
 if(!tokens.length||typingNow)backTo='';
 const sep=encodeURIComponent(tokens.join(''));
 const hash=tokens.length?'#'+sep+'/'+index+(i?'/'+i+(j?'/'+j:''):''):'';
 updateLocation(hash,useReplace);
 show({tokens,index,i,j});
}
function locationQuery(){
 let [txt='',idx='',i='',j='']=location.hash.slice(1).split('/');
 try{txt=decodeURIComponent(txt)}catch(_){txt=''}
 const tokens=tokenize(txt),index=Math.min(Math.max(0,parseInt(idx,10)||0),Math.max(0,tokens.length-1));
 if(!Object.hasOwn(Q,i)&&(!/^[1-9]\d{0,3}$/.test(i)||!Object.hasOwn(I,i)))i='';
 if(!i||!/^\d{1,3}$/.test(j)||!at(i,j))j='';
 return {tokens,index,i,j,txt};
}
function resizeField(){
 const el=$('q');if(!el.clientWidth)return;
 const scroll=el.scrollTop;
 const max=Math.max(85,Math.min(172,Math.round(window.innerHeight*.21)));
 el.style.height='1px';
 const height=el.scrollHeight;
 el.style.height=Math.min(max,Math.max(28,height))+'px';
 el.style.overflowY=height>max?'auto':'hidden';el.scrollTop=scroll;
}
function layout(kind,text=''){
 const home=kind==='home',archive=kind==='archive',reading=kind==='passage';
 document.body.classList.toggle('home',home);
 document.body.classList.toggle('passage',reading);
 document.body.classList.remove('short');
 $('welcome').hidden=!home;$('examples').hidden=!home;
 $('queryHint').hidden=true;
 if(home&&!currentSamples)drawExamples();
 $('reader').hidden=!reading;
 if(!reading){$('reader').replaceChildren();book=null;bookId='';activePick=-1}
 $('results').hidden=home||archive||reading;
 if($('q').value!==text&&!typingNow)$('q').value=text;
 syncQuery();backButton();resizeField();
}
function finishNavigation(y=0){
 if(!typingNow)releaseFocus();
 if(!typingNow||window.scrollY>150)window.scrollTo(0,y);
 fitText();
}
function releaseFocus(){
 const el=document.activeElement;
 if(el&&el!==document.body&&el!==document.documentElement)el.blur();
}
let typingNow=false;
function show(query=null,route=location.hash){
 cancelLive();livePreview=false;paletteOpen(false);
 if(!query&&(route==='#archive'||route.startsWith('#archive/'))){
  if(book){rememberReader();backTo=bookId}
  layout('archive');enterArchive(route);return
 }
 if(!query&&location.hash.startsWith('#read/')){
  if(resumeReader(location.hash.split('/')[1]))return;
  updateLocation('',true);query={tokens:[],index:0};
 }
 leaveArchive();
 const {tokens,index,i,j,txt}=query||locationQuery();
 if(tokens.length>1){
  const b=annotate(txt||displayTokens(tokens)),row=b.rows[index];
  if(row&&i){const p=optionsFor(row).find(p=>p.i===i&&(!j||eq(p.j,j)));if(p)row.choice=p}
  readerVisit(b,index,true);return;
 }
 if(book&&!backTo&&tokens.length&&!typingNow)backTo=bookId;
 const z=tokens[index]||'',home=!z;
 if(home)backTo='';
 const group=home?{list:[],nsounds:0}:lookup(z);
 const selected=group.list.find(q=>q.i===i)||group.list[0];
 state={...group,tokens,index,z,i:selected?.i||'',j:selected?.i===i?j:'',visible:[]};
 layout(home?'home':'single',displayTokens(tokens));
 $('results').innerHTML=home?'':render(selected);
 document.title=(home?'':z+(selected?' ['+selected.a.ipa+']':'')+' · ')+'中古漢語';
 $('announce').textContent=home?'中古漢語':selected?[z,selected.a.ipa,groupSense(selected.paths),state.nsounds+' 種讀音。'].filter(Boolean).join('，'):'未找到讀音。';
 finishNavigation();
}


function senseTag(label,seen){
 const again=seen.has(label)&&!label.includes('未詳');
 seen.add(label);
 return esc(label)+(again?'<small>又讀</small>':'');
}
function rhymeList(sel,list=state.list){
 if(list.length<2)return '';
 const seen=new Set();
 return `<nav class="readlist ${list.length>2?'many':''}" aria-label="切換中古讀音">${list.map(({i,paths,a})=>{
  // 同一小韻可以收幾個字形。換讀時保留各條的義項，異讀也不退回切語。
  return `<button type="button" data-read="${i}" aria-pressed="${sel===i}">${ipa(a.ipa)}<span class="read-sense">${senseTag(groupSense(paths),seen)}</span></button>`;
 }).join('')}</nav>`;
}
function properties(a){
 const d=`${a.degree}等${a.hu}口${a.group?' · 重紐 '+a.group:''}`;
 const fn=a.final.slice(0,1)+a.final.slice(1).replace(/[一二三四開合AB]/g,'');
 return `<dl class="features" aria-label="音韻地位">
 <div><dt>${a.f?'反切':'直音'}</dt><dd>${esc(cut(a.i))}</dd></div>
 <div><dt>聲母</dt><dd>${esc(a.initial)}${ipa(a.c)}</dd></div>
 <div><dt>韻母</dt><dd>${esc(fn)}${ipa(a.v)}<small>（${esc(d)}）</small></dd></div>
 <div><dt>聲調</dt><dd>${a.tone}聲${ipa(a.mark)}</dd></div>
 </dl>`;
}
function hero(group){
 const {a,paths}=group;
 const hint=paths.every(p=>p.v==='擬讀')?'借音擬讀':paths.every(p=>p.v==='待核')?'對應待核':paths.every(p=>p.m.indexOnly)?'反切索引':'';
 return `<div class="hero"><div class="primary"><h1 id="glyph">${fontGlyph(state.z)}</h1>
 <div class="phoneme"><div class="keynote">中古擬音${hint?'<span class="caution">'+hint+'</span>':''}</div>
 <div class="pron"><h2 id="ipa" style="--length:${arr(a.ipa).length+2}">${ipa(a.ipa)}</h2>
 <button type="button" class="copy" data-copy title="複製帶調音標" aria-label="複製中古音標">${icon('copy')}</button></div>
 ${Q[a.i]?`<button class="rhymelink" type="button" data-book>${paths.every(p=>p.v==='擬讀')?'所借補讀':'字書補讀'}<span>${esc(cut(a.i))}</span>${icon('right')}</button>`:`<button class="rhymelink" type="button" data-rhyme="${a.i}">${fontGlyph(a.rh)}小韻<span>第 ${a.i} 號</span>${icon('right')}</button>`}
 </div></div>${properties(a)}</div>`;
}
function pathTitle(p,plain=false){
 const via=p.m.via, z=p.z, w=head(p.i,p.j), rh=toneRow(p.i)[1];
 let parts=unique([z,via&&via!==z?via:'',...(p.m.via2||[]),w]);
 let out=parts.map(t=>(plain||t===z||(!M[t]&&!raw.has(t)&&!bookHeads.has(t)&&!H[t]&&!V[t]&&!Z[t]))?fontGlyph(t):wordBtn(t,t===w&&!Q[p.i]?p.i:'',t===w&&!Q[p.i]?p.j:''));
 if(Q[p.i])out.push(`<span class="last-rhyme">${esc(cut(p.i))}</span>`);
 else out.push(`<span class="last-rhyme">${fontGlyph(rh)}小韻</span>`);
 return out.join(`<span class="arrow">${icon('arrow')}</span>`);
}
function pageLink(i){
 return I[i][1].split('/').map((x,n,all)=>lex(links.yt+'cio/'+x.replace('_','/')+'/','書影'+(all.length===1?'':sections[n]))).join('');
}
function modern(p){
 const [py,jy,k,,,,,,,info={}]=modernOf(p);
 const hint=p.m.modernLabel||({'音類推配':'音類推配','單讀參照':'單讀參照','辭書音對照':'辭書對照','異體參照':'異體參照','校字參照':'校字參照','字書切語':'字書對讀','同義參照':'同義參照','同訓參照':'同訓參照','字書又切':'字書又切'})[k];
 const col=(side,v,lang,key)=>{
  const [,w]=info[key]||[];
  let mark=w&&w!==p.z?'參照「'+w+'」':key==='rc'&&info.co?'同義參照':'';
  if(!v||mark===hint)mark='';
  return `<div><span>${side}</span><b lang="${lang}">${esc(v||'未詳')}${mark?'<i lang="zh-Hant">'+esc(mark)+'</i>':''}</b></div>`;
 };
 return `<div class="modern" aria-label="本條今音參考"${hint?' title="'+hint+'，詳見核對依據"':''}>
 ${col(info.tw?'臺灣國語':'普通話',py,'zh-Latn','rp')}
 ${col('粵語',jy,'yue-Latn','rc')}
 ${hint?`<small>${hint}</small>`:''}
 </div>`;
}
function glossBlock(p){
 if(p.m.proxy||Q[p.i])return '';
 const w=head(p.i,p.j), g=fullGloss(p.i,p.j);
 const l=arr(g);
 let short=l.length<=91?g:l.slice(0,84).join('')+'…';
 let title=(p.v!=='收字'&&p.w!==p.z&&p.k!=='校本字形'&&p.k!=='字頭校正')?`<span class="glosslabel">${fontGlyph(w)}條 </span>`:'';
 return `<div class="quote">${title}${textGlyphs(short||'本條未另列釋文。')}${short!==g?` <button type="button" class="text-action" data-full="${p.id}">展開</button>`:''}</div>`;
}
function evidence(p,k){
 const r=modernOf(p), sense=p.m.use?.word||r[3]||p.m.sense||'';
 const rare=F[p.w]?(named(p.w)===special?'「整」的俗字。依校錄以「𱡘」在上、「正」在下組字。':'原字表用組字式，按校錄顯示為「'+fontGlyph(p.w)+'」（U+'+code(named(p.w))+'）。'):'';
 const note=shortNote(rec(p.i,p.j).note||p.n);
 const detail=p.m.use?shortNote(p.m.use.why):(p.v==='收字'&&p.n.startsWith('「')&&note)?note.replace(/^「.」見第 .+? 字。/u,''):note;
 const entryKey=p.j+'';
 const cite=Q[p.i]?(p.v==='擬讀'?'所借字的切語':'據字書切語'):p.m.proxy?'定位字「'+head(p.i,p.j)+'」':'《廣韻》'+titleOfRhyme(p.i)+'韻';
 const kind=p.m.use?p.m.use.cat:tagFor(p);
 return `<article class="evidence" id="entry-${p.id}" data-entry="${p.id}">
 <div class="ev-head"><div class="sequence">${pathTitle(p)}</div>
 <span class="grade ${p.v==='擬讀'||p.v==='待核'?'attention':''}">${esc(kind)}</span>
 ${sense&&!/^(別讀|又讀|古直音|義未詳)$/u.test(sense)?`<span class="sense">${esc(sense)}</span>`:''}</div>
 ${detail?`<p class="clue">${esc(detail)}</p>`:''}
 ${rare?`<p class="clue">${rare}</p>`:''}
 ${glossBlock(p)}
 ${modern(p)}
 <div class="ev-links"><span class="${p.m.proxy?'locator':''}">${esc(cite)}${Q[p.i]?'':' · 第 '+entryKey+' 字'+(rec(p.i,p.j).record?' · 校錄':rec(p.i,p.j).variant?' · 有異文':'')}</span>
 <button type="button" class="text-action" data-proof="${k}">${p.m.use?'今用與借讀依據':'核對依據'}${icon('right')}</button>
 ${Q[p.i]?'':lex(links.yt+'dzih/'+p.id+'/','字條')+pageLink(p.i)}</div>
 </article>`;
}
function partsOfCut(i,m,kind=''){
 const a=readPlan(i),[upper,lower]=arr(m.cut||a.f);
 const caption=!Q[i]?'上下字分別取聲與韻調，與本小韻相合。':kind==='擬讀'?'這一切語屬所借字。':'《廣韻》未列這一組聲韻調，依字書反切補讀。';
 const one=(t,k)=>{
  const id=m.split[k],n=locate(id,t)[0],r=readPlan(id);
  return `<div><span>${k?'下字':'上字'}</span>${wordBtn(t,id,n)}<span>${k?r.section.replace(/[AB]/g,'')+'韻'+r.tone+'聲':r.initial+'母'}</span><button type="button" class="text-action" data-rhyme="${id}">第 ${id} 小韻${icon('right')}</button></div>`
 };
 return `<div class="split-cut">${one(upper,0)}${one(lower,1)}</div><p class="cut-note">${caption}</p>`
}
function cohort(i,paths){
 if(Q[i])return `<section class="cohort"><h3>反切用字</h3>${partsOfCut(i,paths[0].m,paths[0].v)}</section>`;
 const total=G[i].length, now=paths.map(p=>p.j);
 const cells=G[i].slice(0,30).map(([w,g],n)=>{
  const j=n+1;
  return hanButton(head(i,j),i,j,now.includes(j)?'same':'',`第 ${j} 字　${arr(fullGloss(i,j)).slice(0,26).join('')}`);
 });
 return `<section class="cohort"><h3>同小韻<span class="num">${total}</span></h3><div class="peers">${cells.join('')}</div>
 <button type="button" data-rhyme="${i}" class="text-action">${total>30?'全部 '+total+' 條釋義':'逐字釋義'}${icon('right')}</button></section>`;
}
function related(z){
 const variants=unique([...(charsOf(M[z])),...(V[z]||[]).map(t=>t[0])]).filter(t=>t!==z);
 const linked=unique((refs.get(z)||[]).map(r=>r[0])).filter(t=>!variants.includes(t)&&t!==z);
 const m=M[z], cp=arr(z).length===1?'U+'+code(z):'組合字形';
 const more=linked.length?`<details class="related"><summary>引用此字的大陸規範字 · ${linked.length}${icon('down')}</summary>
 <div class="peers">${linked.map(t=>hanButton(t)).join('')}</div></details>`:'';
 return `<div class="spelling"><div class="type">${esc(cp)}${m?`<span>中國大陸 · ${sections[+m[1]-1]}級字 · ${m[0].padStart(4,'0')}</span>`:''}</div>
 ${variants.length?`<div class="variants"><span>相關字形</span>${variants.map(t=>wordBtn(t)).join('')}</div>`:''}${more}</div>`;
}

function render(group){
 const {z}=state;
 if(!group)return `<section class="empty"><h1>${fontGlyph(z)}</h1><p>未找到這個字的讀音記錄</p>${related(z)}
 <button type="button" class="text-action" data-catalog aria-haspopup="dialog">查字表索引${icon('right')}</button></section>`;
 const {i,paths}=group;
 const ordered=state.j?[...paths].sort((a,b)=>Number(eq(state.j,b.j))-Number(eq(state.j,a.j))):paths;
 state.visible=ordered;
 const multi=state.list.length>1;
 return `${hero(group)}${rhymeList(i)}
 <div class="panel-row">
 <section class="proof-block" aria-labelledby="ev-title">
 <div class="row-title"><h3 id="ev-title">證據鏈${paths.length>1?'<span class="num">'+paths.length+'</span>':''}</h3>
 <button type="button" class="text-action" data-plan>擬音推導${icon('right')}</button></div>
 ${ordered.map(evidence).join('')}${reviewLink(z)}</section>
 <aside>${cohort(i,paths)}${related(z)}
 ${multi?`<p class="counts">${state.nsounds} 種帶調讀音 · ${state.list.filter(g=>!Q[g.i]).length} 個小韻${state.list.some(g=>Q[g.i])?' · '+state.list.filter(g=>Q[g.i]).length+' 條補讀':''}</p>`:''}</aside>
 </div>`;
}

function passageStatus(){
 const n=book.rows.length;
 let changed=0,pending=0;
 for(const r of book.rows){
  if(r.choice!==r.auto)changed++;
  else if(r.caution)pending++;
 }
 return [count(n)+' 字',pending?count(pending)+' 處待核':'',changed?'已調整 '+count(changed)+' 字':'',book.missing?count(book.missing)+' 字未收':''].filter(Boolean).join(' · ');
}
// 每一例記錄命中詞中的字位、各表行號、該字的實際讀音或字形。
// 同一資料庫的兩個檔案共用一欄，負行號指向另一檔。
function dictionarySources(word,position){
 const key=normalizeWord(word);
 for(const [table,size] of [[W.cross,6],[W.solo,3]]){
  const record=table[key];
  if(!record)continue;
  for(let at=0;at<record.length;at+=size){
   if(record[at]!==position)continue;
   const values=W.attestations[record[at+size-1]],out=[];
   for(let n=0;n<values.length;n++){
    const line=record[at+n+1];
    if(!line)continue;
    const id=line>0?n:n===2?4:5;
    const [label,file]=W.refs[id];
    out.push({label,url:file+'#L'+Math.abs(line),file:file.split('/').pop(),line:Math.abs(line),value:values[n]});
   }
   return out;
  }
 }
 return [];
}
function wordSources(row){
 const c=row?.cue;
 return c?.mode==='word'&&row.choice===row.auto?dictionarySources(c.text,c.position):[];
}
function dictionaryEvidence(sources){
 if(!sources.length)return '';
 const title=sources.length>1?'詞典互校':'詞典搭配';
 const note=sources.some(v=>v.label==='OpenCC 字形')?'依詞中讀音和對應字形選條。':'依詞中讀音選條。';
 return `<section class="dict-evidence"><div><b>${title}</b><span>${note}</span></div><ul>${sources.map(s=>`<li><span>${esc(s.label)}</span><b>${esc(s.value)}</b><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.file)} · 第 ${s.line} 行" aria-label="${esc(s.label+'，'+s.file+'，第 '+s.line+' 行')}">第 ${count(s.line)} 行${icon('out')}</a></li>`).join('')}</ul></section>`;
}
function dictionaryRows(pushed){
 for(const [table,stride,mode] of [[W.cross,6,'aligned'],[W.solo,3,'solo']]){
  for(const word in table){
   const parts=arr(word),marks=W.lex[word],cites=table[word];
   for(let n=0;n<cites.length;n+=stride){
    const pos=cites[n],z=parts[pos],ref=profile(z);
    let key;
    for(let j=1;j<marks.length;j+=2)if(marks[j]===pos){key=marks[j+1];break}
    const p=findKey(ref,key),{i,j,w}=p;
    const sense=senseOf(p),tags=[mode];
    if(ref.nsounds>1)tags.push('many');
    if(ref.list.some(g=>g.i===i&&g.paths.length>1))tags.push('shared');
    const evidence=W.attestations[cites[n+stride-1]];
    pushed({z,i,j,w,p,word,pos,sense,tags,sourceZ:z,dictionary:true},
     [word,z,w,sense,cut(i),toneRow(i)[0],...evidence]);
   }
  }
 }
}


const proofModes={term:'詞例',fixed:'按義選讀',word:'詞典選讀',count:'數量搭配',context:'語境選讀'};
// 句中只給自動命中的字次加短釋。備選和手動改讀仍依各自的字條。
function cueLabel(row,p){
 const c=row.cue;
 if(!c||p!==row.auto)return '';
 const label=W.notes[c.note]?.[2];
 if(label)return label;
 // 例如「藥鋪」和「上鋪」同讀。詞典只給字音時，用命中的詞例辨讀。
 return (c.mode==='word'||c.mode==='term')&&arr(c.text).length<=5?c.text:'';
}
function positionInfo(row,source=false,proof=false){
 const cue=row.cue,p=row.choice;
 if(!p)return '字表未收';
 if(p!==row.auto)return '手動選讀';
 if(row.caution){
  const h=row.caution,ref=source&&W.sources[h.source];
  return '<b>'+esc(h.kind)+' · 「'+esc(h.text)+'」</b>'+esc(h.why)+(ref?lex(ref[1],ref[0]):'');
 }
 if(!cue)return row.ref.nsounds>1?'常用讀法 · 未見相合詞例':row.ref.paths.length>1?'首選字條':tagFor(p);
 const [reason,key]=W.notes[cue.note]||[];
 const refs=wordSources(row);
 const citation=source&&key?lex(W.sources[key][1],W.sources[key][0]):source&&!proof&&refs.length?(refs.length>1?' · 詞典互校':' · 詞典搭配'):'';
 const short=reason?.replace(/。$/u,'');
 const text=short&&normalizeWord(short)!==normalizeWord(cue.text)?esc(short):'';
 return `<b>「${esc(cue.text)}」</b>${text}${citation}`;
}
function correctionButton(row,k){
 const z=row.choice===row.auto&&row.caution?.edit;
 return z?'<button type="button" data-correct="'+k+'">改為「'+esc(z)+'」</button>':'';
}
// 校字是明確的原文編輯。另開一筆瀏覽紀錄，可返回原句，保留其他字位的手選。
function correctLetter(k){
 const row=book?.rows[k],z=row?.caution?.edit;
 if(!z||row.choice!==row.auto||book.text.slice(row.start,row.end)!==row.z)return;
 const b=annotate(book.text.slice(0,row.start)+z+book.text.slice(row.end));
 preserveChoices(book,b);
 saveReader();
 readerVisit(b,k,false,'',readerPage,window.scrollY);
 $('announce').textContent='第 '+count(k+1)+' 字已由「'+row.z+'」改為「'+z+'」';
}
function glyphInLine(row){
 if(row.glyph===special||row.glyph===row.z||row.glyph.normalize("NFC")===row.z)return fontGlyph(row.z);
 return esc(row.glyph);
}
function cellFor(row,k){
 const phon=readingOf(row),manual=row.choice!==row.auto,poly=row.ref.nsounds>1||row.cue?.other;
 const status=manual?'已調整':row.caution?.kind||(poly?'多音':'');
 const label=[`第 ${k+1} 字`,row.z,phon||'未收',status].filter(Boolean).join('，');
 const pitch=phon.match(/^(.*?)([˥˦˧˨˩]+)$/);
 const mark=phon?(pitch?esc(pitch[1])+'<span class="pitch">'+pitch[2]+'</span>':esc(phon)):'—';
 const title=row.choice?[(!manual&&(row.caution?.kind||row.cue?.text))||readingSense(row.choice),manual?'手動':poly?'選讀':'查字'].filter(Boolean).join(' · '):'字表未收';
 return `<button type="button" class="syllable${manual?' manual':''}${poly?' poly':''}${!phon?' gap':''}" data-index-char="${k}" aria-label="${esc(label)}" title="${esc(title)}" aria-pressed="${k===activePick||(activePick<0&&singleLine(book)&&state.index===k)}"><span class="han">${glyphInLine(row)}</span><span class="ipa" dir="ltr">${mark}</span></button>`;
}
function metrical(b,start,end){
 if(b.leading||start||end!==b.rows.length||end>160)return null;
 const groups=[];
 let p=0;
 for(let k=0;k<end;k++){
  const tail=b.rows[k].after;
  if(!tail&&k+1!==end)continue;
  if(!/^[，。；、？!！?：,.；;]?[ \t]*\n{0,2}$/.test(tail))return null;
  groups.push([p,k+1,tail]);p=k+1;
 }
 const width=groups[0]?.[1];
 if(groups.length<2||![4,5,6,7].includes(width)||groups.some(([a,c])=>c-a!==width))return null;
 return groups.map(([a,c,tail],k)=>{
  const chars=b.rows.slice(a,c).map((row,h)=>cellFor(row,a+h)).join('');
  const stop=tail.trim();
  const force=tail.includes('\n')||k%2===1;
  return `<span class="stanza" data-meter="${width}" style="--syllables:${width}">${chars}<span class="endmark">${esc(stop)}</span></span>${force?'<br>':''}${tail.includes('\n\n')?'<br>':''}`;
 }).join('');
}
function flowMarkup(b,start,end){
 const met=metrical(b,start,end);if(met)return met;
 let html='',prefix='',part='',cnt=0;
 function drain(){
  if(cnt)html+=cnt<=9?`<span class="clause">${part}</span>`:part;
  part='';cnt=0;
 }
 const free=t=>t.split('\n').map(str=>str?`<span class="plain">${esc(str)}</span>`:'').join('<br>');
 function before(s){
  const pair=/([「『〈《〔【（“‘〖(［{]{1,5})$/u.exec(s);
  prefix=pair?.[0]||'';
  return free(s.slice(0,s.length-prefix.length));
 }
 if(!start)html+=before(b.leading);
 for(let k=start;k<end;k++){
  const row=b.rows[k],tail=row.after;
  const close=tail.match(/^[，。．、!?！？：；…」』〉》）】〕”’〗—,.);:]{1,5}/u)?.[0]||'';
  part+=`<span class="unit">${prefix?'<span class="open-punc">'+esc(prefix)+'</span>':''}${cellFor(row,k)}${close?'<span class="punc">'+esc(close)+'</span>':''}</span>`;
  cnt++;prefix='';
  if(tail.length){
   drain();
   if(tail.length>close.length)html+=k+1===end?free(tail.slice(close.length)):before(tail.slice(close.length));
  }
 }
 drain();return html;
}
// Keep each verse on its own grid. Where a particularly wide IPA exceeds a
// column, borrow the adjoining padding, then scale only that transcription.
function fitVerse(){
 const bar=$('wordbar');if(!bar)return;
 const syllables=[...bar.querySelectorAll('.stanza .syllable .ipa')];
 for(const el of syllables){el.style.removeProperty('font-size');el.style.removeProperty('transform')}
 const sizes=syllables.map(el=>[el.parentElement.clientWidth-4,el.scrollWidth,parseFloat(getComputedStyle(el).fontSize)]);
 for(const [k,el]of syllables.entries()){
  const [l,w,s]=sizes[k];if(w<=l||l<8)continue;
  const adjusted=s*l/w;
  if(adjusted>=13){el.style.fontSize=adjusted+'px';continue}
  el.style.fontSize='13px';
  el.style.transform='scaleX('+(adjusted/13)+')';
 }
}

function pager(countPages){
 if(countPages<2)return '';
 return `<div class="read-pager"><button type="button" data-rpage="-1" ${!readerPage?'disabled':''} aria-label="上一頁">${icon('left')}</button><span>${count(readerPage+1)} / ${count(countPages)}</span><button type="button" data-rpage="1" ${readerPage>=countPages-1?'disabled':''} aria-label="下一頁">${icon('right')}</button></div>`;
}
function renderReader(){
 const n=book.rows.length,pages=Math.ceil(n/pageSize);
 readerPage=Math.min(pages-1,Math.max(0,readerPage));
 const start=pageSize*readerPage,end=Math.min(start+pageSize,n);
 const meta=passageStatus(),isShort=singleLine(book);
 $('reader').innerHTML=`<div class="reader-head">
 <div class="reader-title"><h1>逐字注音</h1><span id="passageCount">${meta}</span></div>
 <div class="read-actions">
 ${!isShort&&book.multi?`<button type="button" data-review title="逐一查看多讀字" aria-label="校讀多音字">校讀<span class="act-arrow">${icon('right')}</span></button>`:''}
 <button type="button" data-reader-menu aria-haspopup="dialog">預覽與匯出</button>
 </div></div>
 ${pages>1?`<div class="page-row"><span>第 ${count(start+1)}–${count(end)} 字</span>${pager(pages)}</div>`:''}
 <div id="wordbar" role="group" aria-label="原文與中古擬音">${flowMarkup(book,start,end)}</div>
 <div class="read-after">
 <div id="readCue"></div>${pages>1?pager(pages):sampleCredit(book.text)}
 </div>`;
 refreshHint();fitVerse();
}
function refreshHint(){
 const el=$('readCue');if(!el||!book)return;
 $('passageCount').textContent=passageStatus();
 $('passageCount').classList.toggle('detailed',$('passageCount').textContent.includes('·'));
 if(singleLine(book)){
  const r=book.rows[state.index];
  const why=r.caution||r.cue||r.choice!==r.auto||!r.choice||r.ref.paths.length>1?positionInfo(r,true):'';
  el.innerHTML=`<span>${why||'點字查看釋義'}</span>${correctionButton(r,state.index)}${r.choice&&optionsFor(r).length>1?' <button type="button" data-open-choice>選讀'+icon('right')+'</button>':''}`;
 }else{
  const gap=book.rows.findIndex(r=>!r.choice);
  el.innerHTML=`<span>點字查證或換讀</span>${gap>=0?'<button type="button" data-gap>查看未收字'+icon('right')+'</button>':''}`;
 }
 if(book.rows.some(r=>r.choice!==r.auto))el.insertAdjacentHTML('beforeend','<button type="button" data-reset-all>恢復自動選讀</button>');
}
function inlineEntry(k){
 const r=book.rows[k],p=r.choice,z=p?.z||r.z,ref=profile(z),g=ref.list.find(v=>v.i===p?.i);
 state={...ref,tokens:state.tokens,index:k,z,i:p?.i||'',j:p?.j||'',visible:[],cue:r.cue&&p===r.auto?{i:p.i,j:p.j,text:r.cue.text}:null};
 $('results').hidden=false;
 $('results').innerHTML=render(g);
 if(z!==r.z)$('results').insertAdjacentHTML('afterbegin',`<p class="alias-note">${fontGlyph(r.z)} 讀作 ${fontGlyph(z)}</p>`);
 activeInLine(k);refreshHint();fitText();
}
function activeInLine(k){
 const bar=$('wordbar');if(!bar)return;
 for(const a of bar.querySelectorAll('[aria-pressed=true]'))a.setAttribute('aria-pressed','false');
 const chosen=bar.querySelector('[data-index-char="'+k+'"]');
 if(chosen)chosen.setAttribute('aria-pressed','true');
 return chosen;
}
function selectLetter(k,force=false){
 if(!book?.rows[k])return;
 if(singleLine(book)&&!force&&state.index!==k){
  inlineEntry(k);releaseFocus();rememberReader();saveReader();return
 }
 openPick(k);
}
function displayUpdated(k){
 const row=book.rows[k];
 const el=$('wordbar')?.querySelector('[data-index-char="'+k+'"]');
 if(el)el.outerHTML=cellFor(row,k);
 if(singleLine(book))inlineEntry(k);
 refreshHint();fitVerse();rememberReader();saveReader();
}
function changePage(dir){
 const target=readerPage+dir;
 if(!book||target<0||target>=Math.ceil(book.rows.length/pageSize))return;
 readerPage=target;state.index=target*pageSize;renderReader();
 $('reader').scrollIntoView({block:'start'});releaseFocus();rememberReader();saveReader();
}
function labelForOption(p,row){
 const top=cueLabel(row,p)||readingSense(p)||senseOf(p);
 if(p===row.auto&&row.cue?.other&&row.z!==p.z)return top.includes(p.z)?top:'「'+p.z+'」'+top;
 // 同音合併字仍能按字形切換，如「发」的「發」與「髮」。
 const shared=row.ref.list.find(g=>g.i===p.i)?.paths.length>1;
 const tag=shared&&!p.m.proxy&&p.w!==row.z&&!top.includes(p.w)?'「'+p.w+'」':'';
 if(top)return tag+top;
 const gloss=Q[p.i]?'':fullGloss(p.i,p.j).replace(/^(\[|上同（.{1,3}‧|同上（.{1,3}‧)/u,'').split(/[（〔〗。；，、」]/)[0];
 if(p.v==='擬讀'||p.m.proxy)return '借「'+p.w+'」音';
 const brief=gloss.split(/又|一曰|或作|[\p{Script=Han}]{2}切/u,1)[0]||gloss;
 const text=arr(brief).slice(0,10).join('');
 return tag+(text&&text.length>1?text+(text.length<brief.length?'…':''):p.k==='本字收錄'?toneRow(p.i)[1]+'小韻':p.k);
}
let reviewQueue=[];
function nextGap(){
 const rows=book.rows;
 const k=rows.findIndex((r,i)=>i>state.index&&!r.choice);
 return k<0?rows.findIndex(r=>!r.choice):k;
}
function openReview(){
 // 先看疑字與待核專名，再按詞例證據排序。已改讀的字留到最後。
 const order=[[],[],[],[],[],[]],same=[],n=book.rows.length;
 for(let j=0;j<n;j++){
  const i=(readerPage*pageSize+j)%n,r=book.rows[i];
  if(!(r.ref.nsounds>1||r.cue?.other)){
   if(r.ref.paths.length>1)same.push(i);
   continue;
  }
  const group=r.choice!==r.auto?5:r.caution?0:!r.cue?1:r.cue.mode!=='word'?4:wordSources(r).length>1?3:2;
  order[group].push(i);
 }
 reviewQueue=order.flat();
 if(!reviewQueue.length)reviewQueue=same;
 if(reviewQueue.length)openPick(reviewQueue[0],true);
}


function contextWindow(k){
 const rows=book.rows;
 let a=k,b=k;
 while(a>0&&k-a<6&&!rows[a-1].after.includes('\n'))a--;
 while(b+1<rows.length&&b-k<6&&!rows[b].after.includes('\n'))b++;
 const around=(x,y)=>arr(book.text.slice(x,y));
 return `<span class="neighbours">${esc(around(rows[a].start,rows[k].start).slice(-11).join(''))}<strong>${glyphInLine(rows[k])}</strong>${esc(around(rows[k].end,rows[b].end).slice(0,11).join(''))}</span>`;
}
let checking=false;
function openPick(k,review=false){
 const r=book?.rows[k];if(!r)return;
 checking=review;activePick=k;state.index=k;
 const n=book.rows.length;
 if(Math.floor(k/pageSize)!==readerPage){readerPage=Math.floor(k/pageSize);renderReader();saveReader()}
 const btn=activeInLine(k);
 if(btn&&!dlg.open){
  const pos=btn.getBoundingClientRect();
  if(pos.top<0||pos.bottom>window.innerHeight)btn.scrollIntoView({block:'center'});
 }
 const paths=optionsFor(r),p=r.choice,e=entry=>entry===p,manual=p!==r.auto;
 const different=paths.length>1;
 const stage=review?reviewQueue.indexOf(k):-1;
 const title=review?'校讀 '+count(stage+1)+' / '+count(reviewQueue.length):different?'選讀':'字音';
 const next=review?(reviewQueue[stage+1]??-1):k+1,prev=review?(reviewQueue[stage-1]??-1):k-1;
 const step=(pos,left)=>`<button type="button" class="step" data-pick-go="${pos}" ${(pos<0||pos===k||pos>=n)?'disabled':''} aria-label="${left?'上一':'下一'}${review?'多音字':'字'}">${icon(left?'left':'right')}</button>`;
 const navigation=`<div class="neighbour-nav">${step(prev,true)}${contextWindow(k)}${step(next,false)}</div>`;
 const seen=new Set();
 const readings=paths.map((v,j)=>{
  const on=e(v),a=toneRow(v.i),desc=labelForOption(v,r);
  return `<button type="button" class="read-option" aria-pressed="${on}" data-pos-read="${j}">
  <span class="opt-start">${ipa(a[0])}</span>
  <span class="opt-label">${senseTag(desc,seen)}${v.v==='擬讀'?'<small>擬讀</small>':''}</span>
  <span class="opt-check">${on?icon('check'):''}</span></button>`;
 }).join('');
 const present=p?`<div class="pick-why">${positionInfo(r,true)}${correctionButton(r,k)}${manual?' <button type="button" data-restore>恢復選讀</button>':''}</div>
 <div class="options">${readings}</div>
 <div class="pick-bottom"><button type="button" data-reader-proof>證據鏈${icon('right')}</button><button type="button" data-letter-page>查看字頁${icon('right')}</button></div>`:`<div class="unlisted"><b>${fontGlyph(r.z)}</b><p>字表未收${arr(r.z).length===1?' · U+'+code(r.z):''}</p></div>`;
 const done=review&&next<0?'<button type="button" class="review-done" data-close>完成校讀</button>':'';
 modal(title+' · 第 '+count(k+1)+' 字',navigation+present+done,'picker');
 dlg.dataset.inText='1';rememberReader();
}
function chooseForPosition(j){
 const row=book?.rows[activePick];if(!row)return;
 const choice=j<0?row.auto:optionsFor(row)[j];
 if(!setReading(row,choice))return;
 const top=$('sheetBody').scrollTop;
 displayUpdated(activePick);openPick(activePick,checking);$('sheetBody').scrollTop=top;
 $('announce').textContent=row.z+' 已選 '+readingOf(row)+' '+labelForOption(choice,row);
}
function closePick(){
 if(activePick<0)return;
 activePick=-1;
 if(!activeReader())return;
 if(singleLine(book))inlineEntry(state.index);
 else activeInLine(-1);
}
function readerProof(){
 const r=book?.rows[activePick];if(!r?.choice)return;
 const p=r.choice;
 const intro=`<button type="button" class="return-pick" data-return-pick>${icon('left')}返回選讀</button><div class="pick-proof">${ipa(readingOf(r))}<span>${positionInfo(r,true,true)}</span></div>${dictionaryEvidence(wordSources(r))}`;
 openProof(p,{title:r.z+' · 證據鏈',intro});
}
function chooseInline(i){
 const row=book.rows[state.index],option=row.ref.paths.find(p=>p.i===i);
 if(!option||row.choice.i===i)return;
 setReading(row,option);displayUpdated(state.index);releaseFocus();
}

const exportFormats={
 both:['原文與音標','字[音標]'],
 ipa:['純音標','[音標]'],
 table:['逐字明細','字次、反切、選讀']
};
function readingMenu(){
 const rows=Object.entries(exportFormats).map(([id,[label,hint]])=>`<section class="preview-section">
  <button class="preview-toggle" type="button" id="toggle-${id}" data-preview="${id}" aria-expanded="false" aria-controls="preview-${id}">
   <span>${label}<small>${hint}</small></span>${icon('down')}
  </button>
  <div class="preview-content" id="preview-${id}" role="region" aria-labelledby="toggle-${id}" hidden></div>
 </section>`).join('');
 const gaps=book.missing?`<p class="export-note">${count(book.missing)} 字未收，以 [—] 標記。</p>`:'';
 modal('預覽與匯出',`<div class="reader-menu">${rows}</div>${gaps}`,'picker export-sheet');
}
const previewSize=60;
function toggleReadingPreview(button){
 const which=button.dataset.preview,menu=button.closest('.reader-menu');
 const opened=menu.querySelector('[data-preview][aria-expanded="true"]');
 if(opened){
  const old=$(opened.getAttribute('aria-controls'));
  opened.setAttribute('aria-expanded','false');
  opened.querySelector('small').textContent=exportFormats[opened.dataset.preview][1];
  old.hidden=true;old.replaceChildren();
  if(opened===button)return;
 }
 const panel=$(button.getAttribute('aria-controls')),table=which==='table';
 const [label]=exportFormats[which];
 const pages=table&&book.rows.length>previewSize?`<div class="preview-pages">
  <button type="button" data-preview-page="-1" aria-label="上一頁">${icon('left')}</button>
  <span aria-live="polite"></span>
  <button type="button" data-preview-page="1" aria-label="下一頁">${icon('right')}</button>
 </div>`:'';
 panel.innerHTML=`<div class="preview-window ${table?'preview-grid':'preview-text'}" tabindex="0" role="region" aria-label="${label}預覽"></div>
 <div class="preview-actions">
  <button type="button" data-preview-copy="${which}">${icon('copy')}${table?'複製全表':'複製全文'}</button>
  <button type="button" data-download="${which}">${icon('download')}下載 ${table?'CSV':'TXT'}</button>
  ${pages}
 </div><span class="sr-only" role="status"></span>`;
 if(table){
  button.querySelector('small').textContent=readingHeaders.length+' 欄 · 可左右捲動';
  previewTable(panel,0);
 }else panel.querySelector('.preview-text').innerHTML=asText(book,which==='both',true);
 button.setAttribute('aria-expanded','true');
 panel.hidden=false;
 // Keep the active heading and its actions in view without moving keyboard focus.
 const scroller=$('sheetBody'),bounds=scroller.getBoundingClientRect(),rect=button.parentElement.getBoundingClientRect();
 if(rect.top<bounds.top||rect.bottom>bounds.bottom){
  scroller.scrollTop+=Math.min(rect.top-bounds.top,rect.bottom-bounds.bottom);
 }
}
function previewTable(panel,page){
 const grid=panel.querySelector('.preview-grid'),rows=book.rows.length;
 const start=page*previewSize,end=Math.min(rows,start+previewSize);
 if(start<0||start>=rows)return;
 const body=[];
 for(let n=start;n<end;n++){
  body.push('<tr>'+readingFields(book,n).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>');
 }
 grid.innerHTML=`<table aria-label="逐字明細"><thead><tr>${readingHeaders.map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead><tbody>${body.join('')}</tbody></table>`;
 grid.scrollTop=0;
 const pages=panel.querySelector('.preview-pages');
 if(pages){
  panel.dataset.page=page;
  pages.querySelector('span').textContent=count(start+1)+'–'+count(end)+' / '+count(rows);
  pages.firstElementChild.disabled=start===0;
  pages.lastElementChild.disabled=end===rows;
 }
}
const readingHeaders=['字序','原字','取讀字','IPA','所配反切或直音','小韻次序','小韻','字次序','聲母','韻母','聲調','依據','選讀','詞例','說明','選讀所據','選讀出處','字書切語','切語字頭','字條依據','取讀理由','原條連結'];
function readingFields(b,n){
 const r=b.rows[n];
 const p=r.choice,c=r.cue,auto=r.choice===r.auto,h=auto&&r.caution,note=c&&auto?W.notes[c.note]:null;
 const a=p&&readPlan(p.i),gy=a&&!Q[p.i];
 const m=p?.m||{},src=W.sources[h?h.source:note?.[1]];
 const refs=h?[]:wordSources(r);
 const cite=refs.length?refs.map(s=>s.label+' '+s.value+'（第 '+s.line+' 行）').join('、'):src?.[0]||(h?'':!auto?'手動選讀':c?.mode==='word'?'詞典搭配':c?'詞例選讀':'');
 const url=refs.length?refs.map(s=>s.url).join(' | '):src?.[1]||(h?'':auto&&c?.mode==='word'?'https://github.com/mozillazg/phrase-pinyin-data':auto?m.use?.ext?.[1]||m.urls?.[0]?.[1]||'':'');
 const explanation=h?.why||note?.[0]||(p?(cueLabel(r,p)||readingSense(p)||senseOf(p)):'');
 const mode=!p?'':!auto?'手動':h?h.kind:refs.length>1?'詞典互校':c?proofModes[c.mode]:r.ref.nsounds>1?'常讀':'字條';
 const word=h?.text||(auto&&c?c.text:'');
 return [n+1,b.text.slice(r.start,r.end),p?.w||'',a?'['+a.ipa+']':'',a?cut(p.i):'',gy?p.i:'',gy?a.rh:'',gy?p.j:'',a?.initial||'',a?.final||'',a?.tone||'',p?tagFor(p):'未收',mode,word,explanation,cite,url,m.cut?m.cut+'切':'',m.cut?(m.cutAt||m.via||p.z):'',p?.s||'',shortNote(m.use?.why||p?.n||''),p&&gy?links.yt+'dzih/'+p.id+'/':''];
}
// The preview, TSV clipboard text and CSV file share the same readout for each character.
function asTable(b,clipboard=false){
 const format=clipboard?row=>row.map(x=>String(x).replace(/[\t\r\n]+/g,' ')).join('\t')
                       :row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',');
 const lines=[format(readingHeaders)];
 for(let n=0;n<b.rows.length;n++)lines.push(format(readingFields(b,n)));
 return lines.join('\r\n')+'\r\n';
}
function downloadReading(which){
 const table=which==='table',v=table?asTable(book):asText(book,which==='both');
 const link=document.createElement('a'),mime=table?'text/csv':'text/plain';
 const url=URL.createObjectURL(new Blob([table?'\ufeff':'',v],{type:mime+';charset=utf-8'}));
 link.download='中古漢語·'+({table:'逐字明細.csv',both:'原文與音標.txt',ipa:'音標.txt'})[which];
 link.href=url;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function copyReading(which,button){
 const panel=button.closest('.preview-content'),label=exportFormats[which][0];
 const s=which==='table'?asTable(book,true):asText(book,which==='both');
 let ok=false;
 try{await navigator.clipboard.writeText(s);ok=true}catch(_){
  if(!button.isConnected)return;
  // A modal dialog makes the rest of the document inert.
  const el=document.createElement('textarea'),previous=document.activeElement;
  el.readOnly=true;el.value=s;el.className='sr-only';el.style.position='fixed';
  panel.append(el);
  try{el.focus({preventScroll:true});el.select();ok=document.execCommand('copy')}catch(_){}finally{
   el.remove();if(previous===button)button.focus({preventScroll:true});
  }
 }
 if(!button.isConnected)return;
 if(ok){
  button.dataset.normal??=button.innerHTML;
  button.innerHTML=icon('check')+'已複製';
  panel.querySelector('[role=status]').textContent='已複製'+label;
  clearTimeout(button.copyTimer);
  button.copyTimer=setTimeout(()=>{if(button.isConnected)button.innerHTML=button.dataset.normal},1500);
 }else{
  const windowEl=panel.querySelector('.preview-window');
  if(!windowEl)return;
  clearTimeout(button.copyTimer);
  const field=document.createElement('textarea');
  field.className='copy-fallback';field.readOnly=true;field.value=s;field.setAttribute('aria-label',label);
  windowEl.replaceWith(field);panel.querySelector('.preview-pages')?.remove();
  delete button.dataset.previewCopy;
  button.dataset.textSelect='';button.textContent='全選';
  const status=panel.querySelector('[role=status]');
  status.className='copy-note';status.textContent='請全選後手動複製';
  field.focus({preventScroll:true});field.select();
 }
}
function resetAll(){
 for(const r of book.rows)r.choice=r.auto;
 if(dlg.open)dlg.close();
 renderReader();if(singleLine(book))inlineEntry(state.index);
 rememberReader();saveReader();announce('已恢復自動選讀');
}
function readerAction(d,t){
 if('sample'in d){readSample(currentSamples[d.sample]);return true}
 if('shuffle'in d){drawExamples();return true}
 if('contents'in d){showContents();return true}
 if('samplesView'in d){
  for(const tab of dlg.querySelectorAll('[data-samples-view]')){
   const active=tab===t;
   tab.setAttribute('aria-pressed',String(active));
   $(tab.getAttribute('aria-controls')).hidden=!active;
  }
  $('sheetBody').scrollTop=0;
  return true;
 }
 if('daily'in d){readSample(samplePools.daily[+d.daily]);return true}
 if('work'in d){readSample(readings[+d.work]);return true}
 if('backText'in d){resumeReader(backTo,true);return true}
 if(!book)return false;
 if('indexChar'in d)selectLetter(+d.indexChar);
 else if('read'in d)chooseInline(d.read);
 else if('openChoice'in d)selectLetter(state.index,true);
 else if('correct'in d)correctLetter(+d.correct);
 else if('pickGo'in d)openPick(+d.pickGo,checking);
 else if('posRead'in d)chooseForPosition(+d.posRead);
 else if('restore'in d)chooseForPosition(-1);
 else if('readerProof'in d)readerProof();
 else if('returnPick'in d)openPick(activePick,checking);
 else if('review'in d)openReview();
 else if('gap'in d)openPick(nextGap());
 else if('rpage'in d)changePage(+d.rpage);
 else if('readerMenu'in d)readingMenu();
 else if('letterPage'in d){const p=book.rows[activePick].choice;if(p)go([p.z],0,p.i,p.j)}
 else if('preview'in d)toggleReadingPreview(t);
 else if('previewPage'in d){
  const panel=t.closest('.preview-content');
  previewTable(panel,Number(panel.dataset.page)+Number(d.previewPage));
 }
 else if('previewCopy'in d)copyReading(d.previewCopy,t);
 else if('download'in d)downloadReading(d.download);
 else if('textSelect'in d)dlg.querySelector('textarea')?.select();
 else if('resetAll'in d)resetAll();
 else return false;
 return true;
}


function fitText(){
 const el=$('ipa');
 if(!el||el.clientWidth===0)return;
 el.style.fontSize='';
 const box=el.closest('.pron'),copy=box.querySelector('.copy');
 const size=parseFloat(getComputedStyle(el).fontSize);
 const width=box.clientWidth-copy.offsetWidth-12;
 if(el.scrollWidth>width&&width>20)el.style.fontSize=Math.max(16,Math.floor(size*width/el.scrollWidth))+'px';
}
const dlg=$('sheet');
function modal(title,content,style=''){
 cancelLive();
 $('sheetTitle').textContent=title;dlg.className=style;
 $('sheetBody').innerHTML=content;
 // Keep native modal navigation without landing on a button or raising the keyboard.
 if(!dlg.open){
  releaseFocus();
  const parts=Array.from(dlg.children);
  parts.forEach(el=>el.inert=true);
  try{dlg.showModal()}finally{parts.forEach(el=>el.inert=false)}
 }
 releaseFocus();
 $('sheetBody').scrollTop=0;
}
function seg(title,body,cls=''){
 return `<section class="section ${cls}"><h3>${esc(title)}</h3>${body}</section>`;
}
function external(items){return `<div class="external">${unique(items).join('')}</div>`}
const lineNo=id=>id+offsets.find(([n])=>+n<=id)[1];
function derivation(i,compact=false){
 const a=readPlan(i);
 const [place,manner]=A.desc[a.initial];
 const info=`<div class="equation">${ipa(a.c)} <span>+</span> ${ipa(a.v)} <span>+</span> ${ipa(a.mark)} <span>→</span> ${ipa(a.ipa)}</div>
 <p>${a.initial}母為${place}${manner}。${a.she}的「${a.final}」${a.final===a.fn?'':'按「'+a.fn+'」'}取 ${ipa(a.v)}。${a.low?'濁':'清'}聲母配${a.tone}聲，依方案讀${a.tname}調 ${ipa(a.mark)}。</p>
 ${a.group==='B'?'<p>重紐 B 類'+a.hu+'口，介音取 '+ipa(a.v[0])+'。</p>':''}
 ${a.c==='j'&&a.v.startsWith('j')?' <p>以母與相同的介音合讀為一個 [j]。</p>':''}
`;
 if(compact)return info;
 return seg(a.rh+(Q[i]?' · 字書補讀 · ':'小韻 · ')+cut(i),properties(a))+seg('拼讀',info)+`<button type="button" class="text-action" data-doc="scheme">查看完整擬音方案${icon('right')}</button>`;
}
function bookRef([num,v,l,end,content,folio]){
 if(!num)return `<p class="fields">${esc(content)}</p>`;
 const [title,base]=BK[num];
 const vol=String(v).padStart(num===157?2:3,'0');
 const address=base+(num===90?'':num===157?vol+'.md':vol+'.txt')+'#L'+l+(end&&end!==l?'-L'+end:'');
 const position=(v?' · 卷'+v:'')+(num===157?' · 分條本':folio?' · '+folio.split('-').at(-1):'');
 return `<div class="source-quote"><span>《${esc(title)}》${esc(position)}</span>${content?`<p>${esc(content)}</p>`:''}<div class="external">${lex(address,'轉錄第 '+l+(end&&end!==l?'–'+end:'')+' 行')}</div></div>`
}
function proofSource(p,shown=''){
 const {z,i,w,m,origin}=p,its=[];
 let out='';
 if(origin!==z)out+=`<p>從中國大陸規範字「${esc(origin)}」的字形對照查得此條。</p>`;
 if(m.norm){
  const [c,type,page,idx]=m.norm,u=m.normAt||origin,no=M[u]?.[0].padStart(4,'0');
  out+=`<p>中國大陸《通用規範漢字表》（2013）附表一 · ${no}「${esc(u)}」　${type==='t'?'繁體':'異體'}「${esc(c)}」${idx?'（注 '+idx+'）':''}</p>`;
  its.push(lex(links.norm+page,'附表一 · 書頁 '+(page+2)));
  if(idx)its.push(lex(links.norm+(idx<32?99:100),'附注 '+idx));
 }
 if(m.restriction&&!m.norm)its.push(lex(links.norm+(m.restriction<32?99:100),'附表一 · 注 '+m.restriction));
 if(m.link==='partner')its.push(lex(links.part,'教育部辭典 · 火伴'),zdic('伙'));
 if(m.moe)its.push(lex('https://dict.variants.moe.edu.tw/dictView.jsp?ID='+m.moe+'&la=0','教育部異體字字典'),cuhk(m.moe==='36594'?'臟':z));
 if(m.zd)its.push(zdic(m.zd));
 if(m.compare){
  const [a,b,t]=m.compare;
  const example=t==='kXHC1983'&&a==='炸'?'，分別見 1448.020 與 1448.021':'';
  out+=`<p>「${a}」與「${b}」對照 Unihan · ${t}${example}。</p>`;
  its.push(unihan(a),unihan(b));
 }
 if(m.form){
  const [t,field]=m.form,owner=m.formAt||origin;
  out+=`<p>${esc(owner)} → ${esc(t)}　<span class="muted">${field==='OpenCC'?'OpenCC 繁簡對照':'Unihan · '+esc(field)}</span></p>`;
  its.push(field==='OpenCC'?lex(links.opencc,'OpenCC 字形表'):unihan(owner));
  if(m.pairForm){
   const [u,b,h]=m.pairForm;
   out+=`<p>${esc(u)} → ${esc(b)}　<span class="muted">${h==='OpenCC'?'OpenCC 繁簡對照':'Unihan · '+esc(h)}</span></p>`;
   its.push(h==='OpenCC'?lex(links.opencc,'OpenCC 字形表'):unihan(u));
  }
  if(m.also){
   const [b,h,pg]=m.also;
   out+=`<p>附表同一字下也列${h==='t'?'繁體':'異體'}「${esc(b)}」。</p>`;
   its.push(lex(links.norm+pg,'附表一 · 書頁 '+(pg+2)));
  }
 }
 if(m.variant){
  out+=`<p>字形關係取自 Unihan 的 ${esc(m.variant)} 欄。</p>`;
  its.push(unihan(m.variantAt||m.via||z));
 }
 if(m.fq&&!m.indexOnly){
  const t=m.fqAt||m.via||origin;
  out+=`<p>Unihan 反切索引在「${esc(t)}」下記${esc(m.fq)}切。${m.fq!==toneRow(i)[2]?'小韻表列'+esc(cut(i))+'。':''}索引切語可出自不同韻書。</p>`;
  its.push(unihan(t));
 }
 if(m.fq&&m.indexOnly)its.push(unihan(m.fqAt||m.via||origin,'Unihan · kFanqie'));
 if(m.hdcut)out+=`<p>《漢語大字典》第二版「${esc(m.hdcut[0])}」條　${esc(m.hdcut[1])}</p>`;
 if(m.jia)out+=partsOfCut(i,{cut:m.jia[0],split:m.jia[1]});
 if(m.split&&!Q[i])out+=partsOfCut(i,m);
 if(m.sb){out+=`<p>《宋本廣韻》索引　「${esc(m.via||z)}」${songLocation(m.sb)}。僅據以定位字條。</p>`;its.push(unihan(m.via||z))}
 if(m.cut)out+=`<p>字書切語　${esc(m.cutAt||m.via||z)} · ${esc(m.cut)}切</p>`;
 if(m.lex){
  const excerpts=new Map();
  for(const [t,pg,text]of m.lex){
   if(!excerpts.has(t))excerpts.set(t,{pg,items:[]});
   excerpts.get(t).items.push(text);
  }
  for(const [t,{pg,items}] of excerpts){
   const loc=pg?`第 ${+pg.split('.')[0]} 頁第 ${+pg.split('.')[1]} 字`:'漢典轉錄';
   out+=`<div class="source-quote"><span>《康熙字典》「${esc(t)}」 · ${loc}</span>${unique(items).map(item=>`<p>${esc(item)}</p>`).join('')}</div>`;
   its.push(zdic(t,'核對「'+t+'」條'));
  }
 }
 if(m.bk)out+=m.bk.map(bookRef).join('');
 if(m.st)out+="<p>"+esc(m.st)+"</p>";
 if(m.fy)out+='<p>'+esc(m.fy)+'</p>';
 for(const [name,url]of m.urls||[])its.push(lex(url,name));
 if(m.link==='gua')its.push(cuhk('褂'),unihan('卦'),lex(links.yt+'dzih/16768/','夬條校記'));
 if(m.link==='honor')its.push(unihan('你'));
 if(m.link==='rubbish')its.push(cuhk(z));
 if(m.link==='chem')its.push(lex(links.chem,'近代元素譯名'),unihan(p.m.via||p.z));
 if(m.element){
  const [no,symbol]=m.element;
  out+=`<p>中國化學會《元素周期表》 · 第 ${no} 號元素 ${symbol}。元素表僅證今名和序號。</p>`;
  its.push(lex(links.element,'中國化學會 · 元素表'));
  if(no===110||no===103)its.push(lex('https://www.unicode.org/irg/docs/n2238-GSourceAddition.pdf#page=4','名詞審定委員會 · 讀音'));
 }
 if(m.link==='longkan')its.push(lex('https://chardb.iis.sinica.edu.tw/char/8338','中央研究院 · 咖'),lex('https://www.shidianguji.com/zh/book/SK0646/chapter/1l9xacsfycnj6','《龍龕手鑑》卷二'));
 if(m.link==='coffee'||m.link==='curry')its.push(lex('https://words.hk/zidin/'+encodeURIComponent(m.link==='coffee'?'咖啡':'咖喱'),'粵典 · '+(m.link==='coffee'?'咖啡':'咖喱')));
 if(m.link==='db')its.push(lex('https://periodic-table.rsc.org/element/105/dubnium','元素 105'),unihan(z));
 if(m.link==='variant')its.push(zdic(m.via||z));
 if(m.proxy&&!Q[i]&&!m.use)out+=`<p class="muted">切語與釋文取自「${fontGlyph(head(i,p.j))}」條。</p>`;
 if(p.v==='擬讀'&&!Q[i]&&!m.use){
  const ref=R[p.id];
  if(ref?.[0]||ref?.[1])out+=`<p>所借「${fontGlyph(w)}」在這個小韻的今音參考為 ${[ref[0],ref[1]].filter(Boolean).map(esc).join('、')}。</p>`;
  its.push(unihan(origin),unihan(w));
 }
 if(m.limit)out+=`<p class="muted">${esc(m.limit)}</p>`;
 const investigation=E[origin]||E[z];
 if(investigation&&M[origin]?.[5][0][0]===i&&M[origin]?.[5][0][1]===w){
  const [tested,verdict]=investigation;
  out+=`<div class="checked">${!m.use&&verdict&&verdict!==shown&&verdict!==p.n?`<p>${esc(shortNote(verdict))}</p>`:''}<p class="muted">核字　${esc(arr(tested).join('、'))}　·　《廣韻》《集韻》《康熙字典》等</p></div>`;
  for(const t of arr(tested))if(!m.lex?.some(a=>a[0]===t))its.push(zdic(t));
 }
 return out+external(its);
}
const canBooks={1914:'分部分音廣話九聲字宗',1916:'廣話國語一貫（未定稿）',1931:'民眾識字粵語拼音字彙',1939:'道漢字音',1947:'學生粵英詞典',1967:'部身字典','1992G':'常用字廣州話讀音表',1937:'中華新字典',1941:'粵音韻彙','1941D':'道字典',1962:'廣州音字彙',1971:'同音字彙',1975:'粵讀反切音標兩用正音表',1985:'粵語查音識字字典',1988:'廣州話標準音字彙',1992:'香港中學生中文詞典',1996:'粵語同音字典',2004:'廣州話正音字典'};
function modernFacts([key,w,pg,pron,scope],side){
 let text=key,url='';
 if(key==='HD'){text='《漢語大字典》第二版';url='https://search.worldcat.org/zh-cn/title/%3A-Hanyu-da-zidian/oclc/636381185'}
 else if(key==='U13'){text='Unihan 13.0 · kCantonese · U+'+code(w)+' · 第 '+pg+' 行';url='https://www.unicode.org/Public/13.0.0/ucd/'}
 else if(key==='HK'){text='香港語言學學會粵拼表';url='https://github.com/lshk-org/jyutping-table/blob/dad2dd6d6f02fc51138ecc6818f7b38eba5c2ad3/list.tsv#L'+pg}
 else if(canBooks[key]){text='《'+canBooks[key]+'》'+(pg?'第 '+pg+' 頁':'');url='https://jyut.net/query?q='+encodeURIComponent(w)}
 else if(key==='ZD'){text='漢典';url='https://www.zdic.net/hant/'+encodeURIComponent(w)}
 else if(key==='PY'){text='pinyin-data';url='https://github.com/mozillazg/pinyin-data/blob/master/pinyin.txt#L'+pg}
 else if(key==='UY'){text='Unihan · '+pg;url=links.unicode+code(w)}
 else if(key==='GY'){text='《廣韻》字條 '+pg;url=links.yt+'dzih/'+pg+'/'}
 else if(key==='HK16'){text='《香港增補字符集》粵音參考表'+(pg?' · PDF 第 '+pg+' 頁':'');url='https://www.ccli.gov.hk/doc/HKSCS_Cangjie_Input_Code_and_Cantonese_pronunciation_Reference_Table.pdf'+(pg?'#page='+pg:'')}
 else if(key==='BX'){text='白一平、沙加爾 · PDF 第 '+pg+' 頁';url=links.bx+pg}
 else if(key==='RC'){text='CanCLID 粵拼詞庫';url=links.rime+'#L'+pg}
 else if(key==='YT'){text='臺灣教育部《異體字字典》';url='https://dict.variants.moe.edu.tw/dictView.jsp?'+(/^\d+$/.test(pg)?'ID=':'educode=')+pg}
 else if(key==='MOE'){text='臺灣教育部《重編國語辭典修訂本》';url='https://dict.revised.moe.edu.tw/dictView.jsp?ID='+pg}
 else if(key==='PD'){text='臺灣教育百科';url='https://pedia.cloud.edu.tw/Entry/Detail/?search=%E7%A6%BD%E7%8D%B8&title='+encodeURIComponent(w)}
 else if(key==='CW'){text='詞典網 · 廣韻';url='https://m.cidianwang.com/guangyun/'+pg+'.htm'}
 else if(key==='HYG'){text='漢語國學';url='https://www.hanyuguoxue.com/zidian/zi-'+pg}
 return `<div class="fact"><span>${side}　${esc(pron)}</span><div>${url?lex(url,text):esc(text)}　${fontGlyph(w)}${scope?' · '+esc(scope):''}</div></div>`;
}
function locator([w,field,p,ids]){
 const isHan=field==='kHanyuPinyin';
 const label=({kTGHZ2013:'《通用規範漢字字典》',kXHC1983:'《現代漢語詞典》',kHanyuPinyin:'《漢語大字典》第一版'})[field];
 const pages=ids.map(id=>{
  const [a,b]=id.split('.'),page=+(isHan?a.slice(1):a),num=+b.slice(0,2),sub=+b[2];
  if(isHan&&sub)return '索引位置 '+id+'（虛擬）';
  const v=isHan?'卷'+a[0]+(a[0]==='8'?'補遺':'')+' ':'';
  return v+'第 '+page+' 頁第 '+num+' 字'+(sub?'（附字 '+sub+'）':'');
 }).join('、');
 return `<div class="fact"><span>讀音索引　${esc(p)}</span><div>${unihan(w,label)}　${fontGlyph(w)} · ${esc(pages)}</div></div>`;
}
function modernProof(p){
 const [py,jy,k,sense,n,cs=[],bx=0,rule,words=[],facts={}]=modernOf(p);
 const note={
  '按義對讀':'依本條釋義與詞例對讀。',
  '白一平對讀':'普通話對照白一平、沙加爾表中的同字與中古轉寫，並核對今音欄。粵音另據字音資料比對。',
  '辭書音對照':'以辭書所記的普通話和粵語讀音配對，參照這一條的音類。對應由本專案判讀。',
  '單讀參照':'參照字典所列的單讀。',
  '音類推配':'按音韻地位推導，與實收今音比對。',
  '今義借讀':'今音對應所列用法，中古音節採借讀。',
  '字書切語':'按字典所列切語、釋義對讀。',
  '異體參照':'依字形與訓義參照異體字。',
  '字書又切':'字典在同一今音下列為又切。',
  '字書對讀':'參照字典所收的同字音義。',
  '字書直音':'以字典明記的直音定位，對照今讀。',
  '校字參照':'底本與校錄字形有異。以列明的字形核對今音。',
  '國語參照':'臺灣教育部辭典收有這一音義，列為臺灣國語參考。',
  '同義參照':'同字的兩個切語所釋相近，此處只按義參照。',
  '同訓參照':'同小韻另有同訓的字。所列讀法取自該字，供這一義項參照。',
  '待核':'本義今音未詳。'
 };
 const refs=[],items=[];
 for(const [w,f]of cs){
  if(facts.loc?.some(a=>a[0]===w&&a[1]===f))continue;
  if(f==='CanCLID'){items.push(esc(w)+' · CanCLID 粵拼詞庫');refs.push(lex(links.rime,'粵拼詞庫'))}
  else if(f==='jyut.net'){items.push(esc(w)+' · 粵音資料集叢');refs.push(jyut(w))}
  else if(f==='字義核讀'){items.push(esc(w)+' · 詞義對照');refs.push(zdic(w))}
  else {
   const fields={kTGHZ2013:'《通用規範漢字字典》',kXHC1983:'《現代漢語詞典》',kHanyuPinyin:'《漢語大字典》第一版',kSMSZD2003Readings:'《商務新字典》',kMandarin:'普通話',kCantonese:'粵語'};
   items.push(esc(w)+' · '+esc(fields[f]||'Unihan')+'（'+esc(f)+'）');refs.push(unihan(w))
  }
 }
 for(const [idx,lang,word,sound] of words){
  const link=lang==='普'?links.hyzd:links.yyzd;
  const label=lang==='普'?'普通話':'粵語';
  refs.push(lex(link+idx,word?word+' · '+sound:label+'字典 · '+sound));
 }
 if(p.w==='重'&&p.i==='2136')refs.push(lex(links.chong,'何志華 · 第 56 頁注 4'));
 if(p.i==='2920'&&p.w==='彊')refs.push(zdic('彊','字書讀音 · 彊'));
 if(bx)refs.push(lex(links.bx+bx,'白一平、沙加爾 · PDF 第 '+bx+' 頁'));
 if(rule?.[0]&&py)refs.push(lex(links.gram+'putonghua.js','普通話推導規則'));
 if(rule?.[1]&&jy)refs.push(lex(links.gram+'gwongzau.js','廣州話推導規則'));
 const refZ=p.v==='收字'?head(p.i,p.j):p.m.form?.[0]||p.z;
 if(jy)refs.push(jyut(refZ));
 if(py)refs.push(zdic(refZ));
 if(p.id===1708)refs.push(lex('https://dict.variants.moe.edu.tw/dictView.jsp?ID=94118','異體字字典 · 䀢'));
 if(p.id===16235)refs.push(lex('https://ctext.org/dictionary.pl?char=%E5%8D%82&if=gb','宋本廣韻 · 卂'));
 if(p.z==='行'&&p.i==='2927')refs.push(lex('https://dict.revised.moe.edu.tw/dictView.jsp?ID=82208&la=0&powerMode=0','「行輩」詞條'));
 const matchNote=[];
 const subst={'字典同字':'《漢語大字典》同字','字典同義':'《漢語大字典》所列同義字','字典參見':'《漢語大字典》參見字','康熙同字':'《康熙字典》所連字形','誤寫':'校錄辨誤','本條異體':'本條所列異體','廣韻同訓':'同小韻同訓字','釋文異體':'釋文所列異體'};
 const lang=key=>key==='rc'?'粵語':facts.tw?'臺灣國語':'普通話';
 const byForm=new Map();
 for(const key of ['rp','rc']){
  if(!facts[key])continue;
  const [how,w,id]=facts[key];
  if(!w)continue;
  const phrase=(subst[how]||how)+'「'+w+'」';
  push(byForm,phrase,lang(key));
  if(id&&String(p.id)!==String(id))refs.push(lex(links.yt+'dzih/'+id+'/','參照字條 · '+w));
  refs.push(key==='rp'?zdic(w):jyut(w));
 }
 for(const [phrase,sides]of byForm){
  matchNote.push(sides.join('、')+'參照'+phrase+'。');
 }
 if(facts.trail?.length)matchNote.push('字形對照　'+facts.trail.join(' → '));
 if(facts.co){
  const [from,why]=facts.co;
  const extra=why==='同列又切'?'《漢語大字典》把兩切列在同一音段。':'';
  matchNote.push(extra+'粵音參照同字的近義條目。');
  refs.push(lex(links.yt+'dzih/'+from+'/','同字另切 · 字條 '+from));
 }
 if(facts.moe)refs.push(lex('https://dict.variants.moe.edu.tw/dictView.jsp?ID='+facts.moe+'&la=0','教育部異體字字典'));
 const extraRhymes=(facts.jb||[]).map(bookRef).join('');
 const kx=(facts.kx||[]).filter(([w,pg,t])=>!p.m.lex?.some(v=>v[2].includes(t))).map(([w,pg,t])=>{
  refs.push(zdic(w,'核對「'+w+'」條'));
  const loc=pg?' · 第 '+Number(pg.split('.')[0])+' 頁第 '+Number(pg.split('.')[1])+' 字':'';
  return `<div class="source-quote"><span>《康熙字典》「${esc(w)}」${loc}</span><p>${esc(t)}</p></div>`;
 }).join('');
 const more=(facts.p||[]).map(v=>modernFacts(v,lang('rp'))).join('')+(facts.loc||[]).map(locator).join('')+(facts.c||[]).map(v=>modernFacts(v,'粵語')).join('');
 const missing=(facts.g||[]).filter(Boolean).map(t=>`<p class="muted">${esc(t)}</p>`).join('');
 return seg('今音參考 · '+(k==='白一平對讀'?'轉寫對照':k),
  modern(p)+`<p>${sense?esc(sense)+'。':''}${esc(n||note[k]||'按所列資料對讀。')}</p>`+
  matchNote.map(line=>`<p class="muted">${esc(line)}</p>`).join('')+kx+extraRhymes+more+missing+
  (items.length?`<p class="fields">${unique(items).join('　')}</p>`:'')+external(refs));
}
function songLocation(raw){
 return String(raw).trim().split(/\s+/).map(item=>{
  const match=/^(\d{3})\.(\d\d)$/.exec(item);
  return match?'第 '+Number(match[1])+' 頁第 '+Number(match[2])+' 字':esc(item);
 }).join('、');
}
function original(p){
 if(Q[p.i])return seg('反切用字',partsOfCut(p.i,p.m,p.v));
 const {z,i,id,j,m}=p,r=rec(i,j),w=head(i,j),line=lineNo(id),x=readPlan(i);
 const pg=S[id],u=typeof pg==='string'?at(i,j)[0]:pg?.[1],locator=typeof pg==='string'?pg:pg?.[0];
 const rawG=at(i,j),cross=I[i][2]||{};
 const notes=[];
 if(r.note&&r.note!==p.n)notes.push(r.note);
 const [,joint,target]=D[id]||[];
 if(target&&rawG[1])notes.push('校錄原注「'+rawG[1]+'」。括號內補出所承字條及本訓。');
 if(r.variant)notes.push('此處有異文，釋義從澤存堂本校錄，可對讀書影。');
 if(F[rawG[0]])notes.push('原組字式「'+rawG[0]+'」。'+(w===special?'依校錄的「⿱𱡘正」拼合，僅作顯示，不分配正式碼位。':'對應 '+w+'（U+'+code(w)+'）。'));
 if(r.editorial)notes.push('校錄字頭作「'+r.editorial+'」。');
 else if(r.head&&!r.corr&&!F[rawG[0]])notes.push('校錄字頭作「'+r.head+'」。');
 if(r.comment)notes.push(r.comment);
 if(r.pos)notes.push('NK2028 校錄的字次序為 '+r.pos+'。');
 if(cross.split)notes.push('校錄細分此小韻。本條列入 '+(r.part||i)+'，本頁沿用專案編號。');
 const other=unique(r.qcut?[r.qcut]:cross.split?[]:cross.cut||[]);
 if(other.length)notes.push('校錄切語作「'+other.join('、')+'」。');
 if(i==='1761')notes.push('專案列歌韻開口，韻典網現行資料列戈韻合口。本頁依專案。');
 if(i==='1310')notes.push('本表按孃母、三等、之韻上聲。NK2028 校錄取泥母、四等、脂韻上聲，本站從專案。');
 const q=U[w]?.find(c=>c===x.f);
 const src=I[i][1].split('/')[0][0];
 return seg('《廣韻》卷'+sections[src-1]+' · '+volumes[src-1]+' · '+titleOfRhyme(i)+'韻',
 `<p>${fontGlyph(x.rh)}小韻　第 ${i} 號　${x.f?'反切':'直音'} · ${esc(cut(i))}　第 ${j} 字（共 ${G[i].length} 字）</p>
 <div class="source-quote"><span>${fontGlyph(w)} · ${target?'《廣韻》合讀釋文':'《廣韻》校錄釋文'}</span><p>${textGlyphs(fullGloss(i,j)||'無獨立釋文')}</p></div>
 ${j!==1?`<details><summary>小韻首字「${fontGlyph(head(i,1))}」釋文${icon('down')}</summary><p>${textGlyphs(fullGloss(i,1))}</p></details>`:''}
 ${locator?`<p>《宋本廣韻》索引　「${fontGlyph(u)}」${songLocation(locator)}。${q&&w===u?'Unihan 反切索引亦見'+esc(q)+'切。':''}</p>`:''}
 ${notes.map(n=>`<p class="muted">${esc(n)}</p>`).join('')}`+
 external([lex(links.yt+'dzih/'+id+'/','韻典網字條'),lex(links.yt+'sieux/'+i+'/','小韻'),pageLink(i),lex(links.nk+line,'校錄第 '+line+' 行'),joint?lex(links.nk+joint,'合注第 '+joint+' 行'):'',target&&target!==line?lex(links.nk+target,'本訓第 '+target+' 行'):'',locator?unihan(u):'']));
}
function shortNote(t){
 return String(t||'')
  .replace(/Unihan 的 kFanqie 欄記/g,'Unihan 反切索引記')
  .replace(/此處按切語定位，尚未核實原書字條。/g,'')
  .replace(/暫借/g,'借').replace(/暫讀/g,'讀').replace(/暫依/g,'依')
  .replace(/取右旁「阿」作朗讀參照，不能據此將小釜的切語移給元素。/g,'元素義取右旁「阿」讀。')
  .replace(/借用的音節仍可商榷。/g,'取近音字誦讀。')
  .replace(/未檢得不表示古書一定沒有記載。/g,'')
  .replace(/舊說供參考。/g,'')
  .trim();
}
function fold(title,body){
 return body?`<details class="proof-fold"><summary>${esc(title)}${icon('down')}</summary><div class="fold-content">${body}</div></details>`:'';
}
function openProof(p,extra=null){
 const u=p.m.use,headword=head(p.i,p.j);
 const raw=p.v==='收字'?(p.n||'').replace(/^「.」見第 .+? 字。/u,''):p.n;
 const brief=shortNote(raw);
 const selected=!extra&&activeReader()&&state.cue?.i===p.i&&state.cue?.j===p.j?book.rows[state.index]:null;
 const context=selected?`<p class="muted">${positionInfo(selected,true,true)}</p>${dictionaryEvidence(wordSources(selected))}`:'';
 const source=p.s&&!u&&p.s!=='字表'&&p.v!=='收字'?`<p class="fields">${esc(p.s)}</p>`:'';
 const evidence=proofSource(p,extra?.verdict);
 const annotation=brief&&brief!==shortNote(extra?.verdict)&&brief!==shortNote(u?.why)?`<p>${esc(brief)}</p>`:'';
 const notes=`<div class="sequence">${pathTitle(p,true)}</div>${context}${annotation}${source}${evidence}`;
 const kind=Q[p.i]?tagFor(p):(p.v==='收字'||p.k===p.v?p.k:p.k+' · '+p.v);
 const about=u?usageEvidence(p)+fold('字形與字書',notes):seg(kind,notes);
 const src=original(p);
 const main=u?fold((Q[p.i]?'反切用字':'《廣韻》「'+headword+'」原條'),src):src;
 const add=fold('擬音推導　['+toneRow(p.i)[0]+']',derivation(p.i,true))+fold('今音出處',modernProof(p));
 modal(extra?.title||(p.z+' · 核對依據'),(extra?.intro||'')+about+main+add,extra?'reading dossier':'reading');
}


function openRhyme(i){
 const x=readPlan(i);
 modal(x.rh+'小韻 · 第 '+i+' 號',
  `<div class="rhyme-header">${ipa(x.ipa)}<span>${esc(cut(i))}</span><span>${G[i].length} 條</span>${pageLink(i)}</div>`+
  `<div class="entry-list">${G[i].map((g,k)=>{
   const j=k+1;const uid=gid(i,j);
   return `<div class="peer-row"><span class="num">${j}</span>${hanButton(head(i,j),i,j)}
   <p>${textGlyphs(fullGloss(i,j)||'無獨立釋文')}${rec(i,j).note?`<small>${esc(rec(i,j).note)}</small>`:''}</p>
   ${lex(links.yt+'dzih/'+uid+'/','字條')}</div>`;
  }).join('')}</div>`,'rhyme');
}
function openDoc(which){
 const scheme=which==='scheme';
 let body=$((scheme?'scheme':'sources')).innerHTML;
 if(!scheme){
  const frag=$('sources').content;
  const items=[...frag.children].map((el,n)=>{
   const copy=el.cloneNode(true),label=copy.querySelector('h3');
   const title=label.textContent;label.remove();
   const content=copy.innerHTML;
   return n===0?seg(title,content):fold(title,content);
  });
  const licenses=Object.entries(L).map(([key,value])=>`<details class="license"><summary>${esc(key)}${icon('down')}</summary><pre>${esc(value)}</pre></details>`).join('');
  body=items.join('')+fold('資料與字型授權',licenses);
 }

 modal(scheme?'中古漢語擬音方案':'資料來源',body,'reading '+(scheme?'scheme':'sources'));
 if(scheme){
  const chaps=[...$('sheetBody').querySelectorAll('h2')];
  const sample=[...$('sheetBody').querySelectorAll('.table')].at(-1);
  if(sample?.querySelector('th')?.textContent.trim()==='詞句')sample.classList.add('sample-readings');
  $('sheetBody').insertAdjacentHTML('afterbegin',`<nav class="toc" aria-label="方案章節">${chaps.map((t,n)=>`<button type="button" data-chapter="${n}">${esc(t.textContent.replace(/^第.章\s*/,''))}</button>`).join('')}</nav>`);
 }
}
// 同一檢索詞對照兩部字表。切換範圍保留檢索詞，開字頁再回來仍是原頁。
const catalog={mode:'x',query:'',page:0};
const size=48;
let indexWords;
function openIndex(){
 modal('字表索引',`<div class="index-bar">
  <div class="index-tabs" role="group" aria-label="字表範圍">
   <button type="button" data-index="x" aria-controls="matches">廣韻小韻 <span id="xCount"></span></button>
   <button type="button" data-index="m" aria-controls="matches">中國大陸規範字表 <span id="mCount"></span></button>
  </div>
  <input type="search" id="find" value="${esc(catalog.query)}" aria-label="篩選字表" aria-controls="matches" autocomplete="off" spellcheck="false">
 </div><p id="indexScope" class="edition"></p><div id="matches"></div>`,'index');
 const field=$('find');
 field.addEventListener('input',e=>{
  if(e.isComposing)return;
  catalog.query=field.value;catalog.page=0;drawIndex();
 });
 field.addEventListener('compositionend',()=>{catalog.query=field.value;catalog.page=0;drawIndex()});
 field.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){
   const found=$('matches').querySelectorAll('[data-z]');
   if(found.length===1){e.preventDefault();found[0].click()}
  }
 });
 drawIndex();
}
function changeIndex(mode){
 if(mode===catalog.mode)return;
 catalog.mode=mode;catalog.page=0;drawIndex();
}
function queryIndex(query){
 let q=query.trim().replace(/\ue000/g,special).replace(/[\[\]\s#]/gu,'').replace(/(.{2,})切$/u,'$1');
 if(/^(?:U\+|0x)[0-9a-f]{4,6}$/i.test(q))q=tokenize(q)[0]||q;
 if(!q)return {q,x:rhymeNums,m:letters};
 if(/^\d+$/.test(q))return {q,x:rhymeNums.filter(i=>+i===+q),m:letters.filter(z=>+M[z][0]===+q)};
 if(!indexWords)indexWords=rhymeNums.map(i=>[X[i][1],X[i][2]||cut(i),X[i][0],X[i][3]+'母',X[i][8],G[i].map((_,j)=>head(i,j+1)).join(' '),G[i].map(g=>g[0]).join(' '),named(X[i][1])].join(' '));
 const single=arr(q).length===1&&isHanChar(q);
 const x=single?rhymeNums.filter(i=>G[i].some((g,k)=>head(i,k+1)===q||g[0]===q)):rhymeNums.filter((_,n)=>indexWords[n].includes(q));
 return {q,x,m:letters.filter(z=>z===q||charsOf(M[z]).includes(q))};
}
function drawIndex(){
 const {query,mode}=catalog,isX=mode==='x';
 const match=queryIndex(query),{q,x,m}=match,results=match[mode];
 for(const b of $('sheetBody').querySelectorAll('.index-tabs button'))b.setAttribute('aria-pressed',String(mode===b.dataset.index));
 $('find').placeholder=isX?'漢字、反切、音標或小韻編號':'規範字、繁體字或序號';
 $('xCount').textContent=count(x.length);
 $('mCount').textContent=count(m.length);
 $('indexScope').textContent=isX?'按《廣韻》小韻次序排列':'中國大陸 · 2013 年《通用規範漢字表》';
 const np=Math.max(1,Math.ceil(results.length/size)),page=catalog.page=Math.min(Math.max(catalog.page,0),np-1);
 const start=page*size,segment=results.slice(start,start+size);
 const r=segment.map(z=>{
  if(!isX)return `<button type="button" class="cell" data-z="${esc(z)}"><small>${M[z][0]}</small>${fontGlyph(z)}</button>`;
  const i=z;const no=q?G[i].findIndex((g,k)=>head(i,k+1)===q||g[0]===q):-1;
  const j=no>=0?no+1:1;
  const target=head(i,j);
  return `<button type="button" class="mark" data-z="${esc(target)}" data-i="${i}" data-j="${j}" title="查「${esc(target)}」的${esc(cut(i))}">
   <small>${i}</small><b>${fontGlyph(X[i][1])}</b><span>${esc(cut(i))}</span>${ipa(X[i][0])}</button>`;
 }).join('');
 const alt=isX?m.length:x.length;
 const pager=np<=1?'':`<div>
  <button type="button" data-page="-1" aria-label="上一頁" ${page<=0?'disabled':''}>${icon('left')}</button>
  <label><input type="number" min="1" max="${np}" value="${page+1}" id="pageNo" aria-label="頁碼"> / ${np}</label>
  <button type="button" data-page="1" aria-label="下一頁" ${page>=np-1?'disabled':''}>${icon('right')}</button>
 </div>`;
 const caption=np>1?`第 ${count(start+1)}–${count(start+segment.length)} 筆`:`${count(results.length)} 筆${isX&&arr(q).length===1&&isHanChar(q)&&results.length?' · 點小韻查「'+esc(q)+'」':''}`;
 const empty=`<div class="no-match"><p>這份字表沒有相符的條目</p>${alt?`<button class="text-action" type="button" data-index="${isX?'m':'x'}">查${isX?'規範字表':'廣韻小韻'} · ${count(alt)} 筆${icon('right')}</button>`:'<button class="text-action" type="button" data-clear-index>清除搜尋</button>'}</div>`;
 $('matches').innerHTML=`<div class="index-pager"><span role="status">${caption}</span>${pager}</div>${results.length?`<div class="grid ${isX?'idx':'idxstd'}">${r}</div>`:empty}`;
 $('sheetBody').scrollTop=0;
 const number=$('pageNo');
 if(!number)return;
 const jump=()=>{
  const n=Number(number.value);
  if(Number.isInteger(n)&&n>0&&n<=np&&n-1!==catalog.page){catalog.page=n-1;drawIndex()}
  else number.value=page+1;
 };
 number.addEventListener('change',jump);
 number.addEventListener('keydown',e=>{if(e.key==='Enter')jump()});
}
let timer;
function announce(s){
 const notice=$('notice');
 notice.textContent=s;notice.classList.add('show');
 clearTimeout(timer);timer=setTimeout(()=>notice.classList.remove('show'),2300);
}
async function copyIPA(button){
 const t='['+toneRow(state.i)[0]+']';
 let ok=false;
 try{await navigator.clipboard.writeText(t);ok=true}catch(_){
  const el=document.createElement('textarea');el.value=t;el.className='sr-only';document.body.append(el);
  el.select();try{ok=document.execCommand('copy')}catch(_){}el.remove();button.focus({preventScroll:true});
 }
 if(ok){
  button.innerHTML=icon('check');setTimeout(()=>button.innerHTML=icon('copy'),1500);announce('已複製 '+t);
 }else{
  const range=document.createRange();range.selectNodeContents($('ipa'));
  window.getSelection().removeAllRanges();window.getSelection().addRange(range);announce('已選取音標，請按複製');
 }
}
function syncQuery(){
 $('clear').hidden=!$('q').value;
 if(!$('q').value.trim())$('queryHint').hidden=true;
}
document.addEventListener('copy',e=>{
 const input=e.target===$('q')?$('q'):null;
 const value=input?input.value.slice(input.selectionStart,input.selectionEnd):getSelection()?.toString();
 if(value?.includes('\ue000')&&e.clipboardData){
  e.preventDefault();e.clipboardData.setData('text/plain',value.replace(/\ue000/g,specialRaw));
 }
});

// The archive is an index over the embedded edition. It never rewrites a reading.

// Evidence is attached to the exact spelling checked; an index hit is not a phonological decision.
const checkedForms={"甩":[{},{"摔":[["甩","kSpecializedSemanticVariant",0],[[],[],"449.27","所追",""]]}],"吗":[{"嗎":[[],[],"202.21","",""]},{}],"乒":[{},{}],"乓":[{},{}],"她":[{"她":[[],[[1,1502,1479,"陳知切"],[6,1552,1549,"子我切"],[6,1849,1848,"子野切"]],"255.05","",""]},{"他":[["她","kSemanticVariant",0],[[["732",2]],[[3,2596,2595,"湯何切"],[8,1529,1528,"唐佐切"]],"92.09","託何","160.44"]]}],"咖":[{},{}],"垮":[{},{}],"泵":[{"泵":[[],[],"619.12","",""]},{}],"趴":[{},{}],"咪":[{"咪":[[],[],"186.14","綿婢",""]},{}],"哟":[{},{}],"钙":[{"鈣":[[],[],"","古太",""]},{}],"氢":[{},{}],"怎":[{"怎":[[],[],"379.17","",""]},{}],"饺":[{"餃":[[],[[8,1084,1064,"居效切"]],"1419.12","",""]},{}],"氧":[{},{}],"氨":[{},{}],"硅":[{"硅":[[["3619",7]],[],"829.40","虎伯","512.29"]},{}],"啪":[{},{}],"啦":[{},{}],"啤":[{},{}],"啥":[{"啥":[[],[[8,3772,3769,"胡紺切"]],"","",""]},{}],"铝":[{"鋁":[[],[[7,1978,1974,"良據切"]],"1306.20","力舉",""]},{}],"喳":[{},{}],"锌":[{"鋅":[[],[[5,1347,1337,"祖似切"]],"1306.25","",""]},{}],"氮":[{},{}],"氯":[{},{"綠":[["氯","kSemanticVariant",0],[[["3255",4]],[],"926.27","力玉","462.42"]]}],"瞄":[{},{}],"嗦":[{},{}],"锰":[{},{}],"褂":[{"褂":[[],[],"","古賣",""]},{}],"碳":[{"碳":[[],[],"","他旦",""]},{}],"瞅":[{},{}],"嘛":[{},{}],"瘩":[{},{}],"癌":[{},{}],"蹦":[{},{}],"叻":[{},{}],"仨":[{},{}],"仫":[{},{}],"尕":[{},{}],"旯":[{},{}],"凼":[{},{}],"囡":[{"囡":[[],[[10,2923,2916,"昵立切"]],"217.06","",""]},{}],"钇":[{},{}],"氘":[{},{}],"氖":[{},{}],"佤":[{},{}],"旮":[{"旮":[[],[],"490.01","",""]},{}],"犸":[{"獁":[[],[[8,1708,1695,"莫駕切"]],"716.30","",""]},{}],"苄":[{},{}],"呔":[{},{}],"吲":[{"吲":[[],[[5,3177,3174,"矢忍切"]],"179.03","",""]},{"哂":[["吲","kSemanticVariant",0],[[["1470",4]],[[5,3177,3174,"矢忍切"]],"188.14","式忍","275.40"]]}],"钋":[{"釙":[[],[[9,1387,1381,"匹角切"]],"1296.04","",""]},{}],"氙":[{},{}],"氚":[{},{}],"牤":[{},{}],"肟":[{},{}],"妞":[{"妞":[[],[[6,3409,3388,"女九切"]],"256.32","",""]},{}],"拤":[{},{}],"坨":[{"坨":[[],[[1,1760,1724,"余支切"]],"226.20","",""]},{}],"茓":[{},{}],"咔":[{"咔":[[],[],"185.21","",""]},{}],"咚":[{},{}],"咝":[{},{}],"峁":[{},{}],"钍":[{},{}],"钎":[{},{}],"钕":[{},{}],"佬":[{"佬":[[],[],"100.09","",""]},{"姆":[["佬","kSpecializedSemanticVariant",0],[[["3065",11]],[[5,2192,2190,"滿補切"],[6,3531,3517,"莫後切"],[8,3440,3423,"莫𠊱切"]],"258.09","莫候","438.14"]]}],"肼":[{},{}],"肽":[{},{}],"炝":[{},{}],"珐":[{},{}],"垱":[{},{}],"垌":[{"垌":[[],[],"227.30","",""]},{}],"垧":[{"垧":[[],[],"228.29","",""]},{}],"甭":[{},{}],"砜":[{},{}],"尜":[{"尜":[[],[],"297.15","",""]},{}],"哐":[{},{}],"𠳐":[{},{}],"虼":[{"虼":[[],[],"1077.11","",""]},{}],"咣":[{"咣":[[],[],"186.03","",""]},{}],"哌":[{"哌":[[],[],"189.27","",""]},{}],"哚":[{},{}],"哏":[{},{}],"哞":[{},{}],"钚":[{"鈈":[[],[],"1298.08","",""]},{}],"氡":[{},{}],"氟":[{},{}],"舢":[{},{}],"饹":[{},{}],"炻":[{},{}],"烀":[{},{}],"埔":[{},{}],"埕":[{},{}],"桉":[{"桉":[[],[],"525.10","",""]},{}],"砹":[{},{}],"砷":[{},{}],"砼":[{},{}],"唛":[{},{}],"唔":[{},{}],"唢":[{},{}],"唣":[{},{}],"唑":[{"唑":[[],[],"192.23","",""]},{}],"钽":[{},{}],"钼":[{},{}],"铆":[{"鉚":[[],[[6,3373,3364,"力九切"]],"1301.17","",""]},{}],"铌":[{"鈮":[[],[[5,2547,2543,"乃禮切"]],"1299.21","",""]},{}],"氩":[{},{}],"氦":[{"氦":[[],[],"","胡改",""]},{}],"毪":[{},{}],"偌":[{"偌":[[],[[8,1880,1879,"人夜切"]],"110.08","人夜",""]},{}],"脒":[{},{}],"猁":[{},{}],"粑":[{},{}],"烩":[{},{}],"堍":[{},{}],"萘":[{"萘":[[],[[7,3556,3554,"乃帶切"]],"","",""]},{}],"萜":[{},{}],"酚":[{},{}],"硒":[{},{}],"喵":[{},{}],"唷":[{"唷":[[],[[9,690,686,"余六切"]],"194.01","",""]},{}],"啵":[{},{}],"啶":[{},{}],"啷":[{},{}],"崮":[{},{}],"铑":[{"銠":[[],[],"1305.17","",""]},{}],"铒":[{"鉺":[[],[],"1303.19","",""]},{}],"铟":[{},{}],"铯":[{},{}],"铱":[{},{}],"铵":[{},{}],"铷":[{"銣":[[],[],"1305.21","",""]},{}],"氪":[{},{}],"笸":[{},{}],"脲":[{},{}],"猡":[{"玀":[[],[],"721.23","",""]},{}],"猞":[{},{}],"焐":[{},{}],"焓":[{},{}],"焗":[{},{}],"裉":[{},{}],"塄":[{},{}],"塆":[{},{}],"靰":[{},{}],"椪":[{},{}],"喱":[{},{}],"喹":[{},{}],"嗖":[{"嗖":[[],[[8,3191,3184,"所救切"]],"202.35","所佑",""]},{}],"嵖":[{},{}],"铼":[{},{}],"锂":[{},{}],"锆":[{},{}],"锇":[{"鋨":[[],[],"1308.18","",""]},{}],"锕":[{"錒":[[],[[3,2343,2335,"於河切"]],"1310.02","",""]},{}],"氰":[{},{}],"犋":[{},{}],"腚":[{},{}],"鱿":[{},{"鰌":[["魷","kSemanticVariant",0],[[["993",6]],[[4,1900,1890,"雌由切"],[4,1965,1953,"字秋切"]],"1474.32","七由 自秋","205.38"]]}],"猹":[{},{}],"馇":[{},{}],"痦":[{"痦":[[],[],"774.25","",""]},{}],"裢":[{},{}],"巯":[{},{}],"塬":[{},{}],"摁":[{},{"恩":[["摁","kSemanticVariant",0],[[["504",1]],[[2,3858,3857,"烏痕切"]],"385.11","烏痕","120.30"]]}],"酰":[{},{}],"酯":[{},{}],"硼":[{"硼":[[],[[4,497,482,"披耕切"]],"831.23","",""]},{}],"碚":[{},{}],"嗪":[{},{}],"嗬":[{},{}],"嗯":[{},{}],"嗲":[{},{}],"嗨":[{},{}],"嗵":[{},{}],"锝":[{},{}],"煲":[{},{}],"羧":[{"羧":[[],[],"952.29","",""]},{}],"煸":[{},{}],"耥":[{},{}],"碲":[{},{}],"嘞":[{},{}],"嘡":[{},{}],"嘣":[{},{}],"嘧":[{},{}],"锶":[{"鍶":[[],[],"1315.16","",""]},{}],"镁":[{},{}],"僳":[{},{}],"熘":[{},{}],"醌":[{},{}],"磙":[{},{}],"踮":[{},{}],"蝽":[{"蝽":[[],[[5,3219,3208,"尺尹切"]],"","",""]},{}],"蝻":[{},{}],"噗":[{},{}],"镍":[{},{}],"镓":[{},{}],"羰":[{},{}],"𥻗":[{},{}],"糌":[{},{}],"熵":[{},{}],"耪":[{},{}],"醛":[{"醛":[[],[[9,4552,4548,"測劣切"]],"1286.05","",""]},{}],"醚":[{"醚":[[],[],"1285.43","",""]},{}],"螨":[{},{}],"噻":[{},{}],"噼":[{},{}],"镚":[{},{"斆":[["鏰","kSemanticVariant",0],[[],[[8,1032,1030,"後教切"],[9,1310,1309,"轄覺切"]],"","","415.12"]]}],"犟":[{},{}],"鞡":[{},{}],"蟑":[{},{}],"嚓":[{},{}],"簖":[{},{}],"蹽":[{},{}],"镲":[{},{}],"鳕":[{},{}],"㸆":[{},{}],"囔":[{},{}],"馕":[{},{}],"氕":[{},{}],"冮":[{},{}],"汈":[{},{}],"吖":[{},{}],"钆":[{"釓":[[],[],"1295.04","",""]},{}],"𬇕":[{"澫":[[],[],"653.14","",""]},{}],"苊":[{},{}],"苉":[{},{}],"杧":[{},{"芒":[["杧","kSemanticVariant",0],[[["822",2],["853",9]],[[3,3352,3342,"武方切"],[3,3886,3885,"謨郎切"],[3,4062,4046,"呼光切"],[6,2509,2508,"虎晃切"]],"1018.20","武方 莫郎","175.36 183.02"]]}],"𫵷":[{},{}],"岜":[{},{}],"岙":[{},{}],"䢺":[{},{}],"𦭜":[{},{}],"峂":[{},{}],"钔":[{},{}],"垈":[{},{}],"肷":[{"肷":[[],[],"976.21","",""]},{}],"乸":[{},{}],"垯":[{},{}],"鿍":[{},{}],"垵":[{},{}],"𦰡":[{},{}],"𪨰":[{},{}],"峧":[{},{}],"钬":[{},{}],"胩":[{},{}],"饻":[{},{}],"㶲":[{},{}],"𫭼":[{},{}],"莰":[{},{}],"𬌗":[{},{}],"崁":[{},{}],"钷":[{"鉕":[[],[[3,2469,2464,"滂禾切"]],"1301.11","",""]},{}],"𬬹":[{},{}],"倻":[{},{}],"舭":[{"舭":[[],[],"1010.02","",""]},{}],"舯":[{},{}],"脎":[{},{}],"浬":[{"浬":[[],[[1,2805,2776,"陵之切"]],"624.21","",""]},{}],"堎":[{},{}],"堐":[{},{}],"㙍":[{},{}],"䓫":[{},{}],"䓬":[{},{}],"萣":[{},{}],"梽":[{},{}],"硚":[{},{}],"啫":[{},{}],"铕":[{},{}],"𫟼":[{"鐽":[[],[],"1324.14","",""]},{}],"铞":[{},{}],"铥":[{},{}],"㿠":[{},{}],"鱾":[{},{}],"𠅤":[{},{}],"㙘":[{},{}],"塅":[{},{}],"𡎚":[{},{}],"蒈":[{},{}],"蒎":[{},{}],"圐":[{},{}],"鿏":[{"䥑":[[],[],"1321.07","",""]},{}],"𬭊":[{},{}],"锍":[{},{}],"锎":[{},{}],"舾":[{},{}],"腙":[{},{}],"鲃":[{},{}],"𤧛":[{},{}],"蓢":[{},{}],"榃":[{},{}],"𬒔":[{},{}],"锘":[{"鍩":[[],[],"1314.23","",""]},{}],"锪":[{},{}],"锫":[{"錇":[[],[[4,2160,2137,"房尤切"],[4,2342,2328,"蒲侯切"]],"1309.16","",""]},{}],"𬭛":[{},{}],"筻":[{},{}],"艉":[{},{}],"滧":[{},{}],"塱":[{},{}],"墘":[{},{}],"𡐓":[{},{}],"墚":[{},{}],"𪤗":[{},{}],"碶":[{},{}],"䃎":[{"䃎":[[],[[6,1943,1939,"竹下切"]],"833.22","",""]},{}],"𬒗":[{},{}],"碹":[{},{}],"嶍":[{},{}],"圙":[{},{}],"𨱏":[{"鎝":[[],[[10,3156,3150,"悉合切"]],"1317.18","",""]},{}],"锿":[{},{}],"镄":[{},{}],"镅":[{},{}],"㙦":[{},{}],"㽏":[{},{}],"㮾":[{},{}],"镋":[{},{}],"镎":[{},{}],"鲬":[{},{}],"𥕢":[{},{}],"蹅":[{},{}],"鲺":[{},{}],"鲹":[{"鰺":[[],[],"1477.06","",""]},{}],"𬭳":[{},{}],"𬭶":[{},{}],"镥":[{},{}],"镨":[{},{}],"鳁":[{"鰮":[[],[],"1476.20","",""]},{}],"𥖨":[{},{}],"䗴":[{},{}],"镱":[{},{}],"𩾌":[{},{}],"𬶮":[{},{}],"鳤":[{},{}]};
function scanKind(z){
 if(!checkedForms[z])return '';
 const [direct,related]=checkedForms[z];
 return Object.keys(direct).length?'found':otherEvidence(z)||Object.keys(related).length?'related':'empty';
}
const formsFor=z=>arr(E[z][0]);
function checkRow(z){
 const [entries]=checkedForms[z];
 const [i,w]=M[z][5][0];
 const lines=Object.values(entries);
 return [
  formsFor(z).join('、'),
  unique(lines.flatMap(r=>r[0].map(([n])=>cut(n)))).join('、'),
  unique(lines.flatMap(r=>r[1].map(v=>v[3]))).join('、'),
  unique(lines.map(r=>r[2]&&r[2]!=='-'?r[2]:r[2]?'見條':'')).join('、'),
  unique(lines.map(r=>r[3])).join('、'),
  w+' · '+cut(i)
 ];
}
function chainList(rows){
 const fields=['核字','廣韻','集韻','康熙頁次','反切索引','所借字與切語'];
 const head=`<div class="chain-head">${fields.map(t=>'<span>'+t+'</span>').join('')}</div>`;
 const body=rows.map(r=>`<button type="button" class="chain-row" data-arc-record="${r.key}">${checkRow(r.z).map((v,k)=>`<span><small>${fields[k]}</small>${esc(v||'—')}</span>`).join('')}</button>`).join('');
 return `<p class="chain-key">「—」表示本次索引未檢得。頁次按頁、字序記。末欄的切語屬所借字。</p>${head}${body}`;
}
function scanDetails(z,expand=false){
 const [direct,rel]=checkedForms[z];
 function perForm(w,r){
  if(!r)return '';
  const [gy,jy,k,f,s]=r,items=[];
  for(const [i,n] of gy)items.push(lex(links.yt+'dzih/'+gid(i,n)+'/','《廣韻》'+cut(i)+' · '+i+' 小韻第 '+n+' 字'));
  for(const [v,l,up,c] of jy)items.push(lex(BK[157][1]+String(v).padStart(2,'0')+'.md#L'+up+'-L'+l,'《集韻》'+c+' · 卷'+v+' 分條本第 '+l+' 行'));
  if(k)items.push(zdic(w,'《康熙字典》'+(k==='-'?'字頭':'第 '+Number(k.split('.')[0])+' 頁第 '+Number(k.split('.')[1])+' 字')));
  if(f)items.push(unihan(w,'Unihan 反切索引 · '+f));
  if(s)items.push(unihan(w,'宋本索引 · '+s));
  return items.join('');
 }
 const cross=Object.entries(rel).map(([w,[[v,kind,reverse],res]])=>`<div class="arc-cross">${fontGlyph(reverse?w:v)} → ${fontGlyph(reverse?v:w)}　${unihan(reverse?w:v,kind)}<div class="external">${perForm(w,res)}</div></div>`).join('');
 const [i,w,,,,note]=M[z][5][0],t=toneRow(i);
 const forms=formsFor(z).map(v=>`<div class="arc-checked"><b>${fontGlyph(v)}</b><div class="external">${perForm(v,direct[v])||'所查字頭、反切索引未見。'}</div></div>`).join('');
 return `<details class="matrix-proof"${expand?' open':''}><summary>逐字核驗　${esc(E[z][0])}${icon('down')}</summary>${forms}
 ${cross?'<p>關聯字形</p>'+cross:''}
 ${otherEvidence(z)?'<p>上方可切換義項。</p>':''}
 <p>${fontGlyph(z)}　借「${fontGlyph(w)}」${esc(cut(i))}　${t[3]}母、${esc(t[8])}韻、${t[5]}聲　${ipa(t[0])}</p>
 <p class="muted">${Q[i]?'切語取自所借字的補讀。':''}</p></details>`;
}


const archiveNode=$('archive');
const subjects=[["element","元素名","钙氢氧硅铝锌氮氯锰碳钇氖钋氙钍钕钚氡氟砹砷钽钼铌氩氦硒铑铒铟铯铱铷氪铼锂锆锇锕硼锝碲锶镁镍镓钆钔钬钷铕𫟼铥鿏𬭊锎锘锫𬭛锿镄镅镎𬭳𬭶镥镨镱","以「鎂」為例，近代字典注「音美」，取「美」的無鄙切。"],["place","地名與地貌","叻凼峁垱垌埔堍崮塄塆嵖塬碚汈𬇕𫵷岜岙䢺峂垈垯鿍垵𪨰峧𫭼崁堎堐㙍䓫萣梽硚㙘塅𡎚圐蓢榃𬒔筻滧塱墘𡐓墚𪤗碶䃎𬒗嶍圙㙦㽏㮾𥕢𥖨","按地名實例比對地方讀法和異寫，如「大水䃎」。"],["science","理化、材料與計量","氨氘苄吲氚肟肼肽珐垧砜哌哚炻砼唑脒萘萜酚啶铵脲焓喹氰犋巯酰酯嗪羧嘧醌羰熵醛醚噻氕苊苉胩饻㶲莰𬬹脎浬䓬蒈蒎锍腙𤧛","術語與舊義分列。如「羧」的羊病義，另有字書直音。"],["daily","飲食、衣物與器用","饺褂茓钎炝尜舢饹烀埕唢铆毪粑烩笸焗裉靰馇裢煲煸耥熘磙𥻗糌镚鞡簖镲㸆馕舭舯铞舾锪艉碹𨱏镋","同物異寫可供選讀。如「舢板」也寫「三板」。"],["speech","口語、稱謂與動作","甩吗她垮趴怎啦啥瞄嗦瞅嘛蹦仨尕旯囡旮妞拤坨佬甭哏唣偌焐腚摁嗲嘞踮耪犟蹽囔吖乸蹅","按詞中用法取音。如「嗎」分列疑問助詞與責罵義。"],["nature","動植物與醫藥","瘩癌犸牤虼桉猁猡猞椪鱿猹痦蝽蝻螨蟑鳕杧𦭜肷𦰡𬌗㿠鱾鲃鲬鲺鲹鳁䗴𩾌𬶮鳤","核對物種、病名和近代字書直音。"],["voice","擬聲與歎詞","乒乓咪哟啪喳呔咔咚咝哐𠳐咣哞唔喵唷啵啷嗖嗬嗯嗨嗵嘡嘣噗噼嚓","依詞形和擬聲選音，如「乒乓」。"],["terms","譯詞、族名與姓氏","咖泵啤仫佤唛喱僳冮倻啫𠅤","按譯詞、族稱及姓氏取讀，如「咖啡」和「咖喱」。"]];
const caseNames=letters.filter(z=>E[z]), subjectOf=new Map();
for(const sub of subjects)for(const z of sub[2])subjectOf.set(z,sub);
const supported=v=>v==='補讀'||v==='對應'||v==='收字';
const otherEvidence=z=>M[z][5][0][3]==='擬讀'&&M[z][5].slice(1).some(a=>supported(a[3]));
const totalDraft=subjectOf.size,totalBetter=caseNames.length-totalDraft, totalOther=caseNames.filter(otherEvidence).length;
// 編選詞句和詞典索引分開保存，檔案以詞和選讀位置為單位。
function selectedExpressions(){
 const pool=new Map();
 function record(word,pos,kind){
  const key=word+'#'+pos;
  if(!pool.has(key))pool.set(key,[word,pos,new Set()]);
  pool.get(key)[2].add(kind);
 }
 const classics=new Set(W.lines),gyWords=new Set(W.gyWords);
 for(const [normal,example]of Object.entries(W.examples)){
  for(const [pos,,,alt]of W.fixed[normal])record(example,pos,gyWords.has(normal)?'gy':classics.has(normal)||alt?'lines':'sense');
 }
 for(const words of Object.values(T))for(const [word,pos]of words)record(word,pos,'phrases');
 return [...pool.values()];
}
const examplesIndex=selectedExpressions();

const reviewNames={witness:'有據可釋',proposal:'用例參讀',sound:'有音無訓',index:'僅列索引'};
// 同一條書證只存一次。辨析按字頭和字次取用，未收的索引不參與正文選讀。
const reviewByForm=new Map();
for(const item of W.reviews){
 for(const z of unique([item.z,...charsOf(M[item.z])]))push(reviewByForm,z,item);
}
function reviewLink(z){
 const items=reviewByForm.get(z);
 if(!items)return '';
 const detail=items.length===1&&items[0].status==='index'?items[0].title:'';
 return `<button type="button" class="text-action review-link" data-archive="readings" data-query="${esc(z)}">異讀辨析${detail?' · '+esc(detail):''}${icon('right')}</button>`;
}
const tabDefs={
 cases:['疑字考證',caseNames.length,'字','查字、繁體、書名或切語'],
 readings:['異讀辨析',W.reviews.length,'條','查字、詞例、書名或切語'],
 notes:['廣韻校勘',Object.keys(N).length,'條','查字頭、釋文或反切'],
 modern:['今音對讀',Object.keys(R).length,'條','查漢字、反切、拼音或粵拼'],
 terms:['詞例選讀',examplesIndex.length+W.crossSites+W.soloSites,'例','查字詞、義項或反切']
};
const useFacets=[
 ['u0','近代直音','近現代字典或專業名詞表以另一字注音。直音只用於所列的年代和義項，兼列可核的異寫。'],
 ['u1','早期譯名','從輕氣、養氣、淡氣、綠氣等早期譯名追到輕、養、淡、綠，再取相應音節誦讀。'],
 ['u2','部件同讀','借用字中普通話同讀的部件。'],
 ['u3','今音相合','本字和所借字的普通話或粵語讀音相合。'],
 ['u4','形音參照','參照聲旁或共同部件的讀音。'],
 ['u5','暫借音節','按近音、方言音或語氣選讀，並列另一借法。'],
 ['u6','詞義與異寫','參照同詞異寫或相近用法。'],
 ['u7','字書旁證','參照後世韻書或校釋。']
];
const useIds=useFacets.map(v=>v[0]);
const useEntry=z=>M[z][5][0][10].use;
const useNo=u=>useFacets.find(a=>a[1]===u.cat)[0];
function useList(rows){
 const fields=['規範字','用例或義項','字典讀音','頁次','借讀依據','所借字與切語'];
 const head=`<div class="chain-head usage-grid">${fields.map(t=>'<span>'+t+'</span>').join('')}</div>`;
 const body=rows.map(({z,i,w,key})=>{
  const u=useEntry(z),index=u.idx.filter(a=>a[1]==='kTGHZ2013');
  const parts=[z,u.word,index.map(e=>e[2]).join('、'),index.flatMap(e=>e[3]).map(v=>v.split('.')[0]*1+' · '+Number(v.split('.')[1].slice(0,2))).join('、'),u.cat,w+' · '+cut(i)];
  return `<button class="chain-row usage-grid" data-arc-record="${key}" type="button">${parts.map((v,n)=>`<span><small>${fields[n]}</small>${esc(v)}</span>`).join('')}</button>`;
 }).join('');
 return `<p class="chain-key">讀音和頁次據《通用規範漢字字典》，依次列頁碼、字序。末欄反切屬所借字。</p>${head}${body}`;
}
function compareUse(u) {
 if (!u.choice) return '';
 const [i,w,reason,urls]=u.choice;
 const j=locate(i,w)[0],row=toneRow(i);
 return `<div class="use-ref"><strong>另一借法　${fontGlyph(w)}　${esc(cut(i))}　${ipa(row[0])}</strong><p>${esc(reason)}</p>${external([lex(links.yt+'dzih/'+gid(i,j)+'/','核對「'+w+'」字條'),...urls.map(([title,url])=>lex(url,title))])}</div>`;
}
function comparisonList(rows){
 const fields=['規範字','用法','首選借字','首選反切','另一借法','主要依據'];
 const head=`<div class="chain-head usage-grid">${fields.map(t=>'<span>'+t+'</span>').join('')}</div>`;
 return `<p class="chain-key">反切均屬所借字。</p>${head}`+rows.map(({z,i,w,key})=>{
  const u=useEntry(z),[b,v]=u.choice;
  return `<button class="chain-row usage-grid" data-arc-record="${key}" type="button">${[z,u.word,w,cut(i),v+' · '+cut(b),u.cat].map((t,n)=>`<span><small>${fields[n]}</small>${esc(t)}</span>`).join('')}</button>`;
 }).join('');
}

function usageEvidence(p){
 const u=p.m.use;
 if(!u)return '';
 const [rv,rk,py]=u.ref;
 const base=p.w, row=toneRow(p.i), form=u.idx[0][0];
 const names=u.sources.map((name)=>{
  if(name===u.ext[0])return lex(u.ext[1],name);
  if(name.includes('中國化學會'))return lex(links.element,name);
  if(name.includes('第二版'))return lex('https://search.worldcat.org/zh-cn/title/%3A-Hanyu-da-zidian/oclc/636381185',name+'（書目）');
  if(name.includes('國音學生字典')&&p.m.urls?.length){
   const scan=p.m.urls.find(t=>t[0].includes('國音學生字典'));if(scan)return lex(scan[1],name);
  }
  return esc(name);
 });
 const refer=rk==='ZD'?zdic(rv,'漢典 · '+rv+' '+py):rk==='kMandarin'?unihan(rv,'Unihan · '+rv+' '+py):locator(u.ref);
 const current=u.idx.map(locator).join('');
 const part=u.part?lex('https://github.com/cjkvi/cjkvi-ids/blob/86b4d16159f0079437870408f0ca186e529015db/ids.txt#L'+u.ids,'字形分解 · '+form+' '+u.part):'';
 const bridge=Q[p.i]?'字書補讀':row[1]+'小韻';
 const identity=`<p class="use-route">${fontGlyph(form)}　→　${fontGlyph(base)}　→　${esc(bridge)}　${esc(cut(p.i))}　${ipa(row[0])}</p>`;
 const detail=current+(part?external([part]):'')+refer+(u.same?`<p class="muted">同讀　${esc(u.same)}</p>`:'');
 const useful=(p.m.urls||[]).filter(([title])=>title.includes('國音學生字典')).map(([title,url])=>lex(url,title));
 return seg('今用與借讀',`<div class="use-intro"><strong>${esc(u.word)}</strong>　${esc(u.cat)}</div>
 ${identity}${modern(p)}<p>${esc(shortNote(u.why))}</p>${external([...useful,...names])}${compareUse(u)}`,'use-proof')+
 fold('字典頁次與字形',detail);
}

const facets={
 readings:[
 ['all','全部異讀','核對字頭、切語與用例。繁簡共用一條書證，點開可查原文和取捨。'],
 ['witness',reviewNames.witness,'字書明示訓義或異寫。按具體字次列出不同版本的記載。'],
 ['proposal',reviewNames.proposal,'用例可供辨讀，字音與詞義的配合仍有推考。逐條說明所據與異說。'],
 ['sound',reviewNames.sound,'字書只留下音注。保留讀音，分開列出今用詞義。'],
 ['index',reviewNames.index,'反切索引有記載，所核版本未能證成這個字的讀法。可查原切與核對結果，不列入選讀。']
 ],
 cases:[
 ['all','全部疑字','按首選義項計，'+totalBetter+' 字可據字書定讀，'+totalDraft+' 字按今用借讀。'],
 ['attested','另有依據','1 字見於《廣韻》，67 字可對應小韻，10 字按反切補讀。'],
 ['pending','今用借讀','339 字按用例分八類。可切換到今用依據或古籍索引。'],
 ['other','另讀有據','首選義採借讀，其他義項另有書證。'],
 ['compare','借讀比選','31 字各列兩種借法。點字查取捨與書證。'],
 ...useFacets,
 ...subjects.map(([id,name,,reason])=>[id,name,reason]),
 ['found','字頭或索引有記','65 字查見字頭或反切索引。按義項分列所據字條和借讀。'],
 ['related','僅有間接線索','16 字有關聯字形或其他讀法。'],
 ['empty','古籍索引未見','258 字未見於本次所查索引，另列近代字書和用例。'],
 ['direct','字表收字','本字或相應繁體見於《廣韻》字表，依實收的義項列讀。'],
 ['mapped','字書對應','用反切、直音、異寫或同義材料，將所考的字義連到已有的小韻。'],
 ['supplement','字書補讀','已知字書反切，但這組聲、韻、調在《小韻表》沒有相合的一條。依上下字補讀，不另編小韻號。']
 ],
 notes:[
 ['all','全部校記','釋文據 NK2028《廣韻》校錄。這裡記下字頭、訓義、反切與專案編次的差異。'],
 ['edits','釋文校訂','列出曾逐條複核的釋文。點字可對讀校錄行及書影。'],
 ['variant','釋文異讀','這些字條有不同釋讀，頁面取校錄本，另附書影和字條連結。'],
 ['fixed','校正字頭','字頭有誤會影響查字。這幾條依字形和訓義校正索引，並保留底表原字。'],
 ['heads','字頭對照','包括異體、組字式及校錄字頭。字形有別未必就是誤字。'],
 ['sequence','字次與分韻','保留底表的小韻次序和字次序，另記校錄分列小韻、反切或次序有別的地方。'],
 ['explain','附有按語','逐條說明字形或釋義的取捨。不同類別的校記可以出現在同一條。']
 ],
 modern:[
 ['all','全部字條','《廣韻》每個字次各列一條。按字形、反切與釋義比對今音，同一字的不同小韻分開列示。'],
 ['meaning','按義對讀','同字有不同讀法時，依訓義或詞例分別對照普通話和粵語。'],
 ['paired','兩音俱列','這些字條列有兩種今音參考。異體參照和音類推配均在條內標明。'],
 ['estimate','音類推配','今音字典收有讀音，但未必逐義列出。按音韻地位選配。'],
 ['nojy','缺粵音','列出僅有普通話或國語讀音的字條。沒有足夠材料對應到這一義項時，粵音留空。'],
 ['nopy','缺普通話','列出僅有粵音參照的字條。'],
 ['neither','兩音未詳','古音條目仍可查，兩種今音都缺少可用於該義的依據。']
 ],
 terms:[
 ['all','全部詞例','按標出的字查讀音與義項。相同詞句可有多個選讀位置。'],
 ['gy','廣韻原詞','釋文直接出現的複詞。點詞查對所在小韻、字次與原文。'],
 ['lines','詩文選讀','依句義選讀，附注本或選音理由。'],
 ['sense','詞義辨讀','按詞義或固定搭配選讀。'],
 ['aligned','詞典互校','比對詞中讀音或字形，能選出同一條字次。可逐項查閱各詞典原記。'],
 ['solo','詞典搭配','一份拼音詞表的搭配，僅在讀音可區分字條時使用。'],
 ['alias','通假與異讀','原文保留本字，選音另據所讀字條。'],
 ['phrases','字表詞例','查閱各字條所附的詞例。'],
 ['many','多音選讀','同一字有多個讀法，依詞例優先選取相應的音節。'],
 ['shared','同音分義','同一小韻內有不止一個候選字條。詞例用來選字或分義。'],
 ['borrow','借音詞例','詞中選用借讀的字。']
 ]
};
let archiveState={},archiveRows=[],archiveHits=[],archiveParts=null;
const archiveCache={},batchSize=12;
const stdName=z=>charsOf(M[z]).filter(w=>w!==z);
const sourceNames=m=>[...(m.bk||[]).map(r=>BK[r[0]]?.[0]||''),m.lex?'康熙字典':'',...(m.urls||[]).map(a=>a[0])].join(' ');
function normKey(v){
 return String(v||'').normalize('NFC').toLowerCase().replace(/[\s《》「」\[\]]/g,'');
}
const caseNameOverrides={'妞':'小女孩','铆':'鉚接','羧':'化學用字','醚':'化學用字','鱾':'魚名','痦':'痦子'};
function getArchiveRows(section){
 if(archiveCache[section])return archiveCache[section];
 const rows=[],pushed=(row,parts)=>{row.key=String(rows.length);row.search=normKey(parts.filter(Boolean).join('|'));rows.push(row)};
 if(section==='readings'){
  for(const item of W.reviews){
   const {z,status,key}=item,alias=stdName(z);
   const p=status==='index'?null:profile(z).paths.find(x=>String(entryKey(x))===key);
   const i=p?.i||key.slice(0,-3),sense=p?readingSense(p):item.title,text=p?.n||item.note;
   const grade=reviewNames[status],meta=p?.m||item;
   pushed({z,alias,i,p,item,sense,text,grade,tags:[status]},
    [z,...alias,grade,sense,text,p?.w,p?.s,cut(i),meta.fq,meta.cut,sourceNames(meta),p&&toneRow(i)[0]]);
  }
 }else if(section==='cases'){
  for(const z of caseNames){
   const [tested,verdict]=E[z],m=M[z],list=m[5],a=list[0],[i,w,k,v,s,n]=a,o=a[10],sub=subjectOf.get(z),alias=stdName(z);
   const sense=caseNameOverrides[z]||o.sense||o.r?.[3]||'';
   const tags=sub?['pending',sub[0],scanKind(z),useNo(o.use),...(o.use.choice?['compare']:[]),...(otherEvidence(z)?['other']:[])]:['attested',({收字:'direct',對應:'mapped',補讀:'supplement'})[v]];
   const fields=list.flatMap(([r,ref,reason,lvl,src,note,,,,,meta])=>[ref,reason,lvl,src,note,cut(r),meta.sense,meta.cut,meta.r?.[3],meta.r?.[4],sourceNames(meta),meta.element?.[1]]);
   const title=o.use?shortNote(o.use.why):shortNote(verdict);
   pushed({z,i,w,sense,title,v,tags,sub,alias,verdict},[z,...alias,tested,verdict,sense,m[0],m[3],m[4],sub?.[1],o.use?.word,o.use?.cat,o.use?.why,o.use?.sources.join(' '),o.use?.choice?.flat(4).join(' '),o.use?.part,o.use?.idx.flatMap(t=>t[3]).join(' '),...fields]);
  }
 }else if(section==='terms'){
  const memo=new Map();
  for(const [word,pos,kinds] of examplesIndex){
   if(!memo.has(word))memo.set(word,annotate(word));
   const r=memo.get(word).rows[pos],p=r.choice;
   const {i,z:sourceZ,w,j}=p,z=r.z,g=profile(sourceZ).list.find(a=>a.i===i);
   const m=modernOf(p), [note,key,label]=W.notes[r.cue?.note||0]||[],tags=Array.from(kinds);
   const info=key?W.sources[key]:null;
   const sense=note?.replace(/。$/u,'')||senseOf(p);
   if(r.ref.nsounds>1||r.cue?.other)tags.push('many');
   if(g.paths.length>1)tags.push('shared');
   if(p.v==='擬讀')tags.push('borrow');
   if(r.cue?.other)tags.push('alias');
   pushed({z,i,j,w,p,word,pos,sense,tags,info,sourceZ},[word,normalizeWord(word),z,w,sourceZ,sense,label,info?.[0],cut(i),toneRow(i)[0],m[0],m[1],...stdName(z)]);
  }
  rows.sort((a,b)=>Number(b.tags.includes('alias'))-Number(a.tags.includes('alias'))||Number(b.tags.includes('lines'))-Number(a.tags.includes('lines'))||Number(!!b.info)-Number(!!a.info));
  rows.forEach((row,index)=>row.key=String(index));
  dictionaryRows(pushed);


 }else{
  for(const i of rhymeNums)for(let j=1;j<=G[i].length;j++){
   const id=gid(i,j),n=N[id];
   if(section==='notes'&&!n)continue;
   const z=head(i,j),[w,g]=at(i,j),tags=[];
   if(section==='notes'){
    if(n.record)tags.push('edits');
    if(n.variant)tags.push('variant');
    if(n.corr)tags.push('fixed');
    if(n.head)tags.push('heads');
    if(n.pos||n.part||n.qcut)tags.push('sequence');
    if(n.note||n.comment)tags.push('explain');
    const grade=n.corr?'校正字頭':n.record?'釋文校錄':n.variant?'保留異文':n.note?'校勘記':n.qcut?'反切異文':n.head?'字頭對照':n.pos?'字次有別':'小韻分列';
    const text=n.note||n.comment||(n.record||n.variant?'校錄第 '+lineNo(id)+' 行　'+fullGloss(i,j):n.qcut?'校錄切語作「'+n.qcut+'」。':n.head?'底表作「'+w+'」，校錄字頭作「'+n.head+'」。':n.pos?'底表列第 '+j+' 字，校錄列第 '+n.pos+' 字。':'校錄分列小韻，本條見 '+n.part+'。');
    pushed({z,i,j,w,id,tags,grade,text},[z,w,g,fullGloss(i,j),text,grade,n.head,n.note,i,cut(i),n.qcut]);
   }else{
    const r=R[id], [py,cy,k,sense]=r;
    tags.push(py?cy?'paired':'nojy':cy?'nopy':'neither');
    if(k==='按義對讀')tags.push('meaning');
    if(k==='音類推配')tags.push('estimate');
    pushed({z,i,j,w,id,tags},[z,w,py,py?.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/gu,''),cy,k,sense,cut(i),X[i][1],X[i][0],i,fullGloss(i,j)]);
   }
  }
 }
 return archiveCache[section]=rows;
}
const arcWords=new Map();
function archiveVariants(text){
 if(arcWords.has(text))return arcWords.get(text);
 if(arcWords.size>512)arcWords.clear();
 const s=normKey(text);
 const variants=unique([s,normalizeWord(s),arr(s).map(c=>stdName(c)[0]||c).join(''),arr(s).map(c=>V[c]?.[0]?.[0]||c).join('')]);
 arcWords.set(text,variants);return variants;
}
function arcURL(s){
 const params=new URLSearchParams();
 if(s.query)params.set('q',s.query);
 if(s.page>1)params.set('p',s.page);
 if(['matrix','usage'].includes(s.view))params.set('view',s.view);
 if(s.view==='group'&&s.filter!=='pending')params.set('view','group');
 if(s.view==='line'&&s.filter==='pending')params.set('view','line');
 return '#archive/'+s.section+'/'+s.filter+(params.size?'?'+params:'');
}
function parseArchive(route){
 const [path,params='']=route.slice(1).split('?'), ps=new URLSearchParams(params);
 let [,section,filter]=path.split('/');
 if(!Object.hasOwn(tabDefs,section))section='cases';
 if(!facets[section].some(t=>t[0]===filter))filter='all';
 const query=arr(ps.get('q')||'').slice(0,80).join('');
 const page=Math.max(1,parseInt(ps.get('p'),10)||1);
 const view=section==='cases'&&['pending','other','found','related','empty',...useIds,...subjects.map(s=>s[0])].includes(filter)&&['matrix','usage'].includes(ps.get('view'))?ps.get('view'):section==='cases'&&(filter==='pending'||filter==='other')&&(ps.get('view')==='group'||filter==='pending'&&ps.get('view')!=='line')?'group':'line';
 return {section,filter,view,query,page};
}
const positions=new Map();
function rememberY(){
 if(!archiveNode.hidden){if(positions.size>100)positions.clear();positions.set(location.hash,window.scrollY)}
}
function navigateArchive(changes){
 if(book){rememberReader();saveReader()}
 if(dlg.open)dlg.close();
 rememberY();
 const spec={section:'cases',filter:'all',query:'',page:1,...changes};
 const route=arcURL(spec);
 updateLocation(route,false);
 show(null,route);
}
function leaveArchive(){
 if(archiveNode.hidden)return;
 document.body.classList.remove('research');
 document.querySelector('.archive-top').removeAttribute('aria-current');
 archiveNode.hidden=true;archiveNode.replaceChildren();
 archiveParts=null;
}
function enterArchive(route){
 const ui=archiveState=parseArchive(route), {section,filter}=ui;
 const [sectionName,n,unit,hint]=tabDefs[section];
 state={tokens:[],index:0,z:'',list:[],i:'',j:null,nsounds:0,visible:[]};
 document.body.classList.remove('home');
 document.body.classList.add('research');
 document.querySelector('.archive-top').setAttribute('aria-current','page');
 $('q').value='';syncQuery();
 $('welcome').hidden=true;$('results').hidden=true;$('results').replaceChildren();
 archiveNode.hidden=false;
 archiveParts=null;
 archiveRows=getArchiveRows(section);
 document.title=sectionName+' · 考證檔案 · 中古漢語';
 const counts=Object.fromEntries(facets[section].map(([key])=>[key,key==='all'?n:archiveRows.filter(r=>r.tags.includes(key)).length]));
 const blockTitle=id=>section!=='cases'?'':id==='u0'?'借讀依據':id===subjects[0][0]?'用字分類':id==='found'?'古籍與索引':id==='direct'?'依據類別':'';
 const filters=facets[section].map(([id,title])=>`${blockTitle(id)?'<h3>'+blockTitle(id)+'</h3>':''}<button type="button" data-arc-facet="${id}" aria-pressed="${id===filter}"><span>${title}</span><small>${count(counts[id])}</small></button>`).join('');
 const options=facets[section].map(([id,title])=>`<option value="${id}"${id===filter?' selected':''}>${title}　${count(counts[id])} ${unit}</option>`).join('');
 archiveNode.innerHTML=`<div class="archive-heading"><h1 id="archive-title">考證檔案</h1>
 <button type="button" data-arc-about class="text-action">整理說明${icon('right')}</button></div>
 <nav id="arc-tabs" aria-label="考證主題">${Object.entries(tabDefs).map(([key,[name,num]])=>`<button type="button" data-archive="${key}" aria-pressed="${section===key}">${name}<small>${count(num)}</small></button>`).join('')}</nav>
 <div class="archive-body"><nav id="arc-facets" aria-label="${sectionName}分類">${filters}</nav>
 <div class="archive-index">
 <div class="arc-preface"><p>${facets[section].find(t=>t[0]===filter)[2]}</p></div>
 <div class="arc-tools"><label class="arc-select"><select aria-label="選擇分類" id="arcFilter">${options}</select>${icon('down')}</label>
 <div class="arc-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg><input id="arcQuery" type="search" autocomplete="off" enterkeyhint="search" spellcheck="false" maxlength="80" aria-label="搜尋${sectionName}" placeholder="${hint}" value="${esc(ui.query)}"><button type="button" data-arc-clear aria-label="清除搜尋"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <div class="arc-results" role="status" id="arcCount" aria-live="polite"></div>
 </div>
 <div id="arcList"></div></div></div>`;
 $('arcFilter').addEventListener('change',e=>moveFilter(e.target.value));
 $('arcQuery').addEventListener('input',e=>{if(!e.isComposing)typeFilter(e.target.value)});
 $('arcQuery').addEventListener('compositionend',e=>typeFilter(e.target.value));
 $('arcQuery').addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();typeFilter(e.target.value);releaseFocus()}});
 applyArchive();
 $('announce').textContent='考證檔案，'+sectionName+'。';
 releaseFocus();window.scrollTo(0,positions.get(route)||0);
}
function moveFilter(filter){
 navigateArchive({...archiveState,filter,view:useIds.includes(filter)?'usage':['found','related','empty'].includes(filter)?'matrix':filter==='pending'?'group':'line',page:1});
}
function switchView(view){navigateArchive({...archiveState,view,page:1})}
function typeFilter(text){
 archiveState.query=text;archiveState.page=1;applyArchive();updateLocation(arcURL(archiveState),true);
}
function clearFilters(){
 if(archiveState.query){$('arcQuery').value='';typeFilter('');$('arcQuery').focus({preventScroll:true})}else moveFilter('all');
}
function applyArchive(){
 const {section,query,filter}=archiveState;
 const matchText=section==='terms'?query.replace(/[，。！？、：；！「」『』《》“”‘’…·,.;!?:]/gu,''):query;
 const words=matchText.trim().split(/\s+/).filter(Boolean).map(archiveVariants);
 const scores=new Map();
 archiveHits=archiveRows.filter(r=>{
  if(filter!=='all'&&!r.tags.includes(filter))return false;
  if(!words.length)return true;
  return words.every(opts=>opts.some(w=>r.search.includes(w)));
 });
 if(words.length){
  const test=words[0];
  if(words.length===1&&arr(test[0]).length===1&&/\p{Script=Han}/u.test(test[0])&&section!=='terms'){
   const byHead=archiveHits.filter(r=>test.includes(r.z)||r.alias?.includes(test[0])||test.includes(r.w)&&section==='notes');
   if(byHead.length)archiveHits=byHead;
  }
  for(const row of archiveHits){
   scores.set(row,row.z===test[0]||row.word===test[0]?0:test.includes(row.z)||row.alias?.includes(test[0])||test.includes(row.word)?1:2);
  }
  archiveHits.sort((a,b)=>scores.get(a)-scores.get(b));
 }
 // 貼入含標點的整句時，先查全句，再按實際選讀的詞組回查。
 if(section==='terms'&&!archiveHits.length&&words.length&&(query!==matchText||/^[\p{Script=Han}]{4,}$/u.test(query))){
  const used=new Map(),r=annotate(query);
  for(const [n,row]of r.rows.entries()){
   if(!row.cue)continue;
   const {from,to}=row.cue;
   const key=r.rows.slice(from,to).map(c=>c.norm).join('')+'#'+(n-from);
   if(!used.has(key))used.set(key,from);
  }
  const slot=row=>normalizeWord(row.word)+'#'+row.pos;
  archiveHits=archiveRows.filter(row=>(filter==='all'||row.tags.includes(filter))&&used.has(slot(row)));
  archiveHits.sort((a,b)=>used.get(slot(a))-used.get(slot(b))||a.pos-b.pos);
 }

 $('arcCount').textContent=count(archiveHits.length)+' '+tabDefs[section][2];
 drawArchive();
}


function arcItem(row,section){
 const {key,z,i,j,title,sense,v,word,grade,text}=row;
 const open=`<button type="button" class="arc-item ${section}-row" data-arc-record="${key}">`;
 const end=`<span class="turn">${icon('right')}</span></button>`;
 const main=`<span class="arc-char">${fontGlyph(z)}</span>`;
 if(section==='readings'){
  const value=row.p?ipa(toneRow(i)[0]):esc(row.item.fq)+'切';
  return open+main+`<span class="arc-brief"><span class="arc-definition">${esc(sense)}<span class="arc-at">${value}</span></span><span class="arc-line">${esc(text)}</span></span><span class="arc-grade">${esc(grade)}</span>`+end;
 }
 if(section==='cases'){
  const t=subjectOf.get(z), alternate=otherEvidence(z);
  const guide=t?`${esc(sense||t[1])}${alternate?'<span class="has-other">另讀有據</span>':''}`:esc(sense);
  return open+main+`<span class="arc-brief"><span class="arc-definition">${guide}</span><span class="arc-line">${esc(title)}</span></span><span class="arc-grade${v==='擬讀'?' borrowed':''}">${v}</span>`+end;
 }
 if(section==='notes'){
  return open+main+`<span class="arc-brief"><span class="arc-definition">${esc(cut(i))}<span class="arc-at">第 ${i} 小韻 · 第 ${j} 字</span></span><span class="arc-line">${textGlyphs(text)}</span></span><span class="arc-grade">${esc(grade)}</span>`+end;
 }
 if(section==='modern'){
  const [py,cy,how,def]=R[row.id],regional=R[row.id][9]?.tw;
  return open+main+`<span class="arc-brief"><span class="arc-definition">${esc(cut(i))}<span class="arc-at">${esc(def||how)}</span></span><span class="arc-line">${textGlyphs(fullGloss(i,j)||'未另列釋文')}</span></span><span class="arc-sounds"><span${regional?' class="tw"':''}>${regional?'<small>臺灣國語 </small>':''}${esc(py||'未詳')}</span><span>${esc(cy||'未詳')}</span></span>`+end;
 }
 const letters=arr(word).map((t,k)=>k===row.pos?'<em>'+fontGlyph(t)+'</em>':fontGlyph(t)).join('');
 return open+`<span class="arc-term">${letters}</span><span class="arc-brief"><span class="arc-definition">${fontGlyph(z)}<span class="arc-at">${esc(sense||row.w)}</span></span><span class="arc-line">${esc(cut(i))}${row.tags.includes('borrow')?' · 擬讀':row.dictionary?(row.tags[0]==='aligned'?' · 詞典互校':' · 詞典搭配'):''}</span></span>${ipa(toneRow(i)[0])}`+end;
}
function drawArchive(){
 const s=archiveState, {section,filter,view}=s;
 const total=archiveHits.length;
 const grouped=view==='group'&&section==='cases';
 const toggle=section==='cases'&&['pending','other','found','related','empty',...useIds,...subjects.map(s=>s[0])].includes(filter)?`<div class="arc-switch">${[...(filter==='pending'||filter==='other'?[['group','分類字表']]:[]),['usage','今用依據'],['line','逐字記錄'],['matrix','古籍索引']].map(([v,name])=>`<button type="button" data-arc-view="${v}" aria-pressed="${v===view}">${name}</button>`).join('')}</div>`:'';
 const pages=Math.max(1,Math.ceil(total/batchSize));
 const page=s.page=Math.min(pages,s.page);
 const nav=pages>1&&!grouped?`<div class="arc-pager"><button type="button" data-arc-page="${page-1}" aria-label="上一頁" ${page===1?'disabled':''}>${icon('left')}</button>
 <label><input type="number" id="arcNo" min="1" max="${pages}" value="${page}" aria-label="跳至頁碼"> / ${count(pages)}</label>
 <button type="button" data-arc-page="${page+1}" aria-label="下一頁" ${page>=pages?'disabled':''}>${icon('right')}</button></div>`:'';
 const layout=$('arcCount');
 layout.parentElement.querySelectorAll('.arc-switch,.arc-pager').forEach(a=>a.remove());
 layout.insertAdjacentHTML('afterend',toggle+nav);
 if(nav){
  const input=$('arcNo'),apply=()=>{
   if(!input.isConnected)return;
   const n=Number(input.value);
   if(n!==page&&Number.isInteger(n)&&n>0&&n<=pages)movePage(n);
   else input.value=String(page);
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();apply()}});
  input.addEventListener('change',apply);
 }
 const box=$('arcList');
 if(!total){
  box.innerHTML=`<div class="arc-empty"><p>本類沒有相符的記錄</p><button type="button" class="text-action" data-arc-clear>清除搜尋</button>${filter!=='all'?'<button type="button" class="text-action" data-arc-facet="all">在本專題搜尋</button>':''}</div>`;return;
 }
 if(grouped){
  box.innerHTML=subjects.map(([id,name,,reason])=>{
   const rows=archiveHits.filter(row=>row.sub[0]===id);
   if(!rows.length)return '';
   return `<section class="arc-block"><h2><button type="button" data-arc-facet="${id}">${name}<small>${rows.length} 字</small>${icon('right')}</button></h2><p>${esc(reason)}</p><div class="arc-letters">${rows.map(r=>`<button type="button" data-arc-record="${r.key}" title="${esc(r.sense||r.z)}" aria-label="${esc(r.z+'，'+(r.sense||name))}">${fontGlyph(r.z)}</button>`).join('')}</div></section>`;
  }).join('');
 }else{
  const rows=archiveHits.slice((page-1)*batchSize,page*batchSize);
  const line=section==='modern'?'<div class="arc-legend"><span>字頭</span><span>反切與釋義</span><span>普通話</span><span>粵語</span></div>':'';
  box.innerHTML=(filter==='compare'?comparisonList(rows):view==='matrix'?chainList(rows):view==='usage'?useList(rows):line+rows.map(r=>arcItem(r,section)).join(''))+
   (pages>1?`<nav class="arc-foot" aria-label="翻頁"><button type="button" data-arc-page="${page-1}" ${page===1?'disabled':''}>${icon('left')}上一頁</button><span>${count((page-1)*batchSize+1)}–${count((page-1)*batchSize+rows.length)} / ${count(total)}</span><button type="button" data-arc-page="${page+1}" ${page>=pages?'disabled':''}>下一頁${icon('right')}</button></nav>`:'');
 }
}
function movePage(page){
 const s=archiveState;
 if(page<1||page>Math.ceil(archiveHits.length/batchSize)||page===s.page)return;
 rememberY();s.page=page;updateLocation(arcURL(s),false);drawArchive();releaseFocus();
 const top=document.querySelector('.arc-preface').getBoundingClientRect().top;
 if(top<0)window.scrollBy(0,top-15);
}
function recordPaths(row,section){
 const {z,i,j,w}=row;
 if(section==='readings')return row.p?[row.p]:[];
 if(section==='cases'){
  const all=lookup(z).list.flatMap(a=>a.paths);
  return M[z][5].map(a=>all.find(p=>p.i===a[0]&&p.w===a[1])).filter(Boolean);
 }
 if(section==='terms')return [row.p];
 const note=rec(i,j);
 return [{z,i,j,w,id:gid(i,j),k:note.corr?'字頭校正':F[w]?'組字對照':'本字收錄',v:note.corr?'對應':'收字',s:'字表',n:note.note||'',m:{},origin:z}];
}
function openRecord(key,k=0){
 const section=archiveState.section,row=archiveRows[+key];if(!row)return;
 if(section==='readings'&&!row.p){
  const {z,i,item}=row;
  archiveParts=[row,null];
  const top=`<div class="arc-proof"><div class="arc-dest"><strong>${esc(item.title)}</strong><button class="text-action" type="button" data-arc-jump>查看字頁${icon('arrow')}</button></div></div>`;
  const refs=external([unihan(item.indexAt,'Unihan · '+item.indexAt),...item.urls.map(([name,url])=>lex(url,name))]);
  const facts=`<p>Unihan 反切索引在「${esc(item.indexAt)}」下列${esc(item.fq)}切，對應第 ${i} 小韻「${fontGlyph(X[i][1])}」。</p>`;
  modal(z+' · 異讀辨析',top+seg('未列入選讀',`<p>${esc(item.note)}</p>`)+seg('核對索引與版本',facts+refs+item.bk.map(bookRef).join('')),'reading dossier');
  return;
 }
 const paths=recordPaths(row,section),p=paths[k];if(!p)return;
 archiveParts=[row,p];
 const tab=paths.length>1?`<div class="arc-readings" role="group" aria-label="按義核對">${paths.map((part,n)=>{
  const s=readingSense(part)||senseOf(part);
  return `<button type="button" data-arc-record="${key}" data-path="${n}" aria-pressed="${n===k}">${esc(n===0&&caseNameOverrides[row.z]||s)}<span>${part.v}</span></button>`
 }).join('')}</div>`:'';
 const label=section==='terms'?row.word:section==='notes'?'校勘記':section==='modern'?'今音對讀':section==='readings'?row.grade:'疑字考證';
 const title=section==='terms'?row.word:`${row.z}　${label}`;
 const dictSources=row.dictionary?dictionarySources(row.word,row.pos):[];
 const summary=section==='cases'&&k===0?(p.m.use?'':row.verdict):section==='terms'?row.sense:section==='notes'?row.text:'';
 const current=section==='modern'?lookup(p.z).list.flatMap(g=>g.paths).find(v=>v.id===p.id):null;
 const diff=current&&modernOf(current).slice(0,2).join('|')!==modernOf(p).slice(0,2).join('|');
 const context=summary?`<p class="arc-verdict">${textGlyphs(shortNote(summary))}${row.info?' '+lex(row.info[1],row.info[0]):''}</p>`:diff?`<p class="arc-verdict">此處按《廣韻》原條。字頁另據「${esc(modernOf(current)[3])}」義，所列今音有別。</p>`:'';
 const sub=section==='cases'&&k===0?row.sub?.[1]:'';
 const meta=unique([p.v==='擬讀'?'擬讀':p.v==='補讀'?'字書補讀':'',section==='terms'?row.z+(row.z===p.z?'':' 讀作 '+p.z):(sub||p.m.sense||modernOf(p)[3])]).join(' · ');
 const heading=`<div class="arc-proof"><div class="arc-dest"><span class="brief-meta">${ipa(toneRow(p.i)[0])}${meta?`<small>${esc(meta)}</small>`:''}</span><button class="text-action" type="button" data-arc-jump>${section==='terms'?'讀原句':'查看字頁'}${icon('arrow')}</button></div>${tab}${context}${dictionaryEvidence(dictSources)}${section==='cases'&&k===0&&checkedForms[row.z]?scanDetails(row.z,archiveState.view==='matrix'):''}</div>`;
 openProof(p,{title,intro:heading,verdict:row.verdict||summary});
}
function jumpToRecord(){
 if(!archiveParts)return;
 rememberY();
 const [row,p]=archiveParts;
 if(archiveState.section==='terms'){
  const b=annotate(row.word);readerVisit(b,row.pos);
  if(!singleLine(b))openPick(row.pos);
  return;
 }
 go([row.z],0,p?.i||'',p?.j||'');
}
function openEditorial(){
 const recognized=caseNames.filter(z=>!subjectOf.has(z));
 const subtotal=grade=>recognized.filter(z=>M[z][5][0][3]===grade).length;
 const sample=(section,label,filter='all')=>`<button type="button" class="text-action" data-archive="${section}" data-facet="${filter}">${label}${icon('right')}</button>`;
 const list=Object.values(R), paired=list.filter(r=>r[0]&&r[1]).length;
 const cov=letters.filter(z=>M[z][3]&&M[z][4]).length;
 const body=seg('疑字選讀',`<p>按中國大陸《通用規範漢字表》（2013）逐字比對《廣韻》，另查《集韻》《康熙字典》等書的反切、直音與異體。專考 ${caseNames.length} 字，每字按首選義項計一次。</p>
 <ul class="ed-list"><li>字表收錄 ${subtotal('收字')} 字，字書對應 ${subtotal('對應')} 字，反切補讀 ${subtotal('補讀')} 字。</li>
 <li>今用借讀 ${totalDraft} 字，核對 ${444} 個字形。其中 65 字有字頭或索引，16 字有異寫等線索，258 字未見於所查索引。</li></ul>
 <p>例如「餃」指水餃。《標準國音學生字典》注「音絞」，取古巧切。另有借「矯」的讀法，粵音與「餃」有別。</p>
 <div class="external">${sample('cases','字書依據','attested')}<button type="button" class="text-action" data-archive="cases" data-facet="pending" data-usage>今用依據${icon('right')}</button><button type="button" class="text-action" data-archive="cases" data-facet="compare">31 字借讀比選${icon('right')}</button></div>`)
 +seg('校勘與今音',`<p>逐條校對 ${count(rhymeNums.length)} 個小韻、${count(list.length)} 條釋義與擬音，參照 NK2028 校錄，疑處選查澤存堂本書影。</p><p>按各字義分列普通話、粵語，兩音俱列的有 ${count(paired)} 條。大陸規範字的首選義項中有 ${count(cov)} 字兩音俱列。</p>
 <div class="external">${sample('readings','異讀辨析')}${sample('notes','字頭與釋文')}${sample('modern','今音對讀')}</div>`)
 +seg('詞句注音',`<p>按原句、義項和字形選讀。譬如「一行字」是行列，「一行人」指同行者。字典搭配用於辨義，音標取自同一套擬音表。</p>
 <p>字書和選例共標出 ${count(examplesIndex.length)} 處。詞典索引含 ${count(W.nlex)} 個詞形，其中 ${count(W.crossSites)} 個字位可對照多份資料。拼音和注音同屬國語，OpenCC 只用於辨別字形。</p>
 <div class="external">${sample('terms','廣韻原詞','gy')}${sample('terms','詩文選讀','lines')}${sample('terms','詞典互校','aligned')}</div>`);

 modal('考證檔案 · 整理說明',body,'reading about-archive');
}



// Keep composition and caret intact. A live edit replaces its own preview in history.
const mainInput=$('q');
let liveTask=0,composing=pendingComposition,livePreview=false,replacingText=false;
function cancelLive(){clearTimeout(liveTask);liveTask=0}
function initialLetter(b){
 const tests=[r=>r.choice!==r.auto,r=>r.caution,r=>r.cue?.other,r=>r.cue&&r.ref.paths.length>1,r=>r.ref.nsounds>1];
 for(const test of tests){const k=b.rows.findIndex(test);if(k>=0)return k}
 return 0;
}
function commitLive(explicit=false){
 cancelLive();
 if(composing||!archiveNode.hidden||dlg.open)return;
 const text=mainInput.value;
 $('queryHint').hidden=true;
 const keep=!explicit&&document.activeElement===mainInput;
 const prev=book,changes=livePreview;
 const keepEdits=!replacingText||prev&&text.includes(prev.text);
 replacingText=false;
 const left=mainInput.selectionStart,right=mainInput.selectionEnd;
 const same=rawText()===text;
 if(!same){
  typingNow=keep;
  try{
   const b=annotate(text);
   const n=b.rows.length;
   if(n===0){
    go([],0,'','',changes);
    if(text.trim()){
     mainInput.value=text;syncQuery();resizeField();$('queryHint').hidden=false;
    }
   }else if(n===1&&(!b.leading&&!b.rows[0].after||text.trim()===b.rows[0].z)){
    go([b.rows[0].z],0,'','',changes);
   }else{
    if(prev&&keepEdits)preserveChoices(prev,b);
    const k=singleLine(b)?initialLetter(b):0;
    readerVisit(b,k,changes);
   }
   livePreview=!!n&&!explicit;
  }finally{typingNow=false}
  if(keep){
   if(mainInput.value!==text)mainInput.value=text;
   if(mainInput.selectionStart!==left||mainInput.selectionEnd!==right)mainInput.setSelectionRange(left,right);
   syncQuery();resizeField();
  }
 }
 if(explicit){livePreview=false;mainInput.blur()}
}
// 篇目按體裁排。每項依次為篇名、時代、作者、首頁摘句、讀文、原典頁名。
// 摘句只供辨認。輸入欄、選讀、複製和下載共用同一份正文。
// 自撰現代短句。與有出處的詩文分列，供逐字對讀。
const everyday=[
 ["編輯文件","行","請改第 12 行，換行後再執行。"],
 ["試聽音樂","調","請先調低音量，再聽這段曲調。"],
 ["寄包裹","重","請重新稱一下，看看有多重。"],
 ["上課","好","這門課很好學，他也很好學。"],
 ["訂位","空","店裡有空調，也有空位。"],
 ["聽講座","曾、參","他曾參加一場談曾參的講座。"],
 ["看店","看","她在看書，我在看店。"],
 ["買衣服","長","孩子長高了，褲子還是太長。"],
 ["上下班","行","她在銀行上班，每天步行回家。"],
 ["聽歌","樂","聽完這首樂曲，她很快樂。"],
 ["簡體字","发","她剪完头发，给我发了张照片。"],
 ["清點訂單","數","請數一數訂單的數量。"],
 ["看雪","著","她穿著外套，看著窗外的雪。"],
 ["家務","釘","把那枚釘子釘進木板。"],
 ["整理資料","卷、捲","請把問卷捲起來。"],
 ["寫信","為","我曾為她寫信，後來我們成為朋友。"]
];
const library=[
 ['唐詩',[
  ['春曉','唐','孟浩然','春眠不覺曉，處處聞啼鳥。','春眠不覺曉，處處聞啼鳥。\n夜來風雨聲，花落知多少？','春曉_(孟浩然)'],
  ['鹿柴','唐','王維','空山不見人，但聞人語響。','空山不見人，但聞人語響。\n返景入深林，復照青苔上。','鹿柴_(王維)'],
  ['登鸛雀樓','唐','王之渙','白日依山盡，黃河入海流。','白日依山盡，黃河入海流。\n欲窮千里目，更上一層樓。','登鸛雀樓_(王之渙)'],
  ['江雪','唐','柳宗元','千山鳥飛絕，萬徑人蹤滅。','千山鳥飛絕，萬徑人蹤滅。\n孤舟蓑笠翁，獨釣寒江雪。'],
  ['早發白帝城','唐','李白','朝辭白帝彩雲間，千里江陵一日還。','朝辭白帝彩雲間，千里江陵一日還。\n兩岸猿聲啼不住，輕舟已過萬重山。'],
  ['贈汪倫','唐','李白','桃花潭水深千尺，不及汪倫送我情。','李白乘舟將欲行，忽聞岸上踏歌聲。\n桃花潭水深千尺，不及汪倫送我情。'],
  ['楓橋夜泊','唐','張繼','姑蘇城外寒山寺，夜半鐘聲到客船。','月落烏啼霜滿天，江楓漁火對愁眠。\n姑蘇城外寒山寺，夜半鐘聲到客船。'],
  ['尋隱者不遇','唐','賈島','松下問童子，言師採藥去。','松下問童子，言師採藥去。\n只在此山中，雲深不知處。'],
  ['春望','唐','杜甫','國破山河在，城春草木深。','國破山河在，城春草木深。\n感時花濺淚，恨別鳥驚心。\n烽火連三月，家書抵萬金。\n白頭搔更短，渾欲不勝簪。'],
  ['山居秋暝','唐','王維','明月松間照，清泉石上流。','空山新雨後，天氣晚來秋。\n明月松間照，清泉石上流。\n竹喧歸浣女，蓮動下漁舟。\n隨意春芳歇，王孫自可留。'],
  ['望月懷遠','唐','張九齡','海上生明月，天涯共此時。','海上生明月，天涯共此時。\n情人怨遙夜，竟夕起相思。\n滅燭憐光滿，披衣覺露滋。\n不堪盈手贈，還寢夢佳期。'],
  ['黃鶴樓送孟浩然之廣陵','唐','李白','故人西辭黃鶴樓，煙花三月下揚州。','故人西辭黃鶴樓，煙花三月下揚州。\n孤帆遠影碧空盡，唯見長江天際流。']
 ]],
 ['宋詩詞',[
  ['題西林壁','宋','蘇軾','不識廬山真面目，只緣身在此山中。','橫看成嶺側成峰，遠近高低各不同。\n不識廬山真面目，只緣身在此山中。','題西林壁_(蘇軾)'],
  ['遊山西村','宋','陸游','山重水複疑無路，柳暗花明又一村。','莫笑農家臘酒渾，豐年留客足雞豚。\n山重水複疑無路，柳暗花明又一村。\n簫鼓追隨春社近，衣冠簡樸古風存。\n從今若許閒乘月，拄杖無時夜叩門。'],
  ['惠崇春江晚景','宋','蘇軾','竹外桃花三兩枝，春江水暖鴨先知。','竹外桃花三兩枝，春江水暖鴨先知。\n蔞蒿滿地蘆芽短，正是河豚欲上時。'],
  ['曉出淨慈寺送林子方','宋','楊萬里','接天蓮葉無窮碧，映日荷花別樣紅。','畢竟西湖六月中，風光不與四時同。\n接天蓮葉無窮碧，映日荷花別樣紅。'],
  ['水調歌頭','宋','蘇軾','但願人長久，千里共嬋娟。','明月幾時有？把酒問青天。\n不知天上宮闕，今夕是何年。\n我欲乘風歸去，又恐瓊樓玉宇，高處不勝寒。\n起舞弄清影，何似在人間？\n\n轉朱閣，低綺戶，照無眠。\n不應有恨，何事長向別時圓？\n人有悲歡離合，月有陰晴圓缺，此事古難全。\n但願人長久，千里共嬋娟。','水調歌頭_(明月幾時有)'],
  ['如夢令','宋','李清照','常記溪亭日暮，沉醉不知歸路。','常記溪亭日暮，沉醉不知歸路。\n興盡晚回舟，誤入藕花深處。\n爭渡，爭渡，驚起一灘鷗鷺。','如夢令_(李清照)/如夢令_(常記溪亭日暮)']
 ]],
 ['古文選段',[
  ['論語·學而','先秦','','學而時習之，不亦說乎？','學而時習之，不亦說乎？\n有朋自遠方來，不亦樂乎？\n人不知而不慍，不亦君子乎？','四書章句集註_(維基文庫點校本)/論語集注卷一'],
  ['蘭亭集序','晉','王羲之','是日也，天朗氣清，惠風和暢。','是日也，天朗氣清，惠風和暢。仰觀宇宙之大，俯察品類之盛，所以遊目騁懷，足以極視聽之娛，信可樂也。'],
  ['桃花源記','晉','陶淵明','芳草鮮美，落英繽紛。','忽逢桃花林，夾岸數百步，中無雜樹，芳草鮮美，落英繽紛。漁人甚異之，復前行，欲窮其林。'],
  ['滕王閣序','唐','王勃','落霞與孤鶩齊飛，秋水共長天一色。','雲銷雨霽，彩徹區明。落霞與孤鶩齊飛，秋水共長天一色。漁舟唱晚，響窮彭蠡之濱。雁陣驚寒，聲斷衡陽之浦。'],
  ['陋室銘','唐','劉禹錫','山不在高，有仙則名。','山不在高，有仙則名。水不在深，有龍則靈。斯是陋室，惟吾德馨。苔痕上階綠，草色入簾青。'],
  ['師說','唐','韓愈','古之學者必有師。','古之學者必有師。師者，所以傳道受業解惑也。人非生而知之者，孰能無惑？'],
  ['馬說','唐','韓愈','千里馬常有，而伯樂不常有。','世有伯樂，然後有千里馬。千里馬常有，而伯樂不常有。','雜說四'],
  ['岳陽樓記','宋','范仲淹','先天下之憂而憂，後天下之樂而樂','其必曰：「先天下之憂而憂，後天下之樂而樂」乎！噫！微斯人，吾誰與歸？'],
  ['醉翁亭記','宋','歐陽脩','醉翁之意不在酒，在乎山水之間也。','醉翁之意不在酒，在乎山水之間也。山水之樂，得之心而寓之酒也。'],
  ['愛蓮說','宋','周敦頤','予獨愛蓮之出淤泥而不染','予獨愛蓮之出淤泥而不染，濯清漣而不妖，中通外直，不蔓不枝，香遠益清，亭亭淨植，可遠觀而不可褻玩焉。'],
  ['前赤壁賦','宋','蘇軾','清風徐來，水波不興。','壬戌之秋，七月既望，蘇子與客泛舟遊於赤壁之下。清風徐來，水波不興。舉酒屬客，誦明月之詩，歌窈窕之章。'],
  ['記承天寺夜遊','宋','蘇軾','何夜無月？何處無竹柏？','庭下如積水空明，水中藻荇交橫，蓋竹柏影也。何夜無月？何處無竹柏？但少閒人如吾兩人者耳。']
 ]]
];

const readings=library.flatMap(([section,works])=>works.map(([title,era,author,lead,text,page=title])=>({
 section,title,era,author,lead,text,src:'https://zh.wikisource.org/zh-hant/'+encodeURI(page)
})));
const readingByText=new Map(readings.map(item=>[item.text,item]));
const samplePools={
 glyph:arr('行樂重長和數書風山月清春'),
 word:['音樂與快樂','銀行行長','校長校對','重新稱重','好學','一行白鷺','調查問卷','山重水複','教練教我','理髮店','測量體重','知者樂水'],
 daily:everyday.map(([title,focus,text])=>({title,focus,text})),
 verse:readings.filter(r=>r.section!=='古文選段'),
 prose:readings.filter(r=>r.section==='古文選段')
};
// 每類抽完才重排，同一分頁重新整理也接著上次的次序。只存序號。
const drawKey='guangyun.samples.2';
let sampleState={},currentSamples=null;
function drawExamples(){
 if(!currentSamples){
  try{sampleState=JSON.parse(sessionStorage.getItem(drawKey))||{}}catch{sampleState=history.state?.samples||{}}
  if(!sampleState||typeof sampleState!=='object')sampleState={};
 }
 const draw=kind=>{
  const pool=samplePools[kind];
  const ids=pool.map((_,i)=>i);
  let {remaining,last}=sampleState[kind]||{};
  if(!Array.isArray(remaining)||!remaining.length||remaining.some(i=>!ids.includes(i))||new Set(remaining).size!==remaining.length){
   remaining=ids;
   for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
   }
   if(ids.at(-1)===last)ids.reverse();
  }
  const id=remaining.pop();
  sampleState[kind]={remaining,last:id};
  return pool[id];
 };
 currentSamples=Object.fromEntries(Object.keys(samplePools).map(k=>[k,draw(k)]));
 try{sessionStorage.setItem(drawKey,JSON.stringify(sampleState))}
 catch{try{history.replaceState({...history.state,samples:sampleState},'')}catch{}}
 for(const button of $('examples').querySelectorAll('[data-sample]')){
  const item=currentSamples[button.dataset.sample];
  if(typeof item==='string')button.textContent=item;
  else if(item.focus){
   button.innerHTML=`<span class="sample-line">${esc(item.text)}</span><span class="sample-credit">現代例句 · ${esc(item.focus)}</span>`;
   button.title='試讀「'+item.focus+'」在句中的不同用法';
  }
  else{
   button.innerHTML=`<span class="sample-line">${esc(item.lead)}</span><span class="sample-credit">${esc(item.author)}《${esc(item.title)}》</span>`;
   button.title='讀'+item.section+' · '+item.title;
  }
 }
}
function showContents(){
 const daily=samplePools.daily.map(({title,focus,text},i)=>`<button type="button" data-daily="${i}">
  <span><b>${esc(title)}</b><small>${esc(focus)}</small></span>
  <span>${esc(text)}</span>${icon('right')}
 </button>`).join('');
 const content=library.map(([section])=>{
  const items=readings.map((item,i)=>item.section!==section?'':`<button type="button" data-work="${i}">
   <span><b>${esc(item.title)}</b><small>${esc(item.era)}${item.author?' · '+esc(item.author):''}</small></span>
   <span>${esc(item.lead)}</span>${icon('right')}
  </button>`).join('');
  return `<section><h3>${section}</h3>${items}</section>`;
 }).join('');
 modal('例句與詩文',`
  <div class="index-tabs" role="group" aria-label="示例類別">
   <button type="button" data-samples-view aria-controls="modernSamples" aria-pressed="true">現代例句<span>${everyday.length}</span></button>
   <button type="button" data-samples-view aria-controls="classicSamples" aria-pressed="false">古典詩文<span>${readings.length}</span></button>
  </div>
  <section id="modernSamples">${daily}</section>
  <div id="classicSamples" hidden>${content}</div>`,'contents');
}
function readSample(item){
 if(!item)return;
 if(dlg.open)dlg.close();
 mainInput.value=typeof item==='string'?item:item.text;
 commitLive(true);
}
function sampleCredit(text){
 const work=readingByText.get(text);
 if(!work)return '';
 const label=work.era+(work.author?' · '+work.author:'')+'《'+work.title+'》'+(work.section==='古文選段'?' 節選':'');
 return `<span class="reading-source">${lex(work.src,label)}</span>`;
}

function queueLive(){
 cancelLive();syncQuery();
 if(composing)return;
 liveTask=setTimeout(()=>commitLive(),mainInput.value.trim()?112:0);
}
mainInput.addEventListener('beforeinput',()=>{
 if(mainInput.value&&mainInput.selectionStart===0&&mainInput.selectionEnd===mainInput.value.length)replacingText=true;
});
mainInput.addEventListener('compositionstart',()=>{cancelLive();composing=true});
mainInput.addEventListener('compositionend',()=>{composing=false;queueLive()});
mainInput.addEventListener('input',e=>{syncQuery();resizeField();if(!composing&&!e.isComposing)queueLive()});
mainInput.addEventListener('blur',()=>{if(liveTask&&!composing)commitLive(true);if(livePreview&&book)saveReader();livePreview=false});
$('clear').addEventListener('click',()=>{
 cancelLive();composing=false;replacingText=false;mainInput.value='';
 if(state.z||book)go([]);
 livePreview=false;syncQuery();resizeField();mainInput.focus({preventScroll:true});
});
$('search').addEventListener('submit',e=>{e.preventDefault();if(!composing)commitLive(true)});
mainInput.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&!composing&&(e.ctrlKey||e.metaKey)){e.preventDefault();commitLive(true)}
});
window.addEventListener('resize',()=>{resizeField();fitVerse()});
document.fonts.ready.then(fitVerse);
window.addEventListener('pagehide',()=>{rememberReader();saveReader()});
window.addEventListener('beforeprint',()=>{
 if(!book||book.rows.length<=pageSize)return;
 $('wordbar').innerHTML=flowMarkup(book,0,book.rows.length);
});
window.addEventListener('afterprint',()=>{if(book&&book.rows.length>pageSize)renderReader()});


document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t||t.disabled)return;
 const d=t.dataset;
 if(!t.closest('#search'))cancelLive();
 if(readerAction(d,t))return;
 if('archive'in d)navigateArchive({section:d.archive,filter:d.facet||'all',query:d.query||'',view:'usage'in d?'usage':'matrix'in d?'matrix':null});
 else if('arcRecord'in d)openRecord(d.arcRecord,+d.path||0);
 else if('arcJump'in d)jumpToRecord();
 else if('arcFacet'in d)moveFilter(d.arcFacet);
 else if('arcView'in d)switchView(d.arcView);
 else if('arcPage'in d)movePage(+d.arcPage);
 else if('arcClear'in d)clearFilters();
 else if('arcAbout'in d)openEditorial();
 else if('home'in d)go([]);
 else if(d.z)go([d.z],0,d.i,d.j);
 else if(d.read)go(state.tokens,state.index,d.read);
 else if(d.rhyme)openRhyme(d.rhyme);
 else if('copy'in d)copyIPA(t);
 else if('plan'in d)modal('擬音推導',derivation(state.i),'reading');
 else if('book'in d)openProof(state.visible[0]);
 else if('proof'in d)openProof(state.visible[+d.proof]);
 else if(d.full){
  const p=state.visible.find(a=>a.id===+d.full);
  const span=t.parentElement,expanded=t.ariaExpanded==='true';
  const saved=span.querySelector('.glosslabel')?.outerHTML||'';
  if(expanded)span.outerHTML=glossBlock(p);
  else span.innerHTML=saved+textGlyphs(fullGloss(p.i,p.j))+` <button type="button" class="text-action" data-full="${p.id}" aria-expanded="true">收合</button>`;
 }else if(d.doc)openDoc(d.doc);
 else if('chapter'in d){
  const el=$('sheetBody').querySelectorAll('h2')[+d.chapter];
  $('sheetBody').scrollTop+=el.getBoundingClientRect().top-$('sheetBody').getBoundingClientRect().top-12;
  }else if('catalog'in d)openIndex();
 else if(d.index)changeIndex(d.index);
 else if('clearIndex'in d){$('find').value=catalog.query='';catalog.page=0;drawIndex()}
 else if(d.page){catalog.page+=Number(d.page);drawIndex();$('sheetBody').scrollTop=0}
 else if('close'in d)dlg.close();
});
dlg.addEventListener('close',()=>{if(dlg.open)return;$('sheetBody').replaceChildren();delete dlg.dataset.inText;closePick()});
dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const r=dlg.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
});
document.addEventListener('keydown',e=>{
 if(composing||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!palette.hidden){
  if(e.key==='Escape'){e.preventDefault();paletteOpen(false);return}
  if(e.key==='Tab'&&(e.target===document.body||e.target===mode)){
   e.preventDefault();(e.shiftKey?palette.lastElementChild:palette.firstElementChild).focus();return
  }
 }
 if(dlg.open){
  if(book&&activePick>=0&&dlg.classList.contains('picker')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   const dest=dlg.querySelectorAll('[data-pick-go]')[e.key==='ArrowLeft'?0:1];
   if(dest&&!dest.disabled){e.preventDefault();openPick(+dest.dataset.pickGo,checking)}return;
  }
  // Start inside the sheet only on a deliberate Tab. Native navigation handles subsequent keys.
  if(e.key==='Tab'&&(e.target===document.body||e.target===dlg)){
   const tabs=Array.from(dlg.querySelectorAll('button:enabled,input:enabled,a[href],summary,[tabindex="0"]')).filter(el=>el.getClientRects().length);
   if(tabs.length){e.preventDefault();tabs[e.shiftKey?tabs.length-1:0].focus()}
  }
  return;
 }
 if(!archiveNode.hidden && e.target===$('arcQuery')){
  if(e.key==='Escape'){if(e.target.value){e.target.value='';typeFilter('')}else releaseFocus()}
  return;
 }
 if(!archiveNode.hidden&&e.target.tagName==='SELECT')return;
 if(!archiveNode.hidden&&e.target!==$('q')&&e.key==='/'){e.preventDefault();$('arcQuery').focus();$('arcQuery').select();return}
 if(!archiveNode.hidden&&e.target!==$('q')&&e.key==='Escape'){go([]);return}
 if(e.target===$('q')){
  if(e.key==='Escape'){commitLive(true);$('q').blur()}
  return;
 }
 if(e.key==='/'){e.preventDefault();$('q').focus();$('q').select()}
 if(e.key==='Escape'&&state.z){if(backTo&&visits.has(backTo))resumeReader(backTo,true);else go([]);return}
 if(state.tokens.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){
  const next=state.index+(e.key==='ArrowLeft'?-1:1);
  if(next>=0&&next<state.tokens.length){e.preventDefault();selectLetter(next)}
 }
});
window.addEventListener('hashchange',()=>{clearTimeout(historyTimer);if(dlg.open)dlg.close();show()});
window.addEventListener('resize',fitText);
window.addEventListener('pageshow',e=>{if(e.persisted)releaseFocus()});
// 載入資料期間輸入的字優先於網址。組字未結束時沿用輸入法狀態。
if(mainInput.value||composing||document.activeElement===mainInput){
 typingNow=true;
 try{layout('home')}finally{typingNow=false}
 if(mainInput.value&&!composing)commitLive();
}else show();
document.fonts.ready.then(()=>{fitText();resizeField()});
}
