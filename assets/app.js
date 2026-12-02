(()=>{
'use strict';
const STORAGE='blablabear-comparatives-v1';
const $=id=>document.getElementById(id);
const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
let toastTimer;
function toast(msg){const el=$('toast'); if(!el) return; el.textContent=msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}

const DATA={
  comparativeRules:[
    ['most short adjectives (1 syllable)','add -er','small → smaller, young → younger, short → shorter, new → newer'],
    ['adjectives that end in -e','add -r','late → later, nice → nicer, wide → wider'],
    ['adjectives that end in vowel + consonant','double the consonant + add -er','big → bigger, hot → hotter, thin → thinner'],
    ['adjectives that end in -y','change y to i and add -er','dry → drier, easy → easier, friendly → friendlier']
  ],
  superRules:[
    ['most short adjectives (1 syllable)','add -est','small → smallest, young → youngest, fast → fastest'],
    ['adjectives that end in -e','add -st','late → latest, nice → nicest, wide → widest'],
    ['adjectives that end in vowel + consonant','double the consonant + add -est','big → biggest, hot → hottest, thin → thinnest'],
    ['adjectives that end in -y','change y to i and add -est','dry → driest, happy → happiest, early → earliest']
  ],
  overviewRows:[
    ['adjectives with one syllable','add -(e)r: large → larger · small → smaller · fast → faster','add -(e)st: large → the largest · small → the smallest · fast → the fastest'],
    ['adjectives with two or more syllables','use more / less + adjective: useful → more / less useful · expensive → more / less expensive','use the most / the least + adjective: useful → the most / the least useful · interesting → the most / the least interesting'],
    ['irregular adjectives','bad → worse · good → better · far → farther / further · well → better','bad → the worst · good → the best · far → the farthest / the furthest']
  ],
  comparativeSort:{
    id:'comp-sort',
    title:'Sort the adjectives by how the comparative form is built',
    columns:[
      {id:'er', label:'+ -er', sub:'small → smaller'},
      {id:'r', label:'+ -r', sub:'nice → nicer'},
      {id:'double', label:'Double consonant + -er', sub:'big → bigger'},
      {id:'y', label:'-y → -ier', sub:'dry → drier'},
      {id:'more', label:'more / less + adjective', sub:'useful → more / less useful'},
      {id:'irregular', label:'Irregular', sub:'good → better'}
    ],
    words:[
      {word:'small', form:'smaller', col:'er'}, {word:'young', form:'younger', col:'er'}, {word:'high', form:'higher', col:'er'}, {word:'fast', form:'faster', col:'er'},
      {word:'late', form:'later', col:'r'}, {word:'nice', form:'nicer', col:'r'}, {word:'wide', form:'wider', col:'r'}, {word:'large', form:'larger', col:'r'},
      {word:'big', form:'bigger', col:'double'}, {word:'fat', form:'fatter', col:'double'}, {word:'hot', form:'hotter', col:'double'}, {word:'thin', form:'thinner', col:'double'},
      {word:'dry', form:'drier', col:'y'}, {word:'happy', form:'happier', col:'y'}, {word:'early', form:'earlier', col:'y'}, {word:'friendly', form:'friendlier', col:'y'},
      {word:'useful', form:'more / less useful', col:'more'}, {word:'expensive', form:'more / less expensive', col:'more'}, {word:'interesting', form:'more / less interesting', col:'more'}, {word:'beautiful', form:'more / less beautiful', col:'more'},
      {word:'bad', form:'worse', col:'irregular'}, {word:'good', form:'better', col:'irregular'}, {word:'far', form:'farther / further', col:'irregular'}, {word:'well', form:'better', col:'irregular'}
    ]
  },
  superSort:{
    id:'super-sort',
    title:'Sort the adjectives by how the superlative form is built',
    columns:[
      {id:'est', label:'the + -est', sub:'small → the smallest'},
      {id:'st', label:'the + -st', sub:'late → the latest'},
      {id:'double', label:'Double consonant + -est', sub:'big → the biggest'},
      {id:'y', label:'-y → the -iest', sub:'dry → the driest'},
      {id:'most', label:'the most / the least + adjective', sub:'useful → the most useful'},
      {id:'irregular', label:'Irregular', sub:'good → the best'}
    ],
    words:[
      {word:'small', form:'the smallest', col:'est'}, {word:'young', form:'the youngest', col:'est'}, {word:'high', form:'the highest', col:'est'}, {word:'fast', form:'the fastest', col:'est'},
      {word:'late', form:'the latest', col:'st'}, {word:'nice', form:'the nicest', col:'st'}, {word:'wide', form:'the widest', col:'st'}, {word:'large', form:'the largest', col:'st'},
      {word:'big', form:'the biggest', col:'double'}, {word:'fat', form:'the fattest', col:'double'}, {word:'hot', form:'the hottest', col:'double'}, {word:'thin', form:'the thinnest', col:'double'},
      {word:'dry', form:'the driest', col:'y'}, {word:'happy', form:'the happiest', col:'y'}, {word:'early', form:'the earliest', col:'y'}, {word:'friendly', form:'the friendliest', col:'y'},
      {word:'useful', form:'the most / the least useful', col:'most'}, {word:'expensive', form:'the most / the least expensive', col:'most'}, {word:'interesting', form:'the most / the least interesting', col:'most'}, {word:'beautiful', form:'the most / the least beautiful', col:'most'},
      {word:'bad', form:'the worst', col:'irregular'}, {word:'good', form:'the best', col:'irregular'}, {word:'far', form:'the farthest / the furthest', col:'irregular'}, {word:'well', form:'the best', col:'irregular'}
    ]
  },
  elephantErrors:[
    {key:'e1', wrong:'more small', correct:'smaller', options:['smaller','more smaller','smallest']},
    {key:'e2', wrong:'the most far', correct:'the furthest', options:['the furthest','more far','the farther']},
    {key:'e3', wrong:'the goodest', correct:'the best', options:['the best','the better','the most good']},
    {key:'e4', wrong:'the most bad', correct:'the worst', options:['the worst','worse','the baddest']},
    {key:'e5', wrong:'more lazier', correct:'lazier', options:['lazier','more lazy','the laziest']},
    {key:'e6', wrong:'friendlyer', correct:'friendlier', options:['friendlier','more friendlier','the friendliest']}
  ],
  animalTalk:[
    {q:'How does an animal’s life in the wild compare to living in a modern zoo or sanctuary?', words:[['harsh','суворий'],['secure','безпечний'],['restrictive','обмежувальний']], structure:'The [comparative] a wild habitat becomes, the [comparative] it is for ... to ...'},
    {q:'How does owning a high-maintenance exotic pet compare to having an independent pet like a cat?', words:[['demanding','вимогливий'],['rewarding','той, що приносить віддачу'],['time-consuming','затратний за часом']], structure:'The more [adjective] a pet is, the more [adjective] ...'},
    {q:'Why do some people prefer adopting a rescue dog with a difficult past rather than buying a purebred puppy?', words:[['loyal','вірний'],['unpredictable','непередбачуваний'],['grateful','вдячний']], structure:'Even though rescue dogs can be slightly more [adjective] at first, they often turn out to be the [superlative] companions.'}
  ],
  carTalk:[
    {q:'When it comes to long-distance road trips, is it better to travel in a spacious SUV or a fast sports coupé?', words:[['practical','практичний'],['exhausting','виснажливий'],['spacious','просторий']], structure:'...is considerably more [adjective] than..., especially when...'},
    {q:'Classic American muscle cars vs. modern electric supercars: which ones give a better driving experience, and why?', words:[['soulful','атмосферний'],['raw','неприборканий'],['predictable','передбачуваний']], structure:'...is infinitely more [adjective] than..., even though...'},
    {q:'How does driving a manual transmission car compare to driving an automatic, especially for someone who genuinely loves cars?', words:[['engaging','захопливий'],['convenient','зручний'],['responsive','чутливий']], structure:'Even though an automatic is infinitely more [adjective] in heavy traffic, a manual is far more [adjective] because...'}
  ],
  mcq:[
    {id:1,group:'Part 1 · Ford v Ferrari',q:'During the 1966 Le Mans race, the Ford GT40 Mk II proved to be ________ than many of its competitors, helping Ford achieve a historic victory.',o:['significantly more competitive','much competitiver','by far the most competitive','as competitive'],a:0},
    {id:2,group:'Part 1 · Ford v Ferrari',q:'Ken Miles understood that, with all other factors being equal, ________ the car was, the easier it would be to improve its acceleration.',o:['the lightest','lighter','the lighter','as light'],a:2},
    {id:3,group:'Part 1 · Ford v Ferrari',q:'After the failed Ferrari acquisition, beating the Italian company became ________ goal for Henry Ford II.',o:['the more important','by far the most important','much more importantly','the importantest'],a:1},
    {id:4,group:'Part 1 · Ford v Ferrari',q:'While Ferrari\'s V12 engines were technically sophisticated, Ford\'s 7.0-litre V8 was ________ on straightaways.',o:['nowhere near as powerful','far more powerful','the most powerfully','much powerful'],a:1},
    {id:5,group:'Part 1 · Ford v Ferrari',q:'Carroll Shelby knew that finding a driver ________ Ken Miles would be nearly impossible before the race in France.',o:['as skilled as','more skilled that','the most skilled than','so skilled like'],a:0},
    {id:6,group:'Part 1 · Ford v Ferrari',q:'The brake rotors on the GT40 heated up ________ during night laps than the engineers had initially calculated.',o:['far more rapidly','much rapidlier','the most rapidly','as rapid'],a:0},
    {id:7,group:'Part 1 · Ford v Ferrari',q:'Ford\'s decision to arrange a photo finish at Le Mans in 1966 led to one of ________ results in motorsport history.',o:['the most controversial','more controversial','the controversials','much controversial'],a:0},
    {id:8,group:'Part 2 · Cars & Automotive Engineering',q:'Modern carbon-ceramic brakes are often ________ than traditional steel discs under demanding driving conditions, though they come at a steep price.',o:['considerably more durable','much durabler','by far the most durable','so durable'],a:0},
    {id:9,group:'Part 2 · Cars & Automotive Engineering',q:'If two otherwise identical cars have the same engine power, ________ their aerodynamic drag, the easier it is for them to reach higher speeds.',o:['The lowest','Lower','The lower','As low'],a:2},
    {id:10,group:'Part 2 · Cars & Automotive Engineering',q:'In my opinion, a naturally aspirated V10 engine sounds ________ than a modern turbocharged hybrid powertrain.',o:['far better','much more good','the best','far well'],a:0},
    {id:11,group:'Part 2 · Cars & Automotive Engineering',q:'Thanks to instant torque, many high-performance electric vehicles accelerate off the line ________ than conventional petrol-powered cars of similar size.',o:['significantly more quickly','much more quick','the quickest','as quick'],a:0},
    {id:12,group:'Part 2 · Cars & Automotive Engineering',q:'Among all classic American muscle cars, the 1969 Dodge Charger remains one of ________ icons ever built.',o:['the most recognizable','more recognizable','the recognizablest','far recognizable'],a:0},
    {id:13,group:'Part 2 · Cars & Automotive Engineering',q:'Driving a rear-wheel-drive sports car in heavy rain is ________ than driving it on a dry road.',o:['far trickier','far trickiest','the trickiest','tricky as'],a:0},
    {id:14,group:'Part 2 · Cars & Automotive Engineering',q:'Even the ________ luxury SUVs struggle to match the cornering stability of a low-slung sports coupé.',o:['most advanced','more advanced','advancest','much advanced'],a:0},
    {id:15,group:'Part 3 · Animals & Wildlife',q:'The peregrine falcon is ________ animal on Earth, reaching speeds of over 300 km/h during its hunting dive.',o:['by far the fastest','much faster','the most fast','faster than'],a:0},
    {id:16,group:'Part 3 · Animals & Wildlife',q:'Chimpanzees and bonobos are genetically ________ to humans than gorillas are.',o:['far closer','much more close','the closest','as close'],a:0},
    {id:17,group:'Part 3 · Animals & Wildlife',q:'________ an animal\'s natural habitat becomes, the harder it is for predators to find enough prey.',o:['The more fragmented','The most fragmented','More fragmented','Fragmenteder'],a:0},
    {id:18,group:'Part 3 · Animals & Wildlife',q:'A blue whale\'s heart is ________ than a human heart, weighing around 180 kilograms in some individuals.',o:['considerably heavier','much more heavy','the heaviest','heaviest'],a:0},
    {id:19,group:'Part 3 · Animals & Wildlife',q:'A hippopotamus is ________ than it might appear, especially when it feels threatened or is protecting its young.',o:['considerably more dangerous','the most dangerous','much dangerouser','as dangerous'],a:0},
    {id:20,group:'Part 3 · Animals & Wildlife',q:'The mimic octopus is ________ at disguising itself than many other marine animals, thanks to its ability to imitate different species.',o:['far better','the best','more good','much well'],a:0}
  ],
  fordErrors:[
    {key:'f1', wrong:'more intense', correct:'most intense', options:['most intense','intensest','more intensest']},
    {key:'f2', wrong:'most successful than', correct:'more successful than', options:['more successful than','the most successful of','as successful than']},
    {key:'f3', wrong:'more competitive', correct:'competitive', options:['competitive','more competitive','the most competitive']},
    {key:'f4', wrong:'more faster', correct:'faster', options:['faster','more fast','the fastest']},
    {key:'f5', wrong:'difficulter', correct:'more difficult', options:['more difficult','difficulter','most difficult']},
    {key:'f6', wrong:'less stable as', correct:'less stable than', options:['less stable than','not as stable from','least stable as']},
    {key:'f7', wrong:'more lighter', correct:'lighter', options:['lighter','more light','the lightest']},
    {key:'f8', wrong:'most talentedest', correct:'most talented', options:['most talented','talentest','more talentedest']},
    {key:'f9', wrong:'more better', correct:'better', options:['better','more good','best']},
    {key:'f10', wrong:'more quicker', correct:'quicker', options:['quicker','more quick','quickest']},
    {key:'f11', wrong:'most fastest', correct:'fastest', options:['fastest','most fast','faster']},
    {key:'f12', wrong:'by far more important', correct:'by far the most important', options:['by far the most important','by far importanter','much most important']},
    {key:'f13', wrong:'more dramatic as', correct:'more dramatic than', options:['more dramatic than','dramatic as','the most dramatic than']}
  ]
};

const TOTAL=24+24+6+20+13;
const state={student:'',notes:{},sorts:{'comp-sort':{},'super-sort':{}},errors:{},mcq:{}};
let armedSort=null;

function load(){try{const raw=JSON.parse(localStorage.getItem(STORAGE)); if(!raw) return; if(typeof raw.student==='string') state.student=raw.student; if(raw.notes&&typeof raw.notes==='object') state.notes=raw.notes; if(raw.sorts&&typeof raw.sorts==='object') state.sorts=raw.sorts; if(raw.errors&&typeof raw.errors==='object') state.errors=raw.errors; if(raw.mcq&&typeof raw.mcq==='object') state.mcq=raw.mcq;}catch(e){}}
function save(){localStorage.setItem(STORAGE,JSON.stringify(state)); updateSummary();}
load();

function sec(id, num, title, desc, tag, body){return `<section id="${id}" class="card"><div class="card-head"><div><div class="eyebrow">${E(num)}</div><h2>${E(title)}</h2><p>${desc}</p></div>${tag?`<span class="tag">${E(tag)}</span>`:''}</div>${body}</section>`}
function noteArea(key, placeholder='Your notes...'){return `<textarea class="note-input" data-note="${key}" placeholder="${E(placeholder)}">${E(state.notes[key]||'')}</textarea>`}
function renderIntroBlend(){return sec('intro-blend','01 / See the idea','A visual way to compare','A quick warm-up before the rules. Notice how the image and sentence show both a comparative form and a superlative form.','soft start',`
<div class="blend-stage">
  <div class="blend-image-wrap"><img src="assets/bears-compare.jpg" alt="An illustration comparing a black bear, brown bear and polar bear with a sample sentence"></div>
  <div class="blend-copy"><strong>Brown bears are larger than black bears, but the polar bear is the largest of the bears.</strong><br>This lesson will help you build forms like <em>larger than</em>, <em>the largest</em>, <em>more useful</em> and <em>the most useful</em> naturally and accurately.</div>
</div>`)}
function table3(rows){return `<div class="mini-table">${[['ADJECTIVE','→','FORM / EXAMPLES'],...rows].map((r,i)=>`<div class="row">${r.map((x,j)=>`<div${j===1?' class="arrow"':''}>${x}</div>`).join('')}</div>`).join('')}</div>`}
function renderComparatives(){return sec('comparatives-rules','02 / Build comparatives','Comparative adjectives','Use comparative adjectives when you compare <strong>two</strong> people, things or situations.','rules',`
<div class="rule-grid">
  <div class="rule-box">
    <h3>How to form comparatives</h3>
    ${table3(DATA.comparativeRules)}
    <div class="callout-banner"><strong>Longer adjectives:</strong> with many two-syllable adjectives and with adjectives of three or more syllables, we normally use <strong>more + adjective</strong>: <em>more useful, more modern, more exciting, more expensive</em>.</div>
  </div>
  <div class="rule-box">
    <h3>How to use comparatives</h3>
    <ul>
      <li>We usually use <strong>than</strong> after comparative adjectives: <em>Modern machines are smaller than old ones.</em></li>
      <li>After <strong>than</strong>, we usually say <em>me / him / her / us / them</em>, not <em>I / he / she</em>: <em>Maria is taller than her.</em></li>
      <li>We can also use a subject pronoun if we add a verb: <em>Maria is taller than she is.</em></li>
      <li>We often use comparatives in the pattern <strong>the + comparative, the + comparative</strong>: <em>The lighter the car is, the easier it is to accelerate.</em></li>
    </ul>
  </div>
</div>
<div class="warning-merge">
  <h3>Two easy mistakes to avoid</h3>
  <div class="xline"><b>✗</b> Don’t add <strong>-er</strong> to adjectives like <em>useful, interesting, beautiful</em>. Say <em>more useful</em>, not <em>usefuller</em>.</div>
  <div class="xline"><b>✗</b> Don’t use <strong>more</strong> with an adjective that is already comparative. Say <em>taller</em>, not <em>more taller</em>.</div>
  <div class="checkline"><b>✓</b> Correct model: <em>Mobile phones are more useful than cameras, and Charlotte is taller than Susie.</em></div>
</div>`)}
function renderSuperlatives(){return sec('superlatives-rules','03 / Build superlatives','Superlative adjectives','Use superlative adjectives when you compare <strong>one</strong> person or thing with a whole group.','rules',`
<div class="rule-grid">
  <div class="rule-box">
    <h3>How to form superlatives</h3>
    ${table3(DATA.superRules)}
    <div class="callout-banner"><strong>Longer adjectives:</strong> with many adjectives of two or more syllables we use <strong>the most / the least + adjective</strong>: <em>the most useful, the most exciting, the least expensive</em>.</div>
  </div>
  <div class="rule-box">
    <h3>How to use superlatives</h3>
    <ul>
      <li>We usually use <strong>the</strong> before superlatives: <em>the fastest roller coaster</em>.</li>
      <li>We can also use a possessive adjective: <em>my oldest friend</em>, <em>your happiest memory</em>.</li>
      <li>Irregular forms: <em>good → the best</em>, <em>bad → the worst</em>, <em>far → the farthest / the furthest</em>.</li>
      <li>We often use superlatives with experience patterns: <em>the best book I’ve ever read</em>, <em>the most expensive thing you’ve ever bought</em>.</li>
    </ul>
  </div>
</div>`)}
function renderOverview(){
 let html=`<div class="overview-table">`;
 html+=`<div class="head"></div><div class="head">COMPARATIVE (two things)</div><div class="head">SUPERLATIVE (more than two things)</div>`;
 DATA.overviewRows.forEach(r=>{html+=`<div class="left" data-label="Type">${r[0]}</div><div data-label="Comparative">${r[1]}</div><div data-label="Superlative">${r[2]}</div>`});
 html+=`</div>`;
 html+=`<div class="callout-banner"><strong>Superlative note:</strong> after a superlative we usually use <strong>in</strong> before a singular place or group name (<em>the largest creature in the world</em>) and <strong>of</strong> before plural nouns (<em>the oldest of the players</em>).</div>`;
 return sec('big-table','04 / Big overview table','Comparative and superlative forms together','A clear map of the main patterns. Use it as a quick reference before the tasks.','overview',html);
}
function renderSortTask(task,id,title,num){return sec(id,num,title,`${E(task.title)} Drag a word into the correct column, or tap a word and then tap a column.`,`24 items`,`
<p class="sort-tip">If a word is in the correct column, it turns green and shows its correct form. If it is in the wrong column, it turns red. You can move it again whenever you want.</p>
<div class="sort-board" id="${task.id}"></div>
<div class="section-foot"><span class="sort-summary" id="${task.id}-summary"></span><button class="reset" type="button" data-reset-sort="${task.id}">↻ Reset this task</button></div>`)}

function elephantSVG(){return `<svg viewBox="0 0 440 500" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect width="440" height="500" rx="28" fill="#FFF8EA"/>
  <ellipse cx="220" cy="435" rx="120" ry="26" fill="#E4D3B3"/>
  <ellipse cx="240" cy="230" rx="110" ry="92" fill="#B8B6B1"/>
  <ellipse cx="160" cy="220" rx="55" ry="62" fill="#C8C3BD"/>
  <ellipse cx="312" cy="206" rx="70" ry="58" fill="#B8B6B1"/>
  <path d="M288 232c28 5 50 35 36 72-11 29-42 43-68 36 28-13 35-35 27-58-5-15-16-24-28-32 9-8 18-14 33-18z" fill="#A8A69F"/>
  <path d="M323 292c25 38 13 87-11 109-17 15-47 24-76 8 40-1 69-28 61-70-3-17-10-28-22-39l48-8z" fill="#A8A69F"/>
  <ellipse cx="319" cy="300" rx="21" ry="19" fill="#908C84"/>
  <circle cx="301" cy="194" r="8" fill="#3F332A"/>
  <circle cx="297" cy="191" r="2.5" fill="#fff"/>
  <path d="M281 218c10 11 18 25 22 38" stroke="#8B7F70" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M127 242c-10 49 14 104 55 121 31 12 73 3 101-20-52 11-98-14-107-54-7-31 9-48 23-62l-72 15z" fill="#A8A69F"/>
  <rect x="170" y="305" width="34" height="120" rx="16" fill="#A8A69F"/>
  <rect x="226" y="310" width="34" height="117" rx="16" fill="#A8A69F"/>
  <rect x="286" y="304" width="34" height="123" rx="16" fill="#A8A69F"/>
  <rect x="124" y="302" width="34" height="123" rx="16" fill="#A8A69F"/>
  <rect x="118" y="414" width="46" height="18" rx="9" fill="#8B847A"/>
  <rect x="167" y="414" width="46" height="18" rx="9" fill="#8B847A"/>
  <rect x="222" y="417" width="46" height="18" rx="9" fill="#8B847A"/>
  <rect x="281" y="416" width="46" height="18" rx="9" fill="#8B847A"/>
  <path d="M309 234l18 13" stroke="#EDE6D8" stroke-width="10" stroke-linecap="round"/>
  <path d="M316 240l20 16" stroke="#EDE6D8" stroke-width="6" stroke-linecap="round"/>
  <path d="M286 141c16 17 24 39 25 62" stroke="#A39C91" stroke-width="8" stroke-linecap="round"/>
  <path d="M96 140c27-44 86-70 145-70 67 0 132 34 160 86" fill="none" stroke="#E7D7B7" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 16"/>
  <circle cx="120" cy="119" r="9" fill="#E8D1A7"/>
  <circle cx="138" cy="95" r="7" fill="#DCCAA1"/>
  <circle cx="363" cy="117" r="9" fill="#E8D1A7"/>
</svg>`}

function errorTokensParagraph(text, arr){let out=E(text); arr.forEach(item=>{out=out.replace(item.wrong, `<button type="button" class="error-token" data-error="${item.key}">${item.wrong}</button>`)}); return out}
function renderErrorText(id,num,title,desc,items,text){return sec(id,num,title,desc,`${items.length} mistakes`,`
<div class="error-hunt">
  <div>
    <div class="error-text">
      <p>${errorTokensParagraph(text,items)}</p>
    </div>
    <div id="${id}-popup"></div>
    <p class="inline-hint">Tap a highlighted mistake. Then choose the best correction.</p>
  </div>
  <div class="illustration-card">${elephantSVG()}<p>A little speaking-and-grammar safari: spot the wrong form, choose the best correction and watch your text grow clearer.</p></div>
</div>`)}
function renderPatterns(){return sec('extra-patterns','08 / More comparison patterns','Equal, similar, different and stronger comparisons','These structures help you compare things in a more natural and flexible way.','patterns',`
<div class="pattern-grid">
  <div class="pattern-card"><h3>Equal quality</h3><div class="formula">as + adjective + as</div><p>Use it when two things have the same quality.</p><p><em>The rabbits are as expensive as the guinea pigs.</em></p><p><strong>Negative:</strong> <em>not as / not so + adjective + as</em> — <em>The kittens aren’t as cheap as the guinea pigs.</em></p><p><strong>Small / big difference:</strong> <em>almost as</em>, <em>not quite as</em>, <em>not nearly as</em>.</p></div>
  <div class="pattern-card"><h3>Same, similar and different</h3><div class="formula">the same as · similar to · different from</div><p><em>The price of the rabbits and the guinea pigs is the same.</em></p><p><em>Indian elephants are similar to African elephants, but they’re a bit smaller.</em></p><p><em>Tigers are different from leopards.</em></p><p>After these expressions we use nouns or pronouns, not adjectives.</p></div>
  <div class="pattern-card"><h3>Make comparisons stronger</h3><div class="formula">much / a lot / far + comparative</div><p><em>The tortoise is much more expensive than the other animals.</em></p><p><em>New York is a lot bigger than Paris.</em></p><p><strong>With superlatives:</strong> <em>by far</em> — <em>He’s by far the tallest student in the class.</em></p></div>
  <div class="pattern-card"><h3>Make comparisons weaker</h3><div class="formula">a bit / slightly / a little + comparative</div><p><em>The rabbits are slightly cheaper than the kittens.</em></p><p><strong>Soft superlatives:</strong> <em>one of</em> / <em>among</em> — <em>This is one of the best hospitals in the country.</em> <em>Julie is among the cleverest of our students.</em></p></div>
</div>`)}
function renderTalkCars(){return sec('talk-cars','09 / Let’s talk','Cars, comfort and driving style','Tap each car to reveal a speaking card. Use the helpful words and the target structure.','3 prompts',`${renderRevealQuestions(DATA.carTalk,'car')}`)}
function renderRevealQuestions(items,mode){return `<div class="reveal-grid">${items.map((x,i)=>{
  if(mode==='car') return `<div class="qgroup"><p class="topic-counter">QUESTION ${String(i+1).padStart(2,'0')} · CLICK THE CAR TO REVEAL</p><div class="question-stage" id="${mode}-q${i}"><div class="hidden-question"><strong>${E(x.q)}</strong><div class="helper-words">${x.words.map(w=>`<span>${E(w[0])} — ${E(w[1])}</span>`).join('')}</div><div class="structure-box"><strong>Target structure:</strong> ${E(x.structure)}</div></div><button type="button" class="car-cover" data-reveal="${mode}-q${i}" aria-label="Reveal question ${i+1}"><img src="assets/${i%2===0?'ford':'ferrari'}-car.svg" alt="Classic car"><small>Tap the car to uncover the question ↗</small></button></div><button type="button" class="reveal-again" data-cover="${mode}-q${i}">↺ Show the car again</button>${noteArea(`${mode}-${i}`,'Your ideas or speaking notes...')}</div>`;
  return `<div class="flower-stage" id="${mode}-q${i}"><div class="flower-message"><strong>${E(x.q)}</strong><div class="helper-words">${x.words.map(w=>`<span>${E(w[0])} — ${E(w[1])}</span>`).join('')}</div><div class="structure-box"><strong>Target structure:</strong> ${E(x.structure)}</div>${noteArea(`${mode}-${i}`,'Your ideas or speaking notes...')}</div><button type="button" class="flower-cover" data-reveal="${mode}-q${i}"><span class="flower-btn"><span class="flower-icon"><span></span></span>Tap the flower to uncover the question ↗</span></button></div>`;
}).join('')}</div>`}
function renderMCQ(){
 const groups=[]; DATA.mcq.forEach(q=>{if(!groups.find(g=>g.name===q.group)) groups.push({name:q.group,items:[]}); groups.find(g=>g.name===q.group).items.push(q)});
 let html=''; groups.forEach((g,gi)=>{html+=`<h3 class="section-subtitle">${E(g.name)}</h3>`; g.items.forEach(q=>{const ans=state.mcq[q.id]; html+=`<div class="mcq-item" id="mcq-${q.id}"><div class="mcq-question"><span class="mcq-id">${q.id}</span><span>${E(q.q)}</span></div><div class="mcq-options">${q.o.map((opt,i)=>{let cls='option'; if(ans!==undefined){if(ans===i) cls+=' selected '+(i===q.a?'good':'bad'); else if(i===q.a) cls+=' correct-answer';} return `<button type="button" class="${cls}" data-mcq="${q.id}:${i}" ${ans!==undefined?'disabled':''}><b>${String.fromCharCode(65+i)}</b> <span>${E(opt)}</span></button>`}).join('')}</div><div class="feedback ${ans===undefined?'':ans===q.a?'good':'bad'}">${ans===undefined?'':ans===q.a?'Correct!':'Not quite. The correct answer is '+String.fromCharCode(65+q.a)+'.'}</div></div>`})});
 return sec('mcq-test','10 / Grammar challenge','Choose the best answer','As soon as you click an option, you will immediately see whether it is correct.','20 questions',html+`<div class="section-foot"><span class="count-hint" id="mcq-summary"></span><button class="reset" type="button" data-reset-mcq="1">↻ Reset this task</button></div>`)
}
function renderTalkAnimals(){return sec('talk-animals','11 / Pause and speak','Animals, habitats and care','Tap each flower and discuss the question using the helpful words and structures.','3 prompts',renderRevealQuestions(DATA.animalTalk,'flower'))}
function renderFordFix(){const text=`In the 1960s, the competition between Ford and Ferrari became one of the more intense rivalries in motorsport history.
Ferrari was considered the most successful than many other racing teams, while Ford was determined to prove that American cars could be just as more competitive as European ones.
Henry Ford II believed that building a more faster racing car would help his company gain international recognition. However, the engineers soon realised that creating a reliable vehicle was much difficulter than they had expected.
The GT40 was powerful, but its early versions were far less stable as Ferrari's cars when cornering at high speeds. The team understood that the more lighter the vehicle became, the easier it would be to improve its acceleration.
Ken Miles was one of the most talentedest drivers on the team. His experience made him considerably more better at identifying technical problems than many other drivers.
After months of testing, Ford developed a car that was significantly more quicker and more reliable than before.
By 1966, the GT40 had become one of the most fastest racing cars in the world.
For Ford, winning Le Mans was by far more important goal than simply selling more cars.
The final race was even more dramatic as anyone had predicted, proving that success depends on much more than money alone.`;
 return sec('ford-fix','12 / Edit the article','The Race to Become the Best','Tap every wrong form and choose the best correction.','13 mistakes',`
<div class="error-text"><p>${errorTokensParagraph(text,DATA.fordErrors)}</p></div>
<div id="ford-fix-popup"></div>
<p class="inline-hint">If your choice is correct, the wrong part will change and turn green. If you choose a wrong option, it will turn red.</p>`)}
function renderResults(){return `<section id="results" class="results-panel"><div class="results-inner"><div class="eyebrow">13 / My results</div><h2>Your grammar pit stop</h2><p>Check how much you have already answered and how many items are correct. You can download a PDF report at the end.</p><div class="results-summary"><div class="metric"><strong id="metric-correct">0</strong><span>correct</span></div><div class="metric"><strong id="metric-answered">0</strong><span>answered</span></div><div class="metric"><strong id="metric-score">0%</strong><span>overall score</span></div></div><label class="name-field">Student name (optional)<input type="text" id="student-name" value="${E(state.student)}" placeholder="Write the student's name here"></label><div class="results-actions"><button class="button button-solid" type="button" id="download-pdf">Download PDF report</button><button class="button button-quiet" type="button" id="print-report-btn">Print report</button><button class="button button-quiet" type="button" id="reset-all">Start everything again</button></div><p class="results-notice small-note">The report is created directly in your browser. Notes from discussion tasks are included if you type them in.</p></div></section>`}

function renderAll(){
 $('lesson-sections').innerHTML = [
  renderIntroBlend(),renderComparatives(),renderSuperlatives(),renderOverview(),
  renderSortTask(DATA.comparativeSort,'sort-comparative','Comparative Adjectives Sorting Table','05 / Sort and notice'),
  renderSortTask(DATA.superSort,'sort-superlative','Superlative Adjectives Sorting Table','06 / Sort and notice'),
  renderErrorText('elephant-fix','07 / Find and repair','Spot the mistakes in the elephant text','Click the mistake, choose the best correction and improve the text.',DATA.elephantErrors,
  `We only have four working elephants here at Songklan so it is more small than the other elephant farms in the area. The largest elephant farm in this part of Thailand has 30 elephants! The four elephants here have different backgrounds and personalities. Mao-Mao travelled the most far; he came from Chiang Rai in the north of the country. Changra is the goodest worker, he loves lifting wood. But he's very greedy. He eats a lot more than the others! Selma is the most bad worker, she's very lazy. She's only eighteen years old but each year she gets lazier and more lazier! Tanan is friendlyer than the other elephants; she really loves people.`),
  renderPatterns(),renderTalkCars(),renderMCQ(),renderTalkAnimals(),renderFordFix(),renderResults()
 ].join('');
 renderSortBoard(DATA.comparativeSort); renderSortBoard(DATA.superSort); bindEvents(); initNav(); updateSummary();
}

function getTaskState(task){if(!state.sorts[task.id]) state.sorts[task.id]={}; return state.sorts[task.id]}
function renderSortBoard(task){const root=$(task.id); if(!root) return; const placements=getTaskState(task); const placed=new Set(Object.keys(placements));
 const bank=task.words.filter(w=>!placed.has(w.word)).map(w=>renderChip(task,w,null)).join('');
 root.innerHTML=`<div class="chip-bank" data-sort-bank="${task.id}">${bank || '<span class="inline-hint">All words have been placed. Great!</span>'}</div><div class="cat-grid">${task.columns.map(col=>`<div class="cat-col"><div class="cat-head">${E(col.label)}<span class="cat-sub">${E(col.sub)}</span></div><div class="cat-body" data-sort-drop="${task.id}:${col.id}">${task.words.filter(w=>placements[w.word]===col.id).map(w=>renderChip(task,w,col.id)).join('')}</div></div>`).join('')}</div>`;
 const stats=sortStats(task); const sum=$(task.id+'-summary'); if(sum) sum.textContent=`${stats.answered} / ${task.words.length} placed · ${stats.correct} correct`;
}
function renderChip(task,item,currentCol){const good=currentCol&&currentCol===item.col; const bad=currentCol&&currentCol!==item.col; return `<button type="button" class="word-chip${good?' good':''}${bad?' bad':''}${armedSort&&armedSort.task===task.id&&armedSort.word===item.word?' active':''}" draggable="true" data-sort-chip="${task.id}:${item.word}">${E(item.word)}${good?`<span class="arrow-form">→ ${E(item.form)}</span>`:''}</button>`}
function sortStats(task){const placements=getTaskState(task); let answered=0,correct=0; task.words.forEach(w=>{const p=placements[w.word]; if(p){answered++; if(p===w.col) correct++;}}); return {answered,correct,total:task.words.length}}

function errorStats(prefix, items){let answered=0, correct=0; items.forEach(x=>{const st=state.errors[x.key]; if(st){answered++; if(st===x.correct) correct++;}}); return {answered,correct,total:items.length}}
function mcqStats(){let answered=0,correct=0; DATA.mcq.forEach(q=>{if(state.mcq[q.id]!==undefined){answered++; if(state.mcq[q.id]===q.a) correct++;}}); return {answered,correct,total:DATA.mcq.length}}
function calculate(){const a=sortStats(DATA.comparativeSort), b=sortStats(DATA.superSort), c=errorStats('e',DATA.elephantErrors), d=mcqStats(), e=errorStats('f',DATA.fordErrors); const answered=a.answered+b.answered+c.answered+d.answered+e.answered; const correct=a.correct+b.correct+c.correct+d.correct+e.correct; return {answered,correct,total:TOTAL, groups:{comparative:a, superlative:b, elephant:c, mcq:d, ford:e}}}
function updateSummary(){const c=calculate(); $('sidebar-score').textContent=`${c.answered} / ${c.total} answered · ${c.correct} correct`; $('progress-fill').style.width=Math.round(c.answered/c.total*100)+'%'; if($('metric-correct')) $('metric-correct').textContent=c.correct; if($('metric-answered')) $('metric-answered').textContent=c.answered; if($('metric-score')) $('metric-score').textContent=(c.total?Math.round(c.correct/c.total*100):0)+'%'; if($('mcq-summary')) $('mcq-summary').textContent=`${c.groups.mcq.answered} / ${c.groups.mcq.total} answered · ${c.groups.mcq.correct} correct`; }

function showErrorOptions(key, sectionId){const item=[...DATA.elephantErrors,...DATA.fordErrors].find(x=>x.key===key); if(!item) return; const host=$(sectionId+'-popup'); if(!host) return; host.innerHTML=`<div class="option-popup">${item.options.map((opt,i)=>`<button type="button" class="popup-choice" data-error-choice="${item.key}:${opt}">${String.fromCharCode(65+i)}. ${E(opt)}</button>`).join('')}</div>`; const token=document.querySelector(`[data-error="${item.key}"]`); token?.scrollIntoView({block:'nearest'});
}
function resolveError(key, choice){const item=[...DATA.elephantErrors,...DATA.fordErrors].find(x=>x.key===key); if(!item) return; state.errors[key]=choice; save(); const token=document.querySelector(`[data-error="${key}"]`); if(token){if(choice===item.correct){token.textContent=item.correct; token.classList.add('resolved-good'); token.classList.remove('resolved-bad');} else {token.textContent=choice; token.classList.add('resolved-bad'); token.classList.remove('resolved-good');} token.disabled=true; token.removeAttribute('data-error');} const pop1=$('elephant-fix-popup'); const pop2=$('ford-fix-popup'); if(pop1) pop1.innerHTML=''; if(pop2) pop2.innerHTML=''; updateSummary();}
function hydrateErrors(){[...DATA.elephantErrors,...DATA.fordErrors].forEach(item=>{const answer=state.errors[item.key]; if(answer!==undefined){const token=document.querySelector(`[data-error="${item.key}"]`); if(token){token.textContent=answer===item.correct?item.correct:answer; token.classList.add(answer===item.correct?'resolved-good':'resolved-bad'); token.disabled=true; token.removeAttribute('data-error');}}})}

function bindEvents(){
 document.querySelectorAll('[data-note]').forEach(el=>el.addEventListener('input',e=>{state.notes[e.target.dataset.note]=e.target.value; save()}));
 $('student-name')?.addEventListener('input',e=>{state.student=e.target.value; save()});
 document.addEventListener('click',e=>{
   const reveal=e.target.closest('[data-reveal]'); if(reveal){ const id=reveal.dataset.reveal; $(id)?.classList.add('revealed'); return; }
   const cover=e.target.closest('[data-cover]'); if(cover){ $(cover.dataset.cover)?.classList.remove('revealed'); return; }
   const chip=e.target.closest('[data-sort-chip]'); if(chip){ const [taskId,word]=chip.dataset.sortChip.split(':'); armedSort={task:taskId,word}; renderSortBoard(taskId==='comp-sort'?DATA.comparativeSort:DATA.superSort); return; }
   const drop=e.target.closest('[data-sort-drop]'); if(drop && armedSort){ const [taskId,col]=drop.dataset.sortDrop.split(':'); if(taskId===armedSort.task){ getTaskState(taskId==='comp-sort'?DATA.comparativeSort:DATA.superSort)[armedSort.word]=col; armedSort=null; renderSortBoard(taskId==='comp-sort'?DATA.comparativeSort:DATA.superSort); save(); } return; }
   const err=e.target.closest('[data-error]'); if(err){ const section=err.closest('section').id; showErrorOptions(err.dataset.error,section); return; }
   const choice=e.target.closest('[data-error-choice]'); if(choice){ const [key,...rest]=choice.dataset.errorChoice.split(':'); resolveError(key,rest.join(':')); return; }
   const mcq=e.target.closest('[data-mcq]'); if(mcq){ const [qid,opt]=mcq.dataset.mcq.split(':').map(Number); if(state.mcq[qid]===undefined){ state.mcq[qid]=opt; save(); renderMCQSection(qid); } return; }
   const resetSort=e.target.closest('[data-reset-sort]'); if(resetSort){ state.sorts[resetSort.dataset.resetSort]={}; armedSort=null; renderSortBoard(resetSort.dataset.resetSort==='comp-sort'?DATA.comparativeSort:DATA.superSort); save(); return; }
   const resetMCQ=e.target.closest('[data-reset-mcq]'); if(resetMCQ){ state.mcq={}; const sec=$('mcq-test'); if(sec){ const wrap=document.createElement('div'); wrap.innerHTML=renderMCQ(); sec.replaceWith(wrap.firstElementChild); } save(); updateSummary(); toast('MCQ task reset'); return; }
   if(e.target.id==='download-pdf'){downloadPDF(); return;}
   if(e.target.id==='print-report-btn'){printReport(); return;}
   if(e.target.id==='reset-all'){if(confirm('Clear all answers and notes on this device?')){localStorage.removeItem(STORAGE); location.reload()} return;}
 });
 document.addEventListener('dragstart',e=>{const chip=e.target.closest('[data-sort-chip]'); if(!chip) return; e.dataTransfer.setData('text/plain',chip.dataset.sortChip); e.dataTransfer.effectAllowed='move'; armedSort=null;});
 document.addEventListener('dragover',e=>{const drop=e.target.closest('[data-sort-drop]'); if(drop){e.preventDefault(); drop.classList.add('over');}});
 document.addEventListener('dragleave',e=>{const drop=e.target.closest('[data-sort-drop]'); if(drop&&!drop.contains(e.relatedTarget)) drop.classList.remove('over');});
 document.addEventListener('drop',e=>{const drop=e.target.closest('[data-sort-drop]'); if(!drop) return; e.preventDefault(); drop.classList.remove('over'); const raw=e.dataTransfer.getData('text/plain'); if(!raw) return; const [taskId,word]=raw.split(':'); const [,col]=drop.dataset.sortDrop.split(':'); getTaskState(taskId==='comp-sort'?DATA.comparativeSort:DATA.superSort)[word]=col; renderSortBoard(taskId==='comp-sort'?DATA.comparativeSort:DATA.superSort); save();});
 hydrateErrors();
}
function renderMCQSection(qid){const q=DATA.mcq.find(x=>x.id===qid); if(!q) return; const item=$('mcq-'+qid); if(!item) return; const ans=state.mcq[q.id]; item.querySelector('.mcq-options').innerHTML=q.o.map((opt,i)=>{let cls='option'; if(ans!==undefined){if(ans===i) cls+=' selected '+(i===q.a?'good':'bad'); else if(i===q.a) cls+=' correct-answer';} return `<button type="button" class="${cls}" disabled><b>${String.fromCharCode(65+i)}</b> <span>${E(opt)}</span></button>`}).join(''); const fb=item.querySelector('.feedback'); fb.className='feedback '+(ans===q.a?'good':'bad'); fb.textContent=ans===q.a?'Correct!':'Not quite. The correct answer is '+String.fromCharCode(65+q.a)+'.'; updateSummary();}

function initNav(){const links=[...document.querySelectorAll('.side-nav a')]; if(!('IntersectionObserver' in window)) return; const io=new IntersectionObserver(entries=>{const top=entries.filter(x=>x.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0]; if(top) links.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+top.target.id));},{rootMargin:'-110px 0px -72% 0px',threshold:0}); links.forEach(l=>{const el=$(l.hash.slice(1)); if(el) io.observe(el)}); }

