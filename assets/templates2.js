/* Screenshot Maker by wondermayank - industry template groups (Finance, Fitness, Education, Games ...) */
(function(){
var SM = window.SM;
var P0 = SM.PALS.length;
[
 {name:'Navy',      bg:['#0B1B4D','#1E40AF','#60A5FA'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#1E40AF'},
 {name:'Royal',     bg:['#1D4ED8','#3B82F6','#93C5FD'], text:'#FFFFFF', accent:'#FFFFFF', mark:'255,255,255', ui:'#1D4ED8'},
 {name:'Neon',      bg:['#2E1065','#6D28D9','#A78BFA'], text:'#FFFFFF', accent:'#60A5FA', mark:'196,181,253', ui:'#6D28D9'},
 {name:'Pulse',     bg:['#312E81','#4F46E5','#60A5FA'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#4F46E5'},
 {name:'Mist',      bg:['#F5F3FF','#DDD6FE','#BFDBFE'], text:'#1E1B4B', accent:'#7C3AED', mark:'124,58,237', ui:'#DDD6FE'},
 {name:'Sky Light', bg:['#EFF6FF','#BFDBFE','#C4B5FD'], text:'#1E3A8A', accent:'#2563EB', mark:'37,99,235',  ui:'#BFDBFE'},
 {name:'Plum',      bg:['#4C1D95','#7C3AED','#C4B5FD'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#7C3AED'},
 {name:'Lagoon',    bg:['#0E3A5F','#2563EB','#B9D9DC'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#2563EB'}
].forEach(function(p){ SM.PALS.push(p); });
SM.BRAND_PAL = SM.PALS.length;
SM.PALS.push({name:'My brand', bg:['#573AFC','#7C3AED','#60A5FA'], text:'#FFFFFF', accent:'#60A5FA', mark:'255,255,255', ui:'#573AFC'});
var NAVY = P0, ROYAL = P0 + 1, NEON = P0 + 2, PULSE = P0 + 3, MIST = P0 + 4, SKYL = P0 + 5, PLUM = P0 + 6, LAGOON = P0 + 7;

SM.GROUPS = ['Finance', 'Fitness', 'Education', 'Games', 'Food', 'Travel', 'Shopping', 'Social', 'Music', 'Health', 'Productivity', 'Kids'];
SM.CATS = SM.CATS.concat(SM.GROUPS);

SM.COPYSETS = {
 Finance: [['Your money, always in view', 'See every account and card in one safe place'], ['Send money in seconds', 'Pay friends and bills with one tap'], ['Budgets that actually work', 'Set limits and get alerts before you overspend'], ['Watch your savings grow', 'Clear charts show your progress every month'], ['Bank-grade security', 'Face ID, instant card lock and fraud alerts']],
 Fitness: [['Train smarter, every day', 'Workouts built around your goals'], ['Hundreds of guided workouts', 'From 10 minute bursts to full programs'], ['Track every rep and run', 'Sync steps, heart rate and calories'], ['Stay on your streak', 'Reminders and badges keep you moving'], ['Start your first workout free', 'No gym needed']],
 Education: [['Learn anything, anywhere', 'Short lessons that fit your day'], ['Practice with smart quizzes', 'Questions adapt to what you need'], ['Track your marks', 'See topic-wise scores and improve fast'], ['Learn at your pace', 'Notes, videos and doubt help in one app'], ['Join students today', 'Free to start']],
 Games: [['Play. Win. Repeat.', 'Fast, fun and easy to learn'], ['Challenge your friends', 'Live matches with players worldwide'], ['Unlock new levels', 'Hundreds of stages and surprises'], ['Collect rewards daily', 'Chests, skins and bonus coins'], ['Download and play free', 'Your next favourite game']],
 Food: [['Hungry? Order in minutes', 'Fresh food from places you love'], ['Find great places nearby', 'Menus, photos and honest reviews'], ['Track your order live', 'Know exactly when it arrives'], ['Save on every meal', 'Daily deals and coupons'], ['Order your first meal free', 'Delivered hot to your door']],
 Travel: [['Plan trips without stress', 'Flights, stays and plans in one app'], ['Find the best deals', 'Compare prices across hundreds of sites'], ['Your trip, offline', 'Maps, tickets and notes without internet'], ['Discover hidden gems', 'Tips from local travellers'], ['Book your next adventure', 'Free cancellation on many stays']],
 Shopping: [['Shop what you love', 'Millions of products at great prices'], ['Fast and free delivery', 'Track every order in real time'], ['Save more with deals', 'Daily offers, coupons and cashback'], ['Your wishlist, always ready', 'Get alerts when prices drop'], ['Start shopping today', 'Easy returns on every order']],
 Social: [['Stay close to your people', 'Share moments with friends and family'], ['Chat in a tap', 'Messages, calls and groups made simple'], ['Make your day shine', 'Photos, videos and stories'], ['Find your community', 'Meet people who share your interests'], ['Join the fun', 'Free forever']],
 Music: [['All your music, one place', 'Millions of songs and podcasts'], ['Made just for you', 'Playlists that match your mood'], ['Listen offline', 'Download and play anywhere'], ['Share what you love', 'Build playlists with friends'], ['Start listening free', 'No credit card needed']],
 Health: [['Your health, in your hands', 'Simple tools for a better every day'], ['Track what matters', 'Sleep, water, steps and mood'], ['Talk to a doctor', 'Book and chat from home'], ['Never miss a dose', 'Smart reminders for every medicine'], ['Feel better, starting today', 'Private and secure']],
 Productivity: [['Get more done, calmly', 'Tasks, notes and plans together'], ['Plan your week in a minute', 'Drag and drop your day'], ['Focus without distraction', 'Timers and streaks that help'], ['Sync across devices', 'Always up to date, everywhere'], ['Try it free today', 'Join thousands who stay on top']],
 Kids: [['Fun learning for little minds', 'Games, stories and songs'], ['Safe and ad free', 'Made with parents in mind'], ['Colour, count and create', 'Play that teaches new skills'], ['Watch them grow', 'Progress reports for parents'], ['Start the adventure', 'Free to try']]
};

/* id, name, style cat, layout, bgA, bgB, palette, frame colour, font, group */
var N = [
 ['fin-ledger', 'Ledger Navy', 'Dark', 'classic', 'grid', 'aurora', NAVY, '#1c1c1e', 'Inter', 'Finance'],
 ['fin-coin', 'Coin Flow', 'Flow', 'bridge', 'rings', 0, ROYAL, '#1c1c1e', 'Sora', 'Finance'],
 ['fin-bank', 'Bank Light', 'Light', 'peek', 'lines', 0, SKYL, '#f5f5f7', 'Inter', 'Finance'],
 ['fit-pulse', 'Pulse Zoom', 'Bold', 'zoom', 'rings', 'stripes', PULSE, '#1c1c1e', 'Poppins', 'Fitness'],
 ['fit-rep', 'Rep Bold', 'Bold', 'bigtext', 'stripes', 0, ROYAL, '#1c1c1e', 'Poppins', 'Fitness'],
 ['fit-sweat', 'Sweat 3D', '3D', 'tilt3d', 'mesh', 'waves', PULSE, '#1c1c1e', 'Outfit', 'Fitness'],
 ['edu-study', 'Study Light', 'Light', 'bottom', 'dots', 0, MIST, '#f5f5f7', 'Outfit', 'Education'],
 ['edu-class', 'Class Serif', 'Minimal', 'bigtext', 'grid', 0, SKYL, '#d9dce1', 'Playfair Display', 'Education'],
 ['edu-quiz', 'Quiz Duo', 'Gradient', 'duo', 'hex', 'blobs', ROYAL, '#f5f5f7', 'Poppins', 'Education'],
 ['game-arena', 'Neon Arena', 'Bold', 'tilt', 'confetti', 0, NEON, '#1c1c1e', 'Poppins', 'Games'],
 ['game-level', 'Level Up', 'Bold', 'stagger', 'stripes', 'rings', NEON, '#1c1c1e', 'Space Grotesk', 'Games'],
 ['game-3d', 'Arcade 3D', '3D', 'duo3d', 'aurora', 0, PLUM, '#1c1c1e', 'Sora', 'Games'],
 ['food-fresh', 'Fresh Float', 'Light', 'float', 'blobs', 0, MIST, '#f5f5f7', 'Poppins', 'Food'],
 ['food-menu', 'Menu Below', 'Gradient', 'bottom', 'waves', 0, LAGOON, '#f5f5f7', 'Outfit', 'Food'],
 ['food-spice', 'Spice Peek', 'Flow', 'peek', 'blobs', 'dots', PLUM, '#1c1c1e', 'Poppins', 'Food'],
 ['trav-sky', 'Sky Journey', 'Gradient', 'zoom', 'waves', 'aurora', LAGOON, '#f5f5f7', 'Outfit', 'Travel'],
 ['trav-map', 'Map Lines', 'Light', 'tilt', 'lines', 0, SKYL, '#f5f5f7', 'Sora', 'Travel'],
 ['trav-night', 'Night Flight', 'Dark', 'bridge', 'arcs', 'rings', NAVY, '#1c1c1e', 'Space Grotesk', 'Travel'],
 ['shop-sale', 'Sale Pop', 'Bold', 'float', 'confetti', 0, PLUM, '#1c1c1e', 'Poppins', 'Shopping'],
 ['shop-clean', 'Clean Shop', 'Minimal', 'classic', 'dots', 0, MIST, '#d9dce1', 'Inter', 'Shopping'],
 ['shop-laptop', 'Shop Laptop', 'Light', 'laptop', 'blobs', 0, SKYL, '#2a2a30', 'Outfit', 'Shopping'],
 ['soc-pop', 'Social Pop', 'Gradient', 'tilt', 'blobs', 'confetti', 4, '#f5f5f7', 'Poppins', 'Social'],
 ['soc-chat', 'Chat Duo', 'Light', 'duo', 'dots', 0, MIST, '#f5f5f7', 'Outfit', 'Social'],
 ['soc-glow', 'Glow Flow', 'Flow', 'peek', 'aurora', 'waves', PULSE, '#1c1c1e', 'Sora', 'Social'],
 ['mus-wave', 'Sound Wave', 'Flow', 'classic', 'waves', 'lines', NEON, '#1c1c1e', 'Space Grotesk', 'Music'],
 ['mus-vinyl', 'Vinyl Rings', 'Dark', 'zoom', 'rings', 0, PLUM, '#1c1c1e', 'Sora', 'Music'],
 ['mus-3d', 'Beat 3D', '3D', 'tilt3d', 'stripes', 'aurora', NEON, '#1c1c1e', 'Poppins', 'Music'],
 ['hea-calm', 'Calm Light', 'Light', 'peek', 'blobs', 0, MIST, '#f5f5f7', 'Outfit', 'Health'],
 ['hea-care', 'Care Bridge', 'Gradient', 'bridge', 'mesh', 0, LAGOON, '#f5f5f7', 'Inter', 'Health'],
 ['hea-pulse', 'Heart Pulse', 'Flow', 'bottom', 'rings', 'waves', ROYAL, '#f5f5f7', 'Sora', 'Health'],
 ['prod-focus', 'Focus Grid', 'Minimal', 'classic', 'grid', 0, SKYL, '#d9dce1', 'Inter', 'Productivity'],
 ['prod-plan', 'Plan Zig-zag', 'Light', 'stagger', 'lines', 'dots', MIST, '#f5f5f7', 'Space Grotesk', 'Productivity'],
 ['prod-desk', 'Desk Laptop', 'Dark', 'laptop', 'mesh', 0, NAVY, '#2a2a30', 'Sora', 'Productivity'],
 ['kid-play', 'Play Party', 'Bold', 'float', 'confetti', 'blobs', 4, '#f5f5f7', 'Poppins', 'Kids'],
 ['kid-color', 'Colour Pop', 'Gradient', 'tilt', 'blobs', 0, ROYAL, '#f5f5f7', 'Outfit', 'Kids'],
 ['kid-story', 'Story Big', 'Light', 'bigtext', 'dots', 0, MIST, '#f5f5f7', 'Poppins', 'Kids']
];
var base = SM.TEMPLATES.length;
N.forEach(function(t, k){ SM.TEMPLATES.push({id: t[0], name: t[1], cat: t[2], layout: t[3], bgA: t[4], bgB: t[5] || 'none', pal: t[6], frame: t[7], font: t[8], seed: base + k + 3, group: t[9]}); });
})();
