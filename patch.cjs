const fs=require('fs');
for(const [f,a,b] of [["fx.js", " = \"_blank\"; a.textContent = \"Track order \" + order", " = \"_blank\"; a.textContent = \"After paying, add your UPI reference and track order \" + order"], ["privacy.html", ", delivery address and basket come to us through WhatsApp. We use them to confirm, deliver and support your order and to keep records required by law.</p><p>Payment is made in your own UPI app. We do not receive your UPI PIN. We may see the name and UPI ID that paid.</p><p>Your basket is saved in your browser. The site is host", ", delivery address and basket are saved in our order database and sent to us through WhatsApp. If you submit a UPI reference number, we save that too. We use them to confirm, deliver and support your order and to keep records required by law.</p><p>Payment is made in your own UPI app. We do not receive your UPI PIN. We may see the name and UPI ID that paid.</p><p>Your basket is saved in your browser. Orders are stored with Neon, our database provider. The site is host"]]){const p='public/'+f,s=fs.readFileSync(p,'utf8');if(s.split(a).length!==2)throw new Error('patch failed '+f);fs.writeFileSync(p,s.replace(a,()=>b));}

// Product photos
{for(const n of ['stem-feed','rizo','end-musca','fly-trap'])fs.copyFileSync(n+'.jpg','public/img/'+n+'.jpg');
const p='public/products.js',P=JSON.parse(fs.readFileSync(p,'utf8').replace(/^export default /,'').replace(/;\s*$/,''));
const m={'Stem Feed':'stem-feed','Rizo':'rizo','End Musca Tape':'end-musca','Fly Trap Kit':'fly-trap'};
for(const x of P)if(m[x.name])x.photo='img/'+m[x.name]+'.jpg';
fs.writeFileSync(p,'export default '+JSON.stringify(P)+';\n');}
// Short note on the home page, full text on about.html
{const p='public/index.html';let s=fs.readFileSync(p,'utf8');const a='from that tree.</p>';
if(s.split(a).length!==2)throw new Error('patch failed about');
s=s.replace(a,()=>a+'<p>We help coconut farmers from seed to market. <a href="about.html">Read more about us</a></p>').split('href="#about"').join('href="about.html"').replace('</head>',()=>'<style>img.ph{width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:#fff;padding:13%}</style></head>');
fs.writeFileSync(p,s);
const en=['KeraSree Mission is a practical initiative to improve the productivity of Kerala’s coconut farmers. By arranging the inputs and workers they need, it supports them from seed to market.','The rhinoceros beetle is a major threat to coconut palms. It reduces both yield and quality, causing financial losses for farmers.','Our wax-infused pheromone lures attract the beetles over a long period. The beetles strike the walls of the trap, fall in and stay caught until they die. The UV-coated plastic traps have a shelf life of up to 5 years.'];
const ml=['കേരളത്തിലെ കേരകർഷകരുടെ ഉത്പാദനം മെച്ചപ്പെടുത്താനുള്ള ഒരു പ്രായോഗിക പദ്ധതിയാണ് കേരശ്രീ മിഷൻ. കർഷകർക്കാവശ്യമായ വസ്തുക്കളും തൊഴിലാളികളെയും ഒരുക്കി, വിത്തു മുതൽ വിപണി വരെ ഈ പദ്ധതി കർഷകരെ സഹായിക്കുന്നു.','തെങ്ങുകൃഷിക്ക് വലിയ ഭീഷണിയായ കീടമാണ് കൊമ്പൻചെല്ലി. ഇതിന്റെ ആക്രമണം വിളവും ഗുണനിലവാരവും കുറയ്ക്കുകയും കർഷകർക്ക് സാമ്പത്തിക നഷ്ടമുണ്ടാക്കുകയും ചെയ്യുന്നു.','വാക്സിൽ ചേർത്ത ഞങ്ങളുടെ ഫെറോമോൺ ലൂറുകൾ ഏറെക്കാലം വണ്ടുകളെ ആകർഷിക്കുന്നു. വണ്ടുകൾ കെണിയുടെ ചുവരുകളിൽ തട്ടി ഉള്ളിൽ വീഴുകയും ചാകുന്നതുവരെ കുടുങ്ങിക്കിടക്കുകയും ചെയ്യുന്നു. UV കോട്ടിംഗുള്ള പ്ലാസ്റ്റിക് കെണികൾക്ക് 5 വർഷം വരെ ഷെൽഫ് ലൈഫ് ഉണ്ട്.'];
const box=(h,t,l)=>'<div class="box" lang="'+l+'">'+t.map(x=>'<p>'+x+'</p>').join('')+'</div>';
const head=s.slice(0,s.indexOf('</head>')).replace('<title>KeraSree Mission</title>','<title>About | KeraSree Mission</title>');
fs.writeFileSync('public/about.html',head+'<style>.boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:1.5rem;padding-bottom:3rem}.box{border:1px solid var(--line);background:var(--soft);border-radius:1rem;padding:1.5rem;font-size:.95rem}.box h2{font-size:1.5rem;margin-bottom:.8rem}.box p+p{margin-top:.8rem}</style></head><body><nav class="w"><a class="brand" href="index.html"><img src="img/logo-small.png" alt="">KeraSree Mission</a><a href="index.html">← Back to home</a></nav><main class="w"><h1 style="font-size:2.4rem;margin:1rem 0 1.5rem">About us</h1><div class="boxes">'+box('About the mission',en,'en')+box('ഞങ്ങളെക്കുറിച്ച്',ml,'ml')+'</div></main></body></html>');}

