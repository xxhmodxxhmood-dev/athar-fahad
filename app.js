const $=s=>document.getElementById(s),L=localStorage,A=$('app'),P=$('player'),B=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',sec=t=>'<section>'+t+'</section>',grid=t=>'<div class="grid">'+t+'</div>',esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),day=(d=new Date)=>d.toLocaleDateString('sv-SE'),paths=['M3 10L12 3 21 10V21H3Z M9 21V14H15V21','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M19 16A9 9 0 0 1 8 4A9 9 0 1 0 19 16ZM17 3V11M13 7H21','M12 3A9 9 0 1 0 12.01 3M12 7V12L16 14','M4 7H20M4 12H20M4 17H20','M2 4H22V18H2ZM10 8L16 11 10 14ZM8 21H16','M12 2L20 21 12 17 4 21Z'],icon=i=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
let page=0,Q=[],S=[],job=0,hls,times=[],ad=window.adhan,nowDay=day(),week,friday=false
const menu=['الرئيسية','المصحف','الأذكار','المواقيت','المزيد'],go=i=>{page=i;job++;hls?.destroy();document.body.classList.remove('focus');$('bar').innerHTML=menu.map((m,j)=>B(icon(j)+m,'go('+j+')',i===j?'on':'')).join('');scrollTo(0,0);[home,index,az,pray,more,live,ward,beads][i]()},share=async t=>{try{if(navigator.share)await navigator.share({text:t});else prompt('انسخ النص',t)}catch{}},gift='صدقة جارية عن فهد يوسف الهبوب، اللهم اغفر له وارحمه',link=()=>share(gift+' '+location.href.split('#')[0])
if(+L.dark)document.body.classList.add('dark')
function home(){let h=new Date().getHours(),z=h<4||h>=22?2:h<15?0:1
A.innerHTML='<section class="hero"><small>✦　 صدقة جارية عن 　✦</small><h1>فهد يوسف الهبوب</h1><p>اللهم اغفر له وارحمه، وعافه واعف عنه<br>وأكرم نُزُله ووسّع مُدخله</p>'+B('شارك الأجر','link()','cta')+'</section>'+sec('<div class="row"><strong id="next"></strong>'+B(L.city||'اختر موقعك','go(3)')+'</div>')+(friday?sec('جمعة مباركة · '+B('سورة الكهف','read(18)')+' '+(L[week]||0)+' / 110'):'')+grid(['متابعة القراءة','الورد اليومي',['أذكار الصباح','أذكار المساء','أذكار النوم'][z],'بث الحرمين'].map((v,i)=>B(icon([1,3,2,5][i])+v,['pg('+(+L.last||1)+')','go(6)','az('+z+')','go(5)'][i],'tile')).join(''))+sec(B('أدعية لفهد يوسف الهبوب','az(7)','cta'))+'<div id="daily"></div>';tick();book().then(()=>{if($('daily')){let a=Q[Math.floor(Date.now()/86400000)%Q.length];$('daily').innerHTML=sec('آية اليوم<p class="verse">'+esc(a.text)+'</p>'+ref(a))}}).catch(()=>{})}
let pending
async function verified(url,project,expected){
let cache=await window.caches?.open('athar-text-2').catch(()=>null)
async function inspect(r){
if(!r?.ok)throw Error('download')
let data=await r.clone().json()
let bytes=new TextEncoder().encode(JSON.stringify(project(data)))
let digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('')
if(digest!==expected)throw Error('edition')
return data}
if(cache)try{return await inspect(await cache.match(url))}catch{}
let response=await fetch(url,{cache:'no-store'}),data=await inspect(response)
if(cache)await cache.put(url,response).catch(()=>{})
return data}
function book(){return pending??=Promise.all([
verified('https://api.alquran.cloud/v1/quran/quran-uthmani',a=>a.data.surahs.flatMap(x=>x.ayahs.map(v=>[x.number,v.numberInSurah,v.number,v.page,v.juz,v.hizbQuarter,v.text])),'8b2f151724a56c4ae7da394e691b0689339ce17e7a31c448fc5281b259ca68b1'),
verified('https://api.quran.com/api/v4/quran/verses/uthmani',c=>c.verses.map(x=>[x.verse_key,x.text_uthmani]),'1e55fb69d0dc9b5c6a05dd48456edf65e0a97963d02e58263f19aac2ee5ab8f5')
]).then(([r,c])=>{let s=r.data.surahs,q=[]
for(let chapter of s)for(let a of chapter.ayahs){
let v=c.verses[q.length]
if(a.number!==q.length+1||v.verse_key!==chapter.number+':'+a.numberInSurah||!v.text_uthmani)throw Error()
a.text=v.text_uthmani;q.push({...a,s:chapter.number})}
if(q.length!==6236||s.length!==114||c.verses.length!==6236)throw Error()
S=s;Q=q}).catch(e=>{pending=null;throw e})}
function basmala(a){return a.numberInSurah===1&&a.s!==1&&a.s!==9?'<p class="verse" style="text-align:center">'+esc(Q[0].text)+'</p>':''}

