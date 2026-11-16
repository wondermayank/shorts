/* Screenshot Maker by wondermayank - ready translations of the default template copy.
   These cover the 5 starter headlines only. Please have a native speaker check them before you publish. */
(function(){
var SM = window.SM;
SM.LANGS = [
  {code: 'en', name: 'English', native: 'English', font: null},
  {code: 'hi', name: 'Hindi', native: 'हिन्दी', font: 'Noto Sans Devanagari'},
  {code: 'mr', name: 'Marathi', native: 'मराठी', font: 'Noto Sans Devanagari'},
  {code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', font: 'Noto Sans Gujarati'},
  {code: 'bn', name: 'Bengali', native: 'বাংলা', font: 'Noto Sans Bengali'},
  {code: 'ta', name: 'Tamil', native: 'தமிழ்', font: 'Noto Sans Tamil'},
  {code: 'te', name: 'Telugu', native: 'తెలుగు', font: 'Noto Sans Telugu'},
  {code: 'es', name: 'Spanish', native: 'Español', font: null},
  {code: 'fr', name: 'French', native: 'Français', font: null},
  {code: 'de', name: 'German', native: 'Deutsch', font: null},
  {code: 'pt', name: 'Portuguese', native: 'Português', font: null},
  {code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', font: null},
  {code: 'ar', name: 'Arabic', native: 'العربية', font: 'Noto Sans Arabic'},
  {code: 'ja', name: 'Japanese', native: '日本語', font: 'Noto Sans JP'},
  {code: 'ko', name: 'Korean', native: '한국어', font: 'Noto Sans KR'}
];
/* [headline, sub line] x 5 slides */
SM.TRANS = {
  en: [['Everything you need in one app', 'Simple, fast and made to help you every day'], ['Plan your day in seconds', 'Smart reminders keep you on track'], ['Track your progress', 'Clear charts show how far you have come'], ['Made for you', 'Personalised so it fits the way you work'], ['Download free today', 'Join thousands of happy users']],
  hi: [['आपकी ज़रूरत की हर चीज़, एक ही ऐप में', 'आसान, तेज़ और हर दिन आपकी मदद के लिए बना'], ['कुछ ही सेकंड में अपना दिन प्लान करें', 'स्मार्ट रिमाइंडर आपको सही राह पर रखते हैं'], ['अपनी प्रगति ट्रैक करें', 'साफ़ चार्ट दिखाते हैं कि आप कितना आगे आ चुके हैं'], ['आपके लिए बना', 'पर्सनलाइज़्ड, ताकि आपके काम करने के तरीके में फिट बैठे'], ['आज ही मुफ़्त डाउनलोड करें', 'हज़ारों खुश यूज़र्स से जुड़ें']],
  mr: [['तुम्हाला हवे ते सर्व, एकाच अ‍ॅपमध्ये', 'सोपे, जलद आणि दररोज तुमच्या मदतीसाठी बनवलेले'], ['काही सेकंदांत तुमचा दिवस आखा', 'स्मार्ट रिमाइंडर तुम्हाला मार्गावर ठेवतात'], ['तुमची प्रगती ट्रॅक करा', 'स्पष्ट चार्ट दाखवतात की तुम्ही किती पुढे आला आहात'], ['तुमच्यासाठी बनवलेले', 'तुमच्या कामाच्या पद्धतीला साजेसे वैयक्तिकृत'], ['आजच मोफत डाउनलोड करा', 'हजारो आनंदी वापरकर्त्यांमध्ये सामील व्हा']],
  gu: [['તમને જોઈતું બધું, એક જ એપમાં', 'સરળ, ઝડપી અને દરરોજ તમારી મદદ માટે બનાવેલું'], ['થોડીક સેકન્ડમાં તમારો દિવસ પ્લાન કરો', 'સ્માર્ટ રિમાઇન્ડર તમને સાચા માર્ગ પર રાખે છે'], ['તમારી પ્રગતિ ટ્રેક કરો', 'સ્પષ્ટ ચાર્ટ બતાવે છે કે તમે કેટલા આગળ આવ્યા છો'], ['તમારા માટે બનાવેલું', 'તમારા કામ કરવાની રીતને અનુકૂળ થાય તે રીતે વ્યક્તિગત'], ['આજે જ મફત ડાઉનલોડ કરો', 'હજારો ખુશ વપરાશકર્તાઓ સાથે જોડાઓ']],
  bn: [['আপনার প্রয়োজনের সবকিছু, একটি অ্যাপে', 'সহজ, দ্রুত এবং প্রতিদিন আপনাকে সাহায্য করতে তৈরি'], ['কয়েক সেকেন্ডে আপনার দিন সাজান', 'স্মার্ট রিমাইন্ডার আপনাকে ঠিক পথে রাখে'], ['আপনার অগ্রগতি ট্র্যাক করুন', 'পরিষ্কার চার্ট দেখায় আপনি কতদূর এসেছেন'], ['আপনার জন্য তৈরি', 'ব্যক্তিগতকৃত, যাতে আপনার কাজের ধরনের সঙ্গে মানিয়ে যায়'], ['আজই বিনামূল্যে ডাউনলোড করুন', 'হাজারো খুশি ব্যবহারকারীর সঙ্গে যোগ দিন']],
  ta: [['உங்களுக்குத் தேவையான அனைத்தும் ஒரே ஆப்பில்', 'எளிமையானது, வேகமானது, தினமும் உங்களுக்கு உதவ உருவாக்கப்பட்டது'], ['சில விநாடிகளில் உங்கள் நாளைத் திட்டமிடுங்கள்', 'ஸ்மார்ட் நினைவூட்டல்கள் உங்களைச் சரியான பாதையில் வைத்திருக்கும்'], ['உங்கள் முன்னேற்றத்தைக் கண்காணியுங்கள்', 'தெளிவான வரைபடங்கள் நீங்கள் எவ்வளவு முன்னேறியுள்ளீர்கள் எனக் காட்டும்'], ['உங்களுக்காகவே உருவாக்கப்பட்டது', 'நீங்கள் வேலை செய்யும் விதத்துக்கு ஏற்ப தனிப்பயனாக்கப்பட்டது'], ['இன்றே இலவசமாகப் பதிவிறக்குங்கள்', 'ஆயிரக்கணக்கான மகிழ்ச்சியான பயனர்களுடன் இணையுங்கள்']],
  te: [['మీకు కావలసినవన్నీ, ఒకే యాప్‌లో', 'సులభం, వేగం, ప్రతిరోజూ మీకు సహాయం చేయడానికి రూపొందించబడింది'], ['కొన్ని సెకన్లలో మీ రోజును ప్లాన్ చేసుకోండి', 'స్మార్ట్ రిమైండర్లు మిమ్మల్ని సరైన దారిలో ఉంచుతాయి'], ['మీ పురోగతిని ట్రాక్ చేయండి', 'స్పష్టమైన చార్ట్‌లు మీరు ఎంత ముందుకు వచ్చారో చూపిస్తాయి'], ['మీ కోసమే రూపొందించబడింది', 'మీరు పని చేసే విధానానికి సరిపోయేలా వ్యక్తిగతీకరించబడింది'], ['ఈరోజే ఉచితంగా డౌన్‌లోడ్ చేసుకోండి', 'వేలాది సంతోషకరమైన వినియోగదారులతో చేరండి']],
  es: [['Todo lo que necesitas en una sola app', 'Simple, rápida y hecha para ayudarte cada día'], ['Planifica tu día en segundos', 'Recordatorios inteligentes que te mantienen al día'], ['Sigue tu progreso', 'Gráficos claros que muestran cuánto has avanzado'], ['Hecha para ti', 'Personalizada para adaptarse a tu forma de trabajar'], ['Descárgala gratis hoy', 'Únete a miles de usuarios felices']],
  fr: [['Tout ce qu’il vous faut, dans une seule appli', 'Simple, rapide et conçue pour vous aider chaque jour'], ['Planifiez votre journée en quelques secondes', 'Des rappels intelligents pour rester sur la bonne voie'], ['Suivez vos progrès', 'Des graphiques clairs montrent le chemin parcouru'], ['Conçue pour vous', 'Personnalisée pour s’adapter à votre façon de travailler'], ['Téléchargez-la gratuitement aujourd’hui', 'Rejoignez des milliers d’utilisateurs satisfaits']],
  de: [['Alles, was Sie brauchen, in einer App', 'Einfach, schnell und für Ihren Alltag gemacht'], ['Planen Sie Ihren Tag in Sekunden', 'Smarte Erinnerungen halten Sie auf Kurs'], ['Verfolgen Sie Ihren Fortschritt', 'Klare Diagramme zeigen, wie weit Sie gekommen sind'], ['Für Sie gemacht', 'Personalisiert, damit es zu Ihrer Arbeitsweise passt'], ['Heute kostenlos herunterladen', 'Schließen Sie sich Tausenden zufriedener Nutzer an']],
  pt: [['Tudo o que você precisa em um só app', 'Simples, rápido e feito para ajudar você todos os dias'], ['Planeje seu dia em segundos', 'Lembretes inteligentes mantêm você no caminho certo'], ['Acompanhe seu progresso', 'Gráficos claros mostram o quanto você evoluiu'], ['Feito para você', 'Personalizado para se adaptar ao seu jeito de trabalhar'], ['Baixe grátis hoje', 'Junte-se a milhares de usuários satisfeitos']],
  id: [['Semua yang Anda butuhkan dalam satu aplikasi', 'Sederhana, cepat, dan dibuat untuk membantu Anda setiap hari'], ['Rencanakan hari Anda dalam hitungan detik', 'Pengingat pintar menjaga Anda tetap di jalur'], ['Pantau kemajuan Anda', 'Grafik yang jelas menunjukkan seberapa jauh Anda melangkah'], ['Dibuat untuk Anda', 'Dipersonalisasi agar sesuai dengan cara kerja Anda'], ['Unduh gratis hari ini', 'Bergabunglah dengan ribuan pengguna yang puas']],
  ar: [['كل ما تحتاجه في تطبيق واحد', 'بسيط وسريع ومصمم لمساعدتك كل يوم'], ['خطّط ليومك في ثوانٍ', 'تذكيرات ذكية تبقيك على المسار الصحيح'], ['تابع تقدمك', 'مخططات واضحة تُظهر مدى تقدمك'], ['صُمم من أجلك', 'مخصص ليناسب طريقة عملك'], ['حمّله مجانًا اليوم', 'انضم إلى آلاف المستخدمين السعداء']],
  ja: [['必要なものすべてを、ひとつのアプリに', 'シンプルで速く、毎日をサポートします'], ['数秒で一日の予定を立てよう', 'スマートなリマインダーで予定通りに'], ['進捗をひと目でチェック', '見やすいグラフで、成長がわかります'], ['あなたのために', 'あなたの使い方に合わせてパーソナライズ'], ['今すぐ無料ダウンロード', '何千人ものユーザーが利用中']],
  ko: [['필요한 모든 것을 하나의 앱에', '간단하고 빠르며 매일 도움이 되도록 만들었어요'], ['몇 초 만에 하루를 계획하세요', '스마트 알림으로 계획대로 이어가세요'], ['진행 상황을 확인하세요', '한눈에 보이는 차트로 얼마나 성장했는지 확인하세요'], ['당신을 위해 만들었어요', '당신의 방식에 맞게 맞춤 설정돼요'], ['지금 무료로 다운로드하세요', '수천 명의 만족한 사용자와 함께하세요']]
};
})();