// Payment and checkout (fx.js), keeping the new product photos
{let s=fs.readFileSync('public/fx.js','utf8');
for(const [n,f] of [['Stem Feed','stem-feed'],['Rizo','rizo'],['End Musca Tape','end-musca'],['Fly Trap Kit','fly-trap']]){
const re=new RegExp('("name": "'+n+'",[\\s\\S]*?"photo": ")[^"]*(")');
if(!re.test(s))throw new Error('patch failed photo '+n);s=s.replace(re,(m,a,b)=>a+'img/'+f+'.jpg'+b);}
fs.writeFileSync('public/fx.js',s);
const p='public/index.html';let h=fs.readFileSync(p,'utf8');
if(!h.includes('</body>'))throw new Error('patch failed script');
h=h.replace('</body>',()=>'<script type="module" src="/fx.js"></script><style>img.ph{position:static!important;height:auto!important;object-fit:contain!important;padding:13%!important;background:#fff!important}</style></body>');
fs.writeFileSync(p,h);}

// Gallery on the About page (shows whichever files have been uploaded)
{const items=[['g1-beetle-catch','Rhinoceros beetles caught in a trap'],['g2-assembly','Putting the trap together'],['g3-catch','A full trap'],['g4-field-trap','Trap hanging in the field'],['g5-on-the-farm','Red palm weevil trap on the farm'],['g6-rhino-guide','Guide: rhinoceros beetle trap'],['g7-weevil-guide','Guide: red palm weevil trap']];
fs.mkdirSync('public/gallery',{recursive:true});let cards='';
for(const [n,c] of items){const has=e=>fs.existsSync(n+e);for(const e of ['.jpg','.mp4'])if(has(e))fs.copyFileSync(n+e,'public/gallery/'+n+e);
if(has('.mp4'))cards+='<figure><video controls playsinline preload="none"'+(has('.jpg')?' poster="gallery/'+n+'.jpg"':'')+' src="gallery/'+n+'.mp4"></video><figcaption>'+c+'</figcaption></figure>';
else if(has('.jpg'))cards+='<figure><a href="gallery/'+n+'.jpg" target="_blank"><img src="gallery/'+n+'.jpg" alt="'+c+'" loading="lazy"></a><figcaption>'+c+'</figcaption></figure>';}
if(cards){const p='public/about.html';let a=fs.readFileSync(p,'utf8');
for(const f of ['gallery.css','gallery.js'])fs.copyFileSync(f,'public/'+f);
const reel='<section class="reel" aria-label="Gallery"><div class="reel-pin"><h2 style="margin:0">Gallery</h2><div class="reel-track">'+cards+'</div><div class="reel-nav"><button data-go="-1" aria-label="Previous">←</button><div class="reel-bar"><i></i></div><button data-go="1" aria-label="Next">→</button></div></div></section><dialog class="zoom"><img alt=""><p><button aria-label="Close">✕</button></p></dialog>';
const js='<script>document.addEventListener("play",e=>{for(const v of document.querySelectorAll("video"))if(v!==e.target)v.pause()},true)</'+'script><script src="gallery.js"></'+'script>';
a=a.replace('</head>',()=>'<link rel="stylesheet" href="gallery.css"></head>').replace('</main>',()=>reel+'</main>').replace('</body>',()=>js+'</body>');
fs.writeFileSync(p,a);}}

// Story section on the home page
{const p='public/index.html';let s=fs.readFileSync(p,'utf8');
const re=/<div><h2>About the mission<\/h2>[\s\S]*?<\/div><\/section>/;if(!re.test(s))throw new Error('patch failed story');
s=s.replace(re,()=>'<div class="story">'+"<h2>A tree that gives everything</h2>\n<p class=\"lead\">Oil in the pan. Thatch overhead. Coir in our hands. In Kerala, the coconut palm is never just a tree.</p>\n<p>KeraSree Mission stands with the people who care for it, bringing inputs, workers and pest protection to their side.</p>\n<ol class=\"path\"><li><b lang=\"ml\">വിത്ത്</b><span>Seed</span></li><li><b lang=\"ml\">പരിചരണം</b><span>Care</span></li><li><b lang=\"ml\">വിപണി</b><span>Market</span></li></ol>\n<p class=\"invite\">Grow coconuts? Come and see us at Sarvodhaya Farm.</p>\n<a class=\"b\" href=\"about.html\">Walk through our story →</a>"+'</div></section>').replace('</head>',()=>'<style>'+".story{position:relative;isolation:isolate}.story::before{content:\"കേര\";position:absolute;right:0;top:-3rem;font:600 clamp(6rem,14vw,11rem)/1 \"Noto Serif Malayalam\",serif;color:var(--leaf);opacity:.08;z-index:-1;pointer-events:none}.story h2{max-width:14ch}.story .lead{font:600 1.35rem/1.5 Fraunces,Georgia,serif;margin:1.4rem 0 1rem}.story .path{list-style:none;padding:0;margin:2rem 0;display:grid;grid-template-columns:repeat(3,1fr);position:relative}.story .path::before{content:\"\";position:absolute;left:16.6%;right:16.6%;top:.45rem;border-top:2px dashed #c49a3a}.story .path li{text-align:center;position:relative;margin:0}.story .path li::before{content:\"\";display:block;width:1rem;height:1rem;margin:0 auto .6rem;border-radius:50% 0 50% 50%;background:var(--leaf);transform:rotate(-45deg)}.story .path b{display:block;font:600 1.1rem \"Noto Serif Malayalam\",serif}.story .path span{color:var(--mute);font-size:.9rem}.story .invite{margin-bottom:1.2rem;color:var(--mute)}"+'</style></head>');
fs.writeFileSync(p,s);}