function printableRows(){const rows=[]; const s1=sortTaskPrintable(DATA.comparativeSort,'Comparative sorting'); const s2=sortTaskPrintable(DATA.superSort,'Superlative sorting'); rows.push(...s1,...s2); DATA.elephantErrors.forEach((it,i)=>rows.push({section:'Elephant text',label:`Mistake ${i+1}`,given:state.errors[it.key]||'Not answered',correct:state.errors[it.key]===undefined?null:state.errors[it.key]===it.correct})); DATA.mcq.forEach(q=>rows.push({section:q.group,label:`Question ${q.id}`,given:state.mcq[q.id]===undefined?'Not answered':String.fromCharCode(65+state.mcq[q.id]),correct:state.mcq[q.id]===undefined?null:state.mcq[q.id]===q.a})); DATA.fordErrors.forEach((it,i)=>rows.push({section:'The Race to Become the Best',label:`Mistake ${i+1}`,given:state.errors[it.key]||'Not answered',correct:state.errors[it.key]===undefined?null:state.errors[it.key]===it.correct})); return rows; }
function sortTaskPrintable(task,title){const place=getTaskState(task); return task.words.map(w=>({section:title,label:w.word,given:place[w.word]?`${place[w.word]} (${w.form})`:'Not answered',correct:place[w.word]===undefined?null:place[w.word]===w.col}))}
function normalizePdf(s){return String(s??'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/[✓]/g,'OK').replace(/[×]/g,'X').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')}
function pdfAscii(s){const t={'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','є':'ie','ж':'zh','з':'z','и':'y','і':'i','ї':'i','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ь':'','ю':'iu','я':'ia'}; let out=''; for(const c of normalizePdf(s)){if(c.charCodeAt(0)<128) out+=c; else {const low=c.toLowerCase(); const r=t[low]; out+=r===undefined?'?':(c===low?r:r.toUpperCase())}} return out}
function wrap(text,w=92){text=pdfAscii(text); const words=text.split(/\s+/); let lines=[],line=''; for(const x of words){ if((line+' '+x).trim().length>w && line){lines.push(line); line=x;} else line+=(line?' ':'')+x;} if(line) lines.push(line); return lines; }
function reportLines(){const c=calculate(); let lines=['BLABLABEAR SCHOOL | COMPARATIVE & SUPERLATIVE ADJECTIVES','STUDENT RESULTS',`Student: ${state.student||'Not provided'}`,`Date: ${new Date().toLocaleDateString('en-GB')}`,`Overall: ${c.correct}/${c.total} correct | ${c.answered} answered | ${Math.round(c.correct/c.total*100)}%`,'','SECTION SCORES',`Comparative sorting: ${c.groups.comparative.correct}/${c.groups.comparative.total}`,`Superlative sorting: ${c.groups.superlative.correct}/${c.groups.superlative.total}`,`Elephant text: ${c.groups.elephant.correct}/${c.groups.elephant.total}`,`Grammar challenge: ${c.groups.mcq.correct}/${c.groups.mcq.total}`,`Race article: ${c.groups.ford.correct}/${c.groups.ford.total}`,'','ANSWER DETAILS']; let last=''; printableRows().forEach(r=>{if(r.section!==last){lines.push('',r.section.toUpperCase()); last=r.section;} const mark=r.correct===null?'--':r.correct?'OK':'WRONG'; lines.push(...wrap(`${r.label}: [${mark}] ${r.given}`));}); lines.push('','NOTES'); const noteEntries=Object.entries(state.notes).filter(([,v])=>v&&v.trim()); if(!noteEntries.length) lines.push('No notes submitted.'); else noteEntries.forEach(([k,v])=>{lines.push('',k.toUpperCase(),...wrap(v,90))}); lines.push('','This report was generated locally on the student device.'); return lines; }
function createPDF(lines){const pageLines=51, pages=[]; for(let i=0;i<lines.length;i+=pageLines) pages.push(lines.slice(i,i+pageLines)); const numPages=pages.length, font=3+numPages*2, objects=[]; objects[1]='<< /Type /Catalog /Pages 2 0 R >>'; objects[2]=`<< /Type /Pages /Kids [${pages.map((_,i)=>`${3+i*2} 0 R`).join(' ')}] /Count ${numPages} >>`; const literal=s=>'('+pdfAscii(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')+')'; for(let p=0;p<numPages;p++){ let cmds=['BT','/F1 10 Tf','46 759 Td','14 TL']; pages[p].forEach(line=>cmds.push(literal(line)+' Tj','T*')); cmds.push('ET'); const stream=cmds.join('\n')+'\n'; const page=3+2*p, cont=page+1; objects[page]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${cont} 0 R >>`; objects[cont]=`<< /Length ${stream.length} >>\nstream\n${stream}endstream`; } objects[font]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'; let pdf='%PDF-1.4\n'; const offsets=[0]; for(let n=1;n<objects.length;n++){ offsets[n]=pdf.length; pdf+=`${n} 0 obj\n${objects[n]}\nendobj\n`; } const pos=pdf.length; pdf+=`xref\n0 ${objects.length}\n0000000000 65535 f \n`; for(let n=1;n<objects.length;n++) pdf+=`${String(offsets[n]).padStart(10,'0')} 00000 n \n`; pdf+=`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF`; return new Blob([new TextEncoder().encode(pdf)],{type:'application/pdf'}); }
function downloadPDF(){const blob=createPDF(reportLines()); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='blablabear-comparatives-results.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),5000); toast('PDF report downloaded!');}
function printReport(){const c=calculate(); const data=printableRows(); const host=$('print-report'); host.innerHTML=`<h1>BLABLABEAR SCHOOL · COMPARATIVE & SUPERLATIVE ADJECTIVES</h1><p><strong>Student:</strong> ${E(state.student||'Not provided')}<br><strong>Date:</strong> ${E(new Date().toLocaleDateString('en-GB'))}<br><strong>Results:</strong> ${c.correct}/${c.total} correct · ${c.answered} answered</p><h2>Answer details</h2><table><thead><tr><th>Section</th><th>Task</th><th>Student answer</th><th>Result</th></tr></thead><tbody>${data.map(x=>`<tr><td>${E(x.section)}</td><td>${E(x.label)}</td><td>${E(x.given)}</td><td>${x.correct===null?'–':x.correct?'Correct':'Incorrect'}</td></tr>`).join('')}</tbody></table><h2>Notes</h2>${Object.entries(state.notes).filter(([,v])=>v&&v.trim()).map(([k,v])=>`<p class="print-note"><strong>${E(k)}</strong><br>${E(v)}</p>`).join('') || '<p>No notes submitted.</p>'}`; host.setAttribute('aria-hidden','false'); setTimeout(()=>window.print(),80);}
window.addEventListener('afterprint',()=>{$('print-report').innerHTML=''; $('print-report').setAttribute('aria-hidden','true')});

renderAll();
hydrateErrors();
updateSummary();
})();