async function ready(fn){let n=++job;A.innerHTML='جارٍ فتح المصحف…';scrollTo(0,0);try{await book()}catch{if(n===job)A.innerHTML=sec('تعذّر تحميل المصحف أو التحقق من اكتماله. '+B('إعادة المحاولة','go(1)')+' <a href="https://quran.com/ar">المصحف</a>');return}if(n===job)fn()}
const ref=a=>esc(S[a.s-1].name)+' • '+a.numberInSurah,norm=t=>t.normalize('NFD').replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g,'').replace(/ٱ/g,'ا')
function index(){ready(()=>{A.innerHTML='<h2>المصحف الشريف</h2><small>النص العثماني · Quran.com | فهرسة الصفحات · Al Quran Cloud</small><input type=search placeholder="ابحث في السور والآيات" oninput="filterQ(this.value)"><p>'+['صفحة','جزء','حزب'].map((v,i)=>'<select onchange="jump('+i+',+this.value)"><option value="0">'+v+'</option>'+Array.from({length:[604,30,60][i]},(_,k)=>'<option>'+(k+1)+'</option>').join('')+'</select>').join(' ')+B('المحفوظات','saved()')+'</p><div id="list"></div>';filterQ('')})}
function jump(i,v){let a=Q.find(a=>[a.page,a.juz,Math.ceil(a.hizbQuarter/2)][i]===v);if(a)pg(a.page,a.number)}
function results(q){return q.map(a=>B(ref(a)+' · '+esc(a.text.slice(0,50)),'pg('+a.page+','+a.number+')')).join('')||'لا توجد نتائج'}
function saved(){$('list').innerHTML=results(Q.filter(a=>L['fav'+a.number]))}
function filterQ(t){t=norm(t.trim());$('list').innerHTML=grid(S.filter(s=>norm(s.name).includes(t)).map(s=>B(s.number+' · '+esc(s.name),'read('+s.number+')')).join(''))+(t?results(Q.filter(a=>norm(a.text).includes(t)).slice(0,60)):'')}
function read(s){ready(()=>show(Q.filter(a=>a.s===s),0))}
function pg(p,n){ready(()=>show(Q.filter(a=>a.page===p),p,n))}
const readers=['alafasy','sudais','shuraym','mahermuaiqly','abdulbasitmurattal','husary','minshawi','hudhaify']
function show(q,p,n){let a=q[0];if(!a)return;L.last=a.page;let controls='<div class="row">'+B('الفهرس','go(1)')+B('−','size(-2)')+B('+','size(2)')+B('سكينة',"document.body.classList.toggle('focus')")+'</div>'
A.innerHTML=controls+'<p>اضغط على الآية للاستماع والحفظ والمشاركة</p><select onchange="L.reader=this.value">'+['العفاسي','السديس','الشريم','المعيقلي','عبد الباسط','الحصري','المنشاوي','الحذيفي'].map((v,i)=>'<option value="'+readers[i]+'" '+(L.reader===readers[i]?'selected':'')+'>'+v+'</option>').join('')+'</select> '+B('استمع','play('+a.number+','+q.at(-1).number+')')+sec(q.map((v,i)=>(!i||v.numberInSurah===1?'<h2>'+esc(S[v.s-1].name)+'</h2>'+basmala(v):'')+'<span class="verse '+(v.number===n?'mark':'')+'" id="v'+v.number+'" tabindex="0" onclick="actions('+v.number+')" onkeydown="if(event.key===\'Enter\')this.click()">'+esc(v.text)+' ﴿'+v.numberInSurah+'﴾ </span>').join(''))+'<div class="row">'+(p>1?B('السابقة','pg('+(p-1)+')'):'')+(p?'صفحة '+p:'')+(p&&p<604?B('التالية','pg('+(p+1)+')'):'')+'</div>'+(a.s===18&&!p?B('أتممت سورة الكهف','L[week]=110;go(0)'):'')+'<dialog id="dlg"></dialog>';size(0);if(n)$('v'+n)?.scrollIntoView({block:'center'})}
function size(i){L.font=Math.max(18,Math.min(48,(+L.font||27)+i));document.body.style.setProperty('--size',L.font+'px')}
function actions(n){let a=Q[n-1];L.last=a.page;let d=$('dlg');d.innerHTML='<h2>'+ref(a)+'</h2>'+B('استماع','play('+n+','+n+');dlg.close()')+B(L['fav'+n]?'إزالة':'حفظ',"if(L.fav"+n+")delete L.fav"+n+";else L.fav"+n+"=1;dlg.close()")+B('مشاركة','share(Q['+(n-1)+'].text+String.fromCharCode(32)+ref(Q['+(n-1)+']))')+'<a target="_blank" href="https://quran.com/ar/'+a.s+':'+a.numberInSurah+'/tafsirs/ar-tafsir-muyassar">التفسير</a>'+(a.s===18?B('قرأت إلى هنا','L[week]='+a.numberInSurah+';dlg.close()'):'')+B('إغلاق','dlg.close()');d.showModal()}
function play(n,end){P.hidden=false;P.src='https://cdn.islamic.network/quran/audio/128/ar.'+(L.reader||'alafasy')+'/'+n+'.mp3';P.onended=()=>{if(n<end)play(n+1,end)};P.play().catch(()=>alert('تعذر التشغيل، تحقق من الاتصال أو غيّر القارئ'))}

