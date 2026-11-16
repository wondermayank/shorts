/* Screenshot Maker by wondermayank - 10 more template groups */
(function(){
var SM = window.SM, P0 = SM.PALS.length - 9; /* palettes added in templates2: NAVY=P0 ... LAGOON=P0+7, brand=P0+8 */
var NAVY = P0, ROYAL = P0 + 1, NEON = P0 + 2, PULSE = P0 + 3, MIST = P0 + 4, SKYL = P0 + 5, PLUM = P0 + 6, LAGOON = P0 + 7;
var NEW = ['Business', 'Photo and Video', 'Weather', 'Utilities', 'Events', 'Real Estate', 'Auto', 'Beauty', 'Language', 'Pets'];
SM.GROUPS = SM.GROUPS.concat(NEW); SM.CATS = SM.CATS.concat(NEW);
Object.assign(SM.COPYSETS, {
 'Business': [['Run your business from your phone', 'Invoices, orders and reports in one place'], ['Send invoices in seconds', 'Get paid faster with clear reminders'], ['See sales as they happen', 'Live charts for every product and store'], ['Keep your team in sync', 'Share tasks and updates without long chats'], ['Grow with confidence', 'Simple tools built for small teams']],
 'Photo and Video': [['Edit like a pro in a tap', 'Filters, crops and effects made simple'], ['Make videos people love', 'Trim, add music and share in seconds'], ['Your photos, perfectly lit', 'Smart tools fix colour and light for you'], ['Hundreds of looks', 'Fresh filters and templates every week'], ['Share anywhere', 'Export in the right size for every app']],
 'Weather': [['Know the weather before you step out', 'Accurate forecasts for your exact location'], ['Rain alerts that work', 'Get warned minutes before it starts'], ['See the week at a glance', 'Hourly and 10 day forecasts, clearly shown'], ['Live radar maps', 'Watch clouds and storms move in real time'], ['Plan your day with ease', 'Temperature, wind and air quality in one view']],
 'Utilities': [['Everything your phone needs', 'Small tools that make daily tasks easy'], ['Scan, convert and share', 'Turn any document into a clean PDF'], ['Free up space fast', 'Find big files and clear clutter in one tap'], ['Stay safe and private', 'Lock apps and photos with a secure vault'], ['Simple, fast, free', 'No clutter, just tools that work']],
 'Events': [['Find events near you', 'Concerts, meetups and festivals this week'], ['Book tickets in seconds', 'Secure checkout and instant e-tickets'], ['Invite your friends', 'Share plans and split the cost easily'], ['Never miss a moment', 'Reminders before every event you save'], ['Host your own event', 'Create a page and sell tickets in minutes']],
 'Real Estate': [['Find your next home', 'Browse thousands of homes and rentals'], ['Photos and tours you can trust', 'Walk through every room before you visit'], ['Save and compare', 'Keep favourites and see prices side by side'], ['Talk to owners directly', 'Chat and book a visit from the app'], ['Live on the map', 'Search by area, school and commute time']],
 'Auto': [['Your car, always ready', 'Service reminders and trip logs in one app'], ['Find fuel and parking fast', 'Live prices and free spaces nearby'], ['Book a service in a tap', 'Trusted garages with clear prices'], ['Track every trip', 'Mileage, costs and fuel use made easy'], ['Drive with confidence', 'Maps, alerts and roadside help']],
 'Beauty': [['Look and feel your best', 'Book salons and spas near you'], ['Try shades before you buy', 'See colours on your own face in real time'], ['Routines made for your skin', 'Simple daily steps and gentle reminders'], ['Trusted reviews', 'Honest ratings from real people'], ['Treat yourself', 'Offers and rewards on every visit']],
 'Language': [['Speak a new language', 'Short daily lessons that really stick'], ['Learn by talking', 'Practice with voice and smart feedback'], ['Build your streak', 'Small wins every day keep you going'], ['Words you will actually use', 'Real phrases for travel and work'], ['Learn offline', 'Download lessons and study anywhere']],
 'Pets': [['Happy pets, happy you', 'Care, play and health in one app'], ['Book a vet or groomer', 'Trusted help close to home'], ['Track meals and walks', 'Simple logs for every pet in your family'], ['Never miss a vaccine', 'Reminders for health and checkups'], ['Share the cutest moments', 'Photos and stories from pet lovers']]
});
var N = [
 ['biz-ledger', 'Boardroom', 'Dark', 'classic', 'grid', 0, NAVY, '#1c1c1e', 'Inter', 'Business'],
 ['biz-grow', 'Growth Zoom', 'Gradient', 'zoom', 'waves', 'dots', ROYAL, '#1c1c1e', 'Sora', 'Business'],
 ['biz-desk', 'Office Laptop', 'Light', 'laptop', 'lines', 0, SKYL, '#2a2a30', 'Outfit', 'Business'],
 ['pho-studio', 'Studio Duo', 'Dark', 'duo', 'aurora', 0, PLUM, '#1c1c1e', 'Poppins', 'Photo and Video'],
 ['pho-reel', 'Reel Tilt', 'Bold', 'tilt', 'stripes', 'confetti', NEON, '#1c1c1e', 'Space Grotesk', 'Photo and Video'],
 ['pho-bright', 'Bright Peek', 'Light', 'peek', 'blobs', 0, MIST, '#f5f5f7', 'Outfit', 'Photo and Video'],
 ['wea-sky', 'Clear Sky', 'Gradient', 'bottom', 'waves', 'aurora', SKYL, '#f5f5f7', 'Outfit', 'Weather'],
 ['wea-storm', 'Storm Night', 'Dark', 'bridge', 'arcs', 'rings', NAVY, '#1c1c1e', 'Sora', 'Weather'],
 ['wea-day', 'Sunny Float', 'Light', 'float', 'dots', 0, MIST, '#f5f5f7', 'Poppins', 'Weather'],
 ['uti-clean', 'Clean Tool', 'Minimal', 'classic', 'dots', 0, MIST, '#d9dce1', 'Inter', 'Utilities'],
 ['uti-fast', 'Fast Stagger', 'Bold', 'stagger', 'stripes', 0, ROYAL, '#1c1c1e', 'Poppins', 'Utilities'],
 ['uti-vault', 'Safe Vault', 'Dark', 'zoom', 'hex', 0, NAVY, '#1c1c1e', 'Space Grotesk', 'Utilities'],
 ['evt-party', 'Party Pop', 'Bold', 'float', 'confetti', 'blobs', NEON, '#1c1c1e', 'Poppins', 'Events'],
 ['evt-ticket', 'Ticket Tilt', 'Gradient', 'tilt', 'rings', 0, PLUM, '#1c1c1e', 'Sora', 'Events'],
 ['evt-city', 'City Nights', 'Flow', 'bridge', 'aurora', 'waves', PULSE, '#1c1c1e', 'Space Grotesk', 'Events'],
 ['rea-home', 'Home Light', 'Light', 'peek', 'lines', 0, SKYL, '#f5f5f7', 'Outfit', 'Real Estate'],
 ['rea-key', 'Key Serif', 'Minimal', 'bigtext', 'grid', 0, MIST, '#d9dce1', 'Playfair Display', 'Real Estate'],
 ['rea-map', 'Map Flow', 'Flow', 'stagger', 'waves', 'dots', LAGOON, '#f5f5f7', 'Inter', 'Real Estate'],
 ['aut-drive', 'Night Drive', 'Dark', 'zoom', 'arcs', 0, NAVY, '#1c1c1e', 'Space Grotesk', 'Auto'],
 ['aut-speed', 'Speed 3D', '3D', 'tilt3d', 'stripes', 'aurora', PULSE, '#1c1c1e', 'Sora', 'Auto'],
 ['aut-road', 'Open Road', 'Gradient', 'bottom', 'waves', 0, ROYAL, '#f5f5f7', 'Outfit', 'Auto'],
 ['bea-glow', 'Glow Soft', 'Light', 'peek', 'blobs', 0, MIST, '#f5f5f7', 'Playfair Display', 'Beauty'],
 ['bea-rose', 'Rose Duo', 'Gradient', 'duo', 'mesh', 0, PLUM, '#f5f5f7', 'Poppins', 'Beauty'],
 ['bea-chic', 'Chic Minimal', 'Minimal', 'classic', 'dots', 0, SKYL, '#d9dce1', 'Playfair Display', 'Beauty'],
 ['lan-hello', 'Hello Big', 'Bold', 'bigtext', 'confetti', 0, ROYAL, '#1c1c1e', 'Poppins', 'Language'],
 ['lan-streak', 'Streak Stagger', 'Light', 'stagger', 'dots', 'lines', MIST, '#f5f5f7', 'Outfit', 'Language'],
 ['lan-talk', 'Talk Bridge', 'Flow', 'bridge', 'waves', 'blobs', LAGOON, '#f5f5f7', 'Sora', 'Language'],
 ['pet-paw', 'Paw Party', 'Bold', 'float', 'blobs', 'confetti', 4, '#f5f5f7', 'Poppins', 'Pets'],
 ['pet-care', 'Care Light', 'Light', 'bottom', 'dots', 0, MIST, '#f5f5f7', 'Outfit', 'Pets'],
 ['pet-cozy', 'Cozy Duo', 'Gradient', 'duo', 'mesh', 0, SKYL, '#f5f5f7', 'Poppins', 'Pets']
];
var base = SM.TEMPLATES.length;
N.forEach(function(t, k){ SM.TEMPLATES.push({id: t[0], name: t[1], cat: t[2], layout: t[3], bgA: t[4], bgB: t[5] || 'none', pal: t[6], frame: t[7], font: t[8], seed: base + k + 11, group: t[9]}); });
})();
