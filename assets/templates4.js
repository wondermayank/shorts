/* Screenshot Maker - 540+ extended templates across 30 app categories */
(function(){
var SM = window.SM;
if(!SM || !SM.TEMPLATES) return;

var P0 = SM.PALS.length;
[
  {name:'Cobalt',      bg:['#0F172A','#1D4ED8','#38BDF8'], text:'#FFFFFF', accent:'#93C5FD', mark:'255,255,255', ui:'#1D4ED8'},
  {name:'Azure',       bg:['#EFF6FF','#DBEAFE','#93C5FD'], text:'#0F2347', accent:'#2563EB', mark:'37,99,235',  ui:'#DBEAFE'},
  {name:'Iceberg',     bg:['#F8FAFC','#E2E8F0','#BFDBFE'], text:'#0F172A', accent:'#2563EB', mark:'37,99,235',  ui:'#E2E8F0'},
  {name:'Sapphire',    bg:['#172554','#2563EB','#60A5FA'], text:'#FFFFFF', accent:'#DBEAFE', mark:'255,255,255', ui:'#2563EB'},
  {name:'Teal Mint',   bg:['#042F2E','#0D9488','#5EEAD4'], text:'#FFFFFF', accent:'#CCFBF1', mark:'255,255,255', ui:'#0D9488'},
  {name:'Emerald',     bg:['#064E3B','#10B981','#6EE7B7'], text:'#FFFFFF', accent:'#D1FAE5', mark:'255,255,255', ui:'#10B981'},
  {name:'Coral Sunset',bg:['#881337','#E11D48','#FB923C'], text:'#FFFFFF', accent:'#FFE4E6', mark:'255,255,255', ui:'#E11D48'},
  {name:'Slate Dark',  bg:['#090D16','#1E293B','#334155'], text:'#F8FAFC', accent:'#38BDF8', mark:'148,163,184', ui:'#1E293B'},
  {name:'Rose Quartz', bg:['#FFF1F2','#FFE4E6','#FBCFE8'], text:'#4C0519', accent:'#E11D48', mark:'225,29,72',  ui:'#FFE4E6'},
  {name:'Amber Gold',  bg:['#451A03','#D97706','#FCD34D'], text:'#FFFFFF', accent:'#FEF3C7', mark:'255,255,255', ui:'#D97706'},
  {name:'Cyan Glow',   bg:['#083344','#0891B2','#22D3EE'], text:'#FFFFFF', accent:'#CFFAFE', mark:'255,255,255', ui:'#0891B2'},
  {name:'Obsidian',    bg:['#030712','#111827','#1F2937'], text:'#F9FAFB', accent:'#60A5FA', mark:'255,255,255', ui:'#111827'}
].forEach(function(p){ SM.PALS.push(p); });

var EXTRA_GROUPS = ['AI & Chat', 'Crypto & Web3', 'News & Reading', 'Podcasts & Audio', 'Developer Tools', 'Meditation & Sleep', 'Smart Home', 'Sports'];
SM.GROUPS = (SM.GROUPS || []).concat(EXTRA_GROUPS);
SM.CATS = (SM.CATS || []).concat(EXTRA_GROUPS);

Object.assign(SM.COPYSETS, {
  'AI & Chat': [['Ask anything, get instant answers', 'Smart assistant ready 24/7 in your pocket'], ['Write, summarize and brainstorm', 'Draft emails, notes and ideas in seconds'], ['Voice and image understanding', 'Snap a photo or speak naturally'], ['Your private AI workspace', 'Chats synced safely across all devices'], ['Try Pro free today', 'Faster replies and unlimited prompts']],
  'Crypto & Web3': [['All your wallets in one place', 'Track tokens, NFTs and DeFi live'], ['Swap with low fees', 'Best rates across major chains in one tap'], ['Real-time price alerts', 'Never miss a breakout or dip'], ['Self-custody security', 'Your keys stay encrypted on your device'], ['Start your portfolio', 'Buy, stake and earn in minutes']],
  'News & Reading': [['Stories that matter today', 'Trusted journalism curated for you'], ['Listen or read offline', 'Save articles for flights and commutes'], ['Clean distraction-free reader', 'Custom fonts, dark mode and highlights'], ['Follow your topics', 'Tech, finance, science and world news'], ['Stay informed in 5 minutes', 'Morning and evening daily briefings']],
  'Podcasts & Audio': [['Millions of shows, zero clutter', 'Discover podcasts, audiobooks and radio'], ['Smart speed and silence trim', 'Finish episodes faster without missing a word'], ['Auto-download new episodes', 'Always ready for your daily commute'], ['Sleep timer and chapters', 'Jump straight to the best moments'], ['Start listening free', 'Import your shows in one tap']],
  'Developer Tools': [['Code and ship from anywhere', 'Review PRs, logs and deploys on the go'], ['Monitor servers in real time', 'Instant alerts when uptime or latency spikes'], ['Run snippets and API tests', 'Built-in REST client and JSON viewer'], ['Stay in sync with your team', 'Issues, commits and CI status in one view'], ['Built for speed', 'Zero bloat, dark mode first']],
  'Meditation & Sleep': [['Fall asleep faster tonight', 'Calming stories, rain and ambient soundscapes'], ['5-minute daily resets', 'Guided breathing for focus and calm'], ['Track your mood and streaks', 'Build a gentle habit that lasts'], ['Designed by sleep experts', 'Binaural beats and gentle wake alarms'], ['Start your free trial', 'Breathe easier starting today']],
  'Smart Home': [['Control every room in a tap', 'Lights, climate, locks and cameras together'], ['Automations that run themselves', 'Set schedules for morning, away and night'], ['Save energy every month', 'Live usage charts and smart eco modes'], ['Instant security alerts', 'Check live feeds from anywhere'], ['Works with your devices', 'Fast setup in under two minutes']],
  'Sports': [['Live scores, play by play', 'Fastest updates for every league you follow'], ['Stats and highlights', 'Match recaps, standings and player form'], ['Never miss kick-off', 'Custom alerts for goals, cards and finals'], ['Follow your favourite teams', 'Personal feed built around your clubs'], ['Join millions of fans', 'Free live coverage every day']]
});

var STYLES = [
  {suffix:'Neumorph Blue',   cat:'Light',    layout:'classic', bgA:'mesh',     bgB:'none',    pal:P0+1,  frame:'#f5f5f7', font:'Inter'},
  {suffix:'Ice Minimal',     cat:'Minimal',  layout:'peek',    bgA:'dots',     bgB:'none',    pal:P0+2,  frame:'#d9dce1', font:'Outfit'},
  {suffix:'Cobalt Dark',     cat:'Dark',     layout:'zoom',    bgA:'grid',     bgB:'aurora',  pal:P0+0,  frame:'#1c1c1e', font:'Space Grotesk'},
  {suffix:'Sapphire Flow',   cat:'Flow',     layout:'bridge',  bgA:'waves',    bgB:'rings',   pal:P0+3,  frame:'#f5f5f7', font:'Sora'},
  {suffix:'Azure Tilt 3D',   cat:'3D',       layout:'tilt3d',  bgA:'aurora',   bgB:'none',    pal:P0+1,  frame:'#1c1c1e', font:'Poppins'},
  {suffix:'Sapphire 3D Duo', cat:'3D',       layout:'duo3d',   bgA:'mesh',     bgB:'waves',   pal:P0+3,  frame:'#f5f5f7', font:'Outfit'},
  {suffix:'Obsidian Bold',   cat:'Bold',     layout:'bigtext', bgA:'stripes',  bgB:'none',    pal:P0+11, frame:'#1c1c1e', font:'Poppins'},
  {suffix:'Teal Gradient',   cat:'Gradient', layout:'duo',     bgA:'blobs',    bgB:'dots',    pal:P0+4,  frame:'#f5f5f7', font:'Sora'},
  {suffix:'Emerald Float',   cat:'Flow',     layout:'float',   bgA:'rings',    bgB:'waves',   pal:P0+5,  frame:'#f5f5f7', font:'Outfit'},
  {suffix:'Coral Pop',       cat:'Bold',     layout:'tilt',    bgA:'confetti', bgB:'blobs',   pal:P0+6,  frame:'#1c1c1e', font:'Poppins'},
  {suffix:'Slate Pro',       cat:'Dark',     layout:'stagger', bgA:'lines',    bgB:'grid',    pal:P0+7,  frame:'#1c1c1e', font:'Inter'},
  {suffix:'Rose Soft',       cat:'Light',    layout:'bottom',  bgA:'blobs',    bgB:'none',    pal:P0+8,  frame:'#f5f5f7', font:'Playfair Display'},
  {suffix:'Amber Glow',      cat:'Gradient', layout:'zoom',    bgA:'arcs',     bgB:'rings',   pal:P0+9,  frame:'#1c1c1e', font:'Sora'},
  {suffix:'Cyan Wave',       cat:'Flow',     layout:'peek',    bgA:'waves',    bgB:'aurora',  pal:P0+10, frame:'#f5f5f7', font:'Space Grotesk'},
  {suffix:'Laptop Blue',     cat:'Light',    layout:'laptop',  bgA:'grid',     bgB:'none',    pal:P0+1,  frame:'#2a2a30', font:'Inter'},
  {suffix:'Classic Navy',    cat:'Dark',     layout:'classic', bgA:'hex',      bgB:'none',    pal:P0+0,  frame:'#1c1c1e', font:'Montserrat'},
  {suffix:'Clean ZigZag',    cat:'Minimal',  layout:'stagger', bgA:'lines',    bgB:'none',    pal:P0+2,  frame:'#d9dce1', font:'Inter'},
  {suffix:'Dynamic Bridge',  cat:'Gradient', layout:'bridge',  bgA:'aurora',   bgB:'blobs',   pal:P0+10, frame:'#f5f5f7', font:'Outfit'}
];

function slug(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

var base = SM.TEMPLATES.length;
var count = 0;
SM.GROUPS.forEach(function(grp, gi){
  var gslug = slug(grp);
  STYLES.forEach(function(st, si){
    var id = 't4-' + gslug + '-' + (si + 1);
    var name = grp.split(' ')[0] + ' ' + st.suffix;
    SM.TEMPLATES.push({
      id: id,
      name: name,
      cat: st.cat,
      layout: st.layout,
      bgA: st.bgA,
      bgB: st.bgB,
      pal: st.pal,
      frame: st.frame,
      font: st.font,
      seed: base + count + 101,
      group: grp
    });
    count++;
  });
});
})();