const cities={'مكة':[21.42,39.83],'المدينة':[24.47,39.61],'الرياض':[24.71,46.67],'بريدة':[26.36,43.98],'الهفوف':[25.38,49.59],'جدة':[21.49,39.19],'البطحاء':[24.13,51.58]},names=['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'],fmt=d=>d.toLocaleTimeString('ar-SA',{timeZone:L.city==='موقعي'?undefined:'Asia/Riyadh',hour:'2-digit',minute:'2-digit'})
function calc(){let d=new Date(),c=JSON.parse(L.coords||'[21.42,39.83]'),m=new Date(d);times=[]
if(ad){let par=ad.CalculationMethod[L.method||'UmmAlQura']();par.madhab=L.hana==='1'?ad.Madhab.Hanafi:ad.Madhab.Shafi;for(let i=0;i<2;i++){let t=new ad.PrayerTimes(new ad.Coordinates(...c),m,par);times.push(...['fajr','sunrise','dhuhr','asr','maghrib','isha'].map(k=>t[k]));m.setDate(m.getDate()+1)}}
let f=new Date(d);if(times[4]&&d>=times[4])f.setDate(f.getDate()+1);friday=f.getDay()===5;f.setDate(f.getDate()+(5-f.getDay()+7)%7);week='kahf'+day(f);$('date').textContent=d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long'})+' · '+d.toLocaleDateString('ar-EG',{day:'numeric',month:'long'})}
function tick(){let d=new Date(),i=times.findIndex((t,j)=>j!==1&&t>d);if($('next'))$('next').textContent=!L.city?'مواقيت الصلاة':i<0?'المواقيت غير متاحة':names[i%6]+' بعد '+new Date(times[i]-d).toISOString().slice(11,19)}
function locate(){navigator.geolocation?.getCurrentPosition(p=>choose('موقعي',[p.coords.latitude,p.coords.longitude]),()=>alert('تعذر تحديد الموقع، اختر المدينة يدويًا'))}
function choose(n,c=cities[n]){if(!c)return;L.city=n;L.coords=JSON.stringify(c);calc();go(3)}
function pray(){let [x,y]=JSON.parse(L.coords||'[0,0]').map(v=>v*Math.PI/180),delta=39.8262*Math.PI/180-y,b=(Math.atan2(Math.sin(delta),Math.cos(x)*Math.tan(21.4225*Math.PI/180)-Math.sin(x)*Math.cos(delta))*180/Math.PI+360)%360
A.innerHTML='<h2>المواقيت والقبلة</h2>'+B('استخدم موقعي','locate()')+' <select onchange="choose(this.value)"><option>اختر مدينة</option>'+Object.keys(cities).map(k=>'<option>'+k+'</option>').join('')+'</select>'+sec('<h2>'+(L.city||'اختر موقعك أولًا')+'</h2>'+(L.city?'<strong id="next"></strong>'+(times.length?names.map((n,i)=>'<p class="row">'+n+' <strong>'+fmt(times[i])+'</strong></p>').join(''): 'تعذر تحميل مكتبة الحساب')+'<p>اتجاه القبلة من الشمال الحقيقي '+b.toFixed(1)+'°</p>':''))+'طريقة الحساب <select onchange="L.method=this.value;calc();pray()">'+['UmmAlQura','MuslimWorldLeague','Egyptian','Karachi'].map((k,i)=>'<option value="'+k+'" '+(L.method===k?'selected':'')+'>'+['أم القرى','رابطة العالم الإسلامي','المصرية','كراتشي'][i]+'</option>').join('')+'</select>'+B('العصر · '+(+L.hana?'حنفي':'الجمهور'),'L.hana=1-(+L.hana||0);calc();pray()')+'<p>المواقيت حسابية تقريبية. لموقعك الحالي يُستخدم توقيت الجهاز. المدن السعودية بتوقيت الرياض.</p>';tick()}
const data=[['الصباح','سبحان الله وبحمده',100,'مسلم 2692'],['المساء','سبحان الله وبحمده',100,'مسلم 2692'],['النوم','باسمك اللهم أموت وأحيا',1,'البخاري 6324'],['الاستيقاظ','الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور',1,'البخاري 6324'],['بعد الصلاة','أستغفر الله',3,'مسلم 591'],['دخول المسجد','اللهم افتح لي أبواب رحمتك',1,'مسلم 713'],['الخروج من المسجد','اللهم إني أسألك من فضلك',1,'مسلم 713'],['دعاء لفهد','اللهم اغفر لفهد يوسف الهبوب وارحمه، ونوّر له في قبره وارفع درجته في المهديين.',1,'دعاء عام'],['الصباح','اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور',1,'أبو داود 5068'],['المساء','أعوذ بكلمات الله التامات من شر ما خلق',1,'مسلم 2709'],['النوم','سبحان الله',33,'البخاري 6318'],['النوم','الحمد لله',33,'البخاري 6318'],['النوم','الله أكبر',34,'البخاري 6318']]
const prayers=[
'اللهم اغفر لفهد يوسف الهبوب وارحمه، وعافه واعف عنه، وأكرم نُزُله، ووسّع مُدخله.',
'اللهم نوّر لفهد في قبره، وافسح له فيه، وآنس وحشته، وارفع درجته في المهديين.',
'اللهم اجعل قبر فهد روضةً من رياض الجنة، وارزقه الأمن والسكينة يوم يلقاك.',
'اللهم إن فهدًا في ذمّتك وحبل جوارك، فقِه فتنة القبر وعذاب النار، واغفر له برحمتك يا أرحم الراحمين.',
'اللهم تقبّل من فهد صالح أعماله، وتجاوز عن تقصيره، وضاعف حسناته، وبدّل سيئاته حسنات.',
'اللهم اسقِ فهدًا من حوض نبيك محمد ﷺ شربةً هنيئةً لا يظمأ بعدها أبدًا.',
'اللهم يسّر حساب فهد، وثقّل ميزانه بالحسنات، وآته كتابه بيمينه.',
'اللهم اجعل لفهد من كل خيرٍ دلّ عليه نصيبًا، وأدم له أجر ما ترك من علمٍ نافع وعملٍ صالح.',
'اللهم اربط على قلوب أهل فهد وأحبابه، وارزقهم الصبر والرضا، واجمعهم به في الفردوس الأعلى.',
'اللهم ارحم فهدًا ووالدينا وجميع موتى المسلمين، واكتب لنا ولهم عفوك ورضوانك.'
]
function collection(e){
let morning=!e,when=e?'أمسينا وأمسى':'أصبحنا وأصبح',period=e?'هذه الليلة':'هذا اليوم',end=e?'ها':'ه',t='لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.'
let rows=[
['آية الكرسي',1,'البقرة ٢٥٥',2],
['الإخلاص والفلق والناس',3,'اقرأ السور الثلاث في كل جولة · أبو داود 5082',112],
[when+' الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، ربِّ أسألك خير ما في '+period+' وخير ما بعد'+end+'، وأعوذ بك من شر ما في '+period+' وشر ما بعد'+end+'، ربِّ أعوذ بك من الكسل وسوء الكِبَر، ربِّ أعوذ بك من عذاب في النار وعذاب في القبر.',1,'مسلم 2723'],
[e?'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.':'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.',1,'حصن المسلم'],
['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي، فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.',1,'سيد الاستغفار · البخاري 6306'],
['اللهم إني '+(e?'أمسيت':'أصبحت')+' أُشهدك، وأُشهد حملة عرشك، وملائكتك، وجميع خلقك، أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدًا عبدك ورسولك.',4],
['اللهم ما '+(e?'أمسى':'أصبح')+' بي من نعمة أو بأحد من خلقك فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر.',1],
['اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت. اللهم إني أعوذ بك من الكفر والفقر، وأعوذ بك من عذاب القبر، لا إله إلا أنت.',3,'أبو داود 5090'],
['حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم.',7,'أثر عن أبي الدرداء · أبو داود 5081'],
['اللهم إني أسألك العفو والعافية في الدنيا والآخرة، اللهم إني أسألك العفو والعافية في ديني ودنياي وأهلي ومالي، اللهم استر عوراتي وآمِن روعاتي، اللهم احفظني من بين يديّ ومن خلفي وعن يميني وعن شمالي ومن فوقي، وأعوذ بعظمتك أن أُغتال من تحتي.',1,'أبو داود 5074'],
['اللهم عالم الغيب والشهادة، فاطر السماوات والأرض، رب كل شيء ومليكه، أشهد أن لا إله إلا أنت، أعوذ بك من شر نفسي ومن شر الشيطان وشِرْكه، وأن أقترف على نفسي سوءًا أو أجرّه إلى مسلم.',1],
['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم.',3],
['رضيت بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا.',3],
['يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين.',1],
[when+' الملك لله رب العالمين، اللهم إني أسألك خير '+period+'، فتح'+end+' ونصر'+end+' ونور'+end+' وبركت'+end+' وهداه'+(e?'ا':'')+'، وأعوذ بك من شر ما في'+end+' وشر ما بعد'+end+'.',1],
[(e?'أمسينا':'أصبحنا')+' على فطرة الإسلام، وعلى كلمة الإخلاص، وعلى دين نبينا محمد ﷺ، وعلى ملة أبينا إبراهيم حنيفًا مسلمًا وما كان من المشركين.',1],
['سبحان الله وبحمده.',100,'مسلم 2692'],
[t,10,'أو مرة واحدة عند الكسل'],
...(morning?[[t,100,'عند الصباح'],['سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته.',3,'مسلم 2726'],['اللهم إني أسألك علمًا نافعًا، ورزقًا طيبًا، وعملًا متقبّلًا.',1,'بعد صلاة الفجر · ابن ماجه 925']]:[]),
['أستغفر الله وأتوب إليه.',100,'في اليوم كله · عدّاد مشترك'],
...(e?[['أعوذ بكلمات الله التامات من شر ما خلق.',3,'إذا أمسى']]:[]),
['اللهم صلِّ وسلِّم على نبينا محمد.',10,'العدد كما في حصن المسلم، وفي ثبوت التحديد خلاف']
];return rows}
function remembrance(i){
let rows=collection(i),stamp=day(),y=scrollY
A.innerHTML=B('كل الأذكار','go(2)')+'<h2>أذكار '+data[i][0]+'</h2><p>بحسب باب أذكار الصباح والمساء في <a href="https://hisnmuslim.com/i/ar/1" target="_blank" rel="noopener">حصن المسلم</a></p><small>تختلف درجات الروايات، والعدّادات للمتابعة. اضغط بعد القراءة.</small>'+rows.map(([t,n,r,s],j)=>{
let k='athar-'+stamp+'-'+(t.startsWith('أستغفر')?'daily':i+'-'+j),v=+L[k]||0
return sec('<small>'+(j+1)+' / '+rows.length+' · '+(r||'حصن المسلم')+'</small><div class="verse" id="dh'+j+'">'+t+'</div><progress value="'+v+'" max="'+n+'"></progress>'+B(v===n?'اكتمل '+n:'قرأت · '+v+' من '+n,"tickZ('"+k+"',"+n+","+i+",false)",'cta')+B('إعادة',"tickZ('"+k+"',"+n+","+i+",true)")+B('مشاركة',"share($('dh"+j+"').innerText)"))
}).join('')
let target=$('dh0')
function fill(){if(target!==$('dh0'))return;target.textContent=S[1].ayahs[254].text;$('dh1').innerHTML=S.slice(111).map(s=>'<h3>'+esc(s.name)+'</h3>'+basmala({s:s.number,numberInSurah:1})+s.ayahs.map(a=>esc(a.text)+' ﴿'+a.numberInSurah+'﴾').join(' ')).join('')}
if(S.length)fill();else{for(let j of [0,1]){$('dh'+j).textContent='جارٍ التحقق من الآيات…';$('dh'+j).parentNode.querySelectorAll('button').forEach(b=>b.disabled=true)}
book().then(()=>{if(target===$('dh0'))remembrance(i)}).catch(()=>{if(target===$('dh0'))for(let j of [0,1])$('dh'+j).innerHTML='تعذر التحقق من النص. '+B('حاول مجددًا','az('+i+')')})}
scrollTo(0,y)}
function tickZ(k,n,i,reset){if(k.includes(day()))L[k]=reset?0:Math.min(n,1+(+L[k]||0));remembrance(i)}
function fahad(){A.innerHTML=B('الأذكار','go(2)')+'<h2>لفهد يوسف الهبوب</h2><p>أدعية عامة بصياغة دعائية، دون عدد محدد.</p>'+prayers.map((p,i)=>sec('<p class="verse">'+p+'</p>'+B('شارك الدعاء','share(prayers['+i+'])'))).join('');scrollTo(0,0)}
function az(i){if(i===7)return fahad();if(i===0||i===1){scrollTo(0,0);return remembrance(i)};if(i===undefined){A.innerHTML='<h2>مختارات من الأذكار والأدعية</h2>'+grid(data.slice(0,8).map((a,j)=>B(a[0],'az('+j+')','tile')).join(''));return}A.innerHTML=B('كل الأذكار','go(2)')+'<h2>'+data[i][0]+'</h2>'+data.map(([m,t,n,r],j)=>{if(m!==data[i][0])return '';let k='z'+day()+j,v=+L[k]||0;return sec('<p class="verse">'+t+'</p><small>'+r+'</small><progress value="'+v+'" max="'+n+'"></progress>'+B(v>=n?'تم': 'المتبقي '+(n-v),"countZ('"+k+"',"+n+","+i+")",'cta')+B('إعادة',"delete L['"+k+"'];az("+i+")")+B('مشاركة','share(data['+j+'][1])'))}).join('')}
function countZ(k,n,i){let y=scrollY;L[k]=Math.min(n,(+L[k]||0)+1);az(i);scrollTo(0,y)}
function beads(){A.innerHTML='<h2>السبحة</h2>'+['سبحان الله','الحمد لله','الله أكبر','أستغفر الله'].map((t,i)=>sec(B(t+' · '+(+L['b'+i]||0),'L.b'+i+'=(+L.b'+i+'||0)+1;beads()','cta')+B('تصفير','L.b'+i+'=0;beads()'))).join('')}
function ward(){let p=+L.done||0,d=+L.duration||30,start=L.start||day(),elapsed=Math.max(1,1+(Date.parse(day())-Date.parse(start))/86400000),target=Math.min(604,L.pages?elapsed*+L.pages:Math.ceil(604*Math.min(d,elapsed)/d))
A.innerHTML='<h2>وردك اليومي</h2>'+sec('<h2>'+Math.floor(p/6.04)+'٪ من الختمة</h2><progress value="'+p+'" max="604"></progress>قرأت '+p+' من 604 صفحات<p>المتبقي حتى نهاية ورد اليوم '+Math.max(0,target-p)+' صفحة</p>'+(p<604?B('قراءة صفحة '+(p+1),'pg('+(p+1)+')','cta')+B('أتممت الصفحة','L.start=L.start||day();L.done='+(p+1)+';ward()'):'تمت الختمة')+B('تراجع','L.done='+Math.max(0,p-1)+';ward()'))+'<h3>بدء خطة جديدة</h3><input type=number id=amount min=1 max=604 value="'+(+L.pages||d)+'">'+B('يومًا للختمة','plan(false)')+B('صفحة يوميًا','plan(true)')}
function plan(p){let n=+$('amount').value;if(n>0&&n<=604&&Number.isInteger(n)&&confirm('بدء ختمة من الصفحة الأولى؟')){L.start=day();L.done=0;L.pages=p?n:'';L.duration=p?Math.ceil(604/n):n;ward()}}
function live(i=0,mode=0){
P.pause();hls?.destroy();hls=null
let id=i?'lsOqkXH9reI':'IsJTAdC3-Jw',u='https://win.holol.com/live/'+(i?'sunnah':'quran')+'/playlist.m3u8'
A.innerHTML='<h2>من رحاب الحرمين</h2>'+grid(['مكة المكرمة','المدينة المنورة'].map((s,j)=>B(s,'live('+j+')',i===j?'on':'')).join(''))+sec('<h3>'+(i?'قناة السنة النبوية':'قناة القرآن الكريم')+'</h3><div id="screen"></div><p id="status" role="status"></p><p><a style="display:block;text-align:center" class="cta" target="_blank" rel="noopener" href="https://www.youtube.com/@'+(i?'SaudiSunnahTv':'SaudiQuranTv')+'/live">فتح البث على القناة الرسمية ↗</a></p>'+B(mode?'مشغل يوتيوب':'جرّب المشغل البديل','live('+i+','+(mode?0:1)+')'))
let screen=$('screen'),status=$('status')
if(!mode){screen.innerHTML='<iframe style="border:0;width:100%;aspect-ratio:16/9;border-radius:16px" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="بث الحرم" src="https://www.youtube.com/embed/'+id+'?playsinline=1&rel=0"></iframe>';status.textContent='اضغط للتشغيل. إذا منع يوتيوب العرض داخل الموقع، افتح القناة مباشرة.';return}
screen.innerHTML='<video id="tv" playsinline controls muted autoplay></video>'
let v=$('tv'),fail=()=>{if(v.isConnected&&!v.currentTime)status.textContent='تعذر بدء البث البديل. استخدم رابط القناة الرسمية.'}
status.textContent='جارٍ الاتصال بالبث البديل…'
v.onplaying=()=>status.textContent='يعمل البث · يمكنك تفعيل الصوت من المشغّل'
v.onerror=()=>status.textContent='تعذّر تشغيل الفيديو. افتح القناة الرسمية.'
v.onwaiting=()=>status.textContent='بانتظار وصول الفيديو…'
setTimeout(fail,12000)
if(v.canPlayType('application/vnd.apple.mpegurl'))v.src=u
else{let start=()=>{if(!v.isConnected)return;if(!window.Hls?.isSupported())return fail();hls=new Hls();hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal&&v.isConnected)status.textContent='انقطع الاتصال بالبث البديل.'});hls.loadSource(u);hls.attachMedia(v)}
if(window.Hls)start();else{let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js';s.onload=start;s.onerror=fail;document.head.append(s)}}}

function more(){A.innerHTML='<h2>المزيد</h2>'+grid(['سورة الكهف','الورد اليومي','السبحة','بث الحرمين','دعاء لفهد','مشاركة'].map((t,i)=>B(t,['read(18)','go(6)','go(7)','go(5)','az(7)','link()'][i],'tile')).join(''))+sec('<h2>تثبيت أَثَر</h2>افتح الرابط في سفاري واضغط مشاركة ثم إضافة إلى الشاشة الرئيسية. في كروم اختر تثبيت التطبيق من القائمة.')+sec('المصحف من Quran.com والفهرسة والتلاوات عبر Al Quran Cloud، والبث عبر يوتيوب وMP3Quran والمواقيت عبر Adhan. يُحفظ التقدم على جهازك. يتطلب التحميل الأول والبث اتصالًا بالإنترنت.')}
calc();go(0);setInterval(()=>{let old=friday;if(day()!==nowDay||times[4]&&Math.abs(times[4]-Date.now())<1200){nowDay=day();calc();if(page===0||page===3)go(page)}tick()},1000)
if(!ad)import('https://cdn.jsdelivr.net/npm/adhan@4.4.3/+esm').then(m=>{ad=m;calc();if(!page||page===3)go(page)}).catch(()=>{})
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js')

