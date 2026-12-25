import type { NumberContent } from '../types';

/**
 * Root numbers 1 to 9 as read in Tamil name numerology. Friendly numbers follow the natural
 * friendships of the grahas that rule them.
 */
export const NUMBERS: readonly NumberContent[] = [
  {
    n: 1,
    graha: 'suriyan',
    title: { en: 'The leader', ta: 'தலைவர்' },
    summary: {
      en: "Number 1 carries the Sun's light: independence, ambition and the urge to lead. It likes to begin things and to stand in front.",
      ta: 'எண் 1 சூரியனின் ஒளியைச் சுமக்கிறது: சுதந்திரம், லட்சியம், வழிநடத்தும் ஆர்வம். புதியவற்றைத் தொடங்கி முன்னே நிற்க விரும்பும் எண் இது.',
    },
    keywords: {
      en: ['Leadership', 'Independence', 'Ambition', 'Originality', 'Willpower'],
      ta: ['தலைமை', 'சுதந்திரம்', 'லட்சியம்', 'புதுமை', 'மன உறுதி'],
    },
    strengths: {
      en: [
        'Takes initiative without waiting to be asked',
        'A clear sense of purpose',
        'Natural authority that others trust',
        'The courage to stand alone',
      ],
      ta: [
        'யாரும் சொல்லும் முன்பே முன்வந்து செயல்படுவார்',
        'தெளிவான நோக்கம்',
        'மற்றவர்கள் நம்பும் இயல்பான ஆளுமை',
        'தனித்து நிற்கும் துணிவு',
      ],
    },
    challenges: {
      en: [
        'Can become proud or stubborn',
        'Finds it hard to take advice',
        'May dominate rather than include',
      ],
      ta: [
        'பெருமையும் பிடிவாதமும் தலைதூக்கலாம்',
        'அறிவுரையை ஏற்பது கடினமாக இருக்கலாம்',
        'அனைவரையும் இணைப்பதற்குப் பதில் ஆதிக்கம் செலுத்தக்கூடும்',
      ],
    },
    reading: {
      en: [
        'People strongly marked by 1 tend to know what they want and move toward it directly. Like the Sun at the centre of the navagraha shrine, they are comfortable being the reference point for others, at home, at work or in their community.',
        'The lesson of 1 is that light is meant to be shared. When the drive to lead is joined with warmth and the patience to listen, a 1 becomes the kind of leader people are glad to follow.',
      ],
      ta: [
        'எண் 1-ன் தாக்கம் வலுவாக உள்ளவர்கள் தங்களுக்கு என்ன வேண்டும் என்பதை அறிந்து நேராக அதை நோக்கிச் செல்வார்கள். நவகிரக சன்னதியின் நடுவில் நிற்கும் சூரியனைப் போல, வீட்டிலும் பணியிடத்திலும் சமூகத்திலும் மற்றவர்களுக்கு மையமாக இருப்பது அவர்களுக்கு இயல்பானது.',
        'ஒளி பகிர்ந்துகொள்வதற்கே என்பதுதான் எண் 1 கற்க வேண்டிய பாடம். வழிநடத்தும் ஆர்வத்துடன் அன்பும், செவிசாய்க்கும் பொறுமையும் சேரும்போது, மக்கள் மகிழ்ச்சியுடன் பின்தொடரும் தலைவராக எண் 1 மாறுகிறது.',
      ],
    },
    friendly: [2, 3, 9],
  },
  {
    n: 2,
    graha: 'chandran',
    title: { en: 'The nurturer', ta: 'அரவணைப்பவர்' },
    summary: {
      en: 'Number 2 reflects the Moon: sensitivity, imagination and a gift for care and cooperation. It feels deeply and seeks harmony.',
      ta: 'எண் 2 சந்திரனின் பிரதிபலிப்பு: நுண்ணுணர்வு, கற்பனை, அக்கறை, ஒத்துழைப்பு. ஆழமாக உணர்ந்து இணக்கத்தைத் தேடும் எண் இது.',
    },
    keywords: {
      en: ['Sensitivity', 'Imagination', 'Cooperation', 'Care', 'Intuition'],
      ta: ['நுண்ணுணர்வு', 'கற்பனை', 'ஒத்துழைப்பு', 'அக்கறை', 'உள்ளுணர்வு'],
    },
    strengths: {
      en: [
        'Reads moods and needs easily',
        'A gentle, diplomatic presence',
        'Rich imagination and artistic feeling',
        'Loyal in family and friendship',
      ],
      ta: [
        'மற்றவர்களின் மனநிலையையும் தேவையையும் எளிதில் புரிந்துகொள்வார்',
        'மென்மையான, இணக்கமான அணுகுமுறை',
        'வளமான கற்பனையும் கலையுணர்வும்',
        'குடும்பத்திலும் நட்பிலும் விசுவாசம்',
      ],
    },
    challenges: {
      en: [
        'Moods can rise and fall like the tides',
        'May avoid conflict even when it is needed',
        'Can lean too much on the approval of others',
      ],
      ta: [
        'கடலலை போல மனநிலை ஏறி இறங்கலாம்',
        'தேவையான இடத்திலும் மோதலைத் தவிர்க்கக்கூடும்',
        'மற்றவர்களின் ஒப்புதலை அதிகம் சார்ந்திருக்கலாம்',
      ],
    },
    reading: {
      en: [
        'A 2 notices what others miss: the pause before a reply, the guest who has not eaten, the friend who is quieter than usual. This sensitivity makes them natural partners, counsellors and creators.',
        'The Moon waxes and wanes, and so does the energy of a 2. Learning to protect their own calm, and to speak up for their own needs, lets their care flow without draining them.',
      ],
      ta: [
        'பதிலுக்கு முன் வரும் சிறு தயக்கம், இன்னும் சாப்பிடாத விருந்தினர், வழக்கத்தைவிட அமைதியாக இருக்கும் நண்பர் என மற்றவர்கள் கவனிக்காததை எண் 2 கவனிக்கும். இந்த நுண்ணுணர்வே அவர்களைச் சிறந்த துணைவர்களாகவும், ஆலோசகர்களாகவும், படைப்பாளிகளாகவும் ஆக்குகிறது.',
        'சந்திரன் வளர்ந்து தேய்வதைப் போல எண் 2-ன் ஆற்றலும் ஏறி இறங்கும். தங்கள் மன அமைதியைக் காத்துக்கொள்ளவும், தங்கள் தேவைகளைத் தயங்காமல் சொல்லவும் கற்றுக்கொண்டால், அவர்களின் அக்கறை அவர்களைச் சோர்வடையச் செய்யாமல் நிறைவாகப் பாயும்.',
      ],
    },
    friendly: [1, 5],
  },
  {
    n: 3,
    graha: 'guru',
    title: { en: 'The teacher', ta: 'ஆசான்' },
    summary: {
      en: "Number 3 carries Guru's wisdom: learning, optimism, generosity and a love of sharing knowledge. It grows by teaching.",
      ta: 'எண் 3 குருவின் ஞானத்தைச் சுமக்கிறது: கல்வி, நம்பிக்கை, தாராள மனம், அறிவைப் பகிரும் ஆர்வம். கற்பிப்பதன் மூலமே வளரும் எண் இது.',
    },
    keywords: {
      en: ['Wisdom', 'Optimism', 'Generosity', 'Learning', 'Faith'],
      ta: ['ஞானம்', 'நம்பிக்கை', 'தாராள மனம்', 'கல்வி', 'இறைபக்தி'],
    },
    strengths: {
      en: [
        'Explains and inspires with ease',
        'A hopeful outlook in hard times',
        'A strong sense of right and wrong',
        'Generous with time and knowledge',
      ],
      ta: [
        'எளிதாக விளக்கி ஊக்கமளிப்பார்',
        'கடினமான காலத்திலும் நம்பிக்கையான பார்வை',
        'சரி தவறு பற்றிய உறுதியான உணர்வு',
        'நேரத்தையும் அறிவையும் தாராளமாகப் பகிர்வார்',
      ],
    },
    challenges: {
      en: [
        'Can preach when listening would serve better',
        'May take on too much out of generosity',
        'Optimism can skip over details',
      ],
      ta: [
        'கேட்க வேண்டிய இடத்தில் போதிக்கத் தொடங்கலாம்',
        'தாராள மனத்தால் அதிகப் பொறுப்புகளை ஏற்றுக்கொள்ளலாம்',
        'அதீத நம்பிக்கையில் நுணுக்கங்களைத் தவறவிடலாம்',
      ],
    },
    reading: {
      en: [
        'People strongly marked by 3 are often the ones others turn to for advice. They enjoy learning for its own sake and feel most alive when passing on what they know, as a teacher, parent, mentor or guide.',
        "Guru's gift is expansion, and the work of a 3 is to keep that expansion grounded. Wisdom that stays humble and curious, and generosity that knows its limits, make a 3 a steady light for everyone around them.",
      ],
      ta: [
        'எண் 3-ன் தாக்கம் வலுவாக உள்ளவர்களிடமே பலர் ஆலோசனை கேட்க வருவார்கள். கற்பதை அவர்கள் ஆர்வத்துடன் ரசிப்பார்கள். ஆசிரியராகவோ, பெற்றோராகவோ, வழிகாட்டியாகவோ தாங்கள் அறிந்ததைப் பகிரும்போதே அவர்கள் முழு உயிர்ப்புடன் இருப்பார்கள்.',
        'விரிவடைதலே குருவின் வரம். அந்த விரிவைத் தரையில் கால் பதித்து வைத்திருப்பதே எண் 3-ன் பணி. அடக்கமும் ஆர்வமும் கொண்ட ஞானமும், எல்லை அறிந்த தாராளமும் சேர்ந்தால், சுற்றியுள்ள அனைவருக்கும் எண் 3 ஒரு நிலையான விளக்காகிறது.',
      ],
    },
    friendly: [1, 2, 9],
  },
  {
    n: 4,
    graha: 'rahu',
    title: { en: 'The innovator', ta: 'புதுமையாளர்' },
    summary: {
      en: 'Number 4 follows Rahu: unconventional thinking, hard work and a talent for new systems. It questions rules and builds new ones.',
      ta: 'எண் 4 ராகுவின் வழி நடக்கிறது: மரபுக்கு மாறான சிந்தனை, கடின உழைப்பு, புதிய அமைப்புகளை உருவாக்கும் திறன். விதிகளைக் கேள்வி கேட்டுப் புதியவற்றை அமைக்கும் எண் இது.',
    },
    keywords: {
      en: ['Innovation', 'Independence of mind', 'Determination', 'Systems', 'Change'],
      ta: ['புதுமை', 'சுயசிந்தனை', 'மன உறுதி', 'ஒழுங்கமைப்பு', 'மாற்றம்'],
    },
    strengths: {
      en: [
        'Sees angles others overlook',
        'Works tirelessly once committed',
        'Comfortable with technology and change',
        'Unafraid to challenge outdated ways',
      ],
      ta: [
        'மற்றவர்கள் கவனிக்காத கோணங்களைக் காண்பார்',
        'ஒப்புக்கொண்டால் ஓயாமல் உழைப்பார்',
        'தொழில்நுட்பத்திலும் மாற்றத்திலும் இயல்பாக இருப்பார்',
        'காலாவதியான வழிமுறைகளைத் துணிந்து கேள்வி கேட்பார்',
      ],
    },
    challenges: {
      en: [
        'Can feel like an outsider',
        'Restlessness and sudden changes of course',
        'May argue for the sake of arguing',
      ],
      ta: [
        'தான் தனித்து விடப்பட்டதாக உணரலாம்',
        'அமைதியின்மை, திடீர் திசை மாற்றங்கள்',
        'வாதத்துக்காகவே வாதிடக்கூடும்',
      ],
    },
    reading: {
      en: [
        'A 4 rarely accepts “this is how it has always been done”. Like Rahu, the shadow point that brings sudden turns, they are drawn to what is new, foreign or not yet understood, and they often do well in fields that did not exist a generation ago.',
        'Their work is to give that restless energy a steady form. When curiosity is paired with patience and a few trusted people, a 4 becomes the one who quietly rebuilds a family business, a community or an industry.',
      ],
      ta: [
        '“எப்போதும் இப்படித்தான் செய்து வந்தோம்” என்பதை எண் 4 எளிதில் ஏற்காது. திடீர் திருப்பங்களைத் தரும் நிழல் கிரகமான ராகுவைப் போல, புதியவை, அயலானவை, இன்னும் புரிந்துகொள்ளப்படாதவை ஆகியவற்றின் மீது அவர்களுக்கு ஈர்ப்பு உண்டு. ஒரு தலைமுறைக்கு முன் இல்லாத துறைகளில் பெரும்பாலும் அவர்கள் சிறந்து விளங்குவார்கள்.',
        'அந்த அமைதியற்ற ஆற்றலுக்கு ஒரு நிலையான வடிவம் தருவதே அவர்களின் பணி. ஆர்வத்துடன் பொறுமையும், நம்பிக்கைக்குரிய சிலரின் துணையும் சேரும்போது, ஒரு குடும்பத் தொழிலையோ, சமூகத்தையோ, ஒரு துறையையோ அமைதியாக மறுகட்டமைப்பவராக எண் 4 மாறுகிறது.',
      ],
    },
    friendly: [5, 6, 8],
  },
  {
    n: 5,
    graha: 'budhan',
    title: { en: 'The communicator', ta: 'சொல்வன்மையாளர்' },
    summary: {
      en: 'Number 5 moves with Budhan: quick wit, curiosity, adaptability and a gift for words, numbers and trade.',
      ta: 'எண் 5 புதனுடன் நகர்கிறது: கூர்மையான அறிவு, ஆர்வம், எதற்கும் பொருந்தும் தன்மை, சொல், கணக்கு, வணிகத்தில் திறமை.',
    },
    keywords: {
      en: ['Communication', 'Curiosity', 'Adaptability', 'Intellect', 'Commerce'],
      ta: ['தொடர்புத் திறன்', 'ஆர்வம்', 'தகவமைப்பு', 'அறிவுக்கூர்மை', 'வணிகம்'],
    },
    strengths: {
      en: [
        'Learns fast and explains clearly',
        'Good with numbers, deals and negotiation',
        'Adapts easily to new people and places',
        'A lively sense of humour',
      ],
      ta: [
        'வேகமாகக் கற்றுத் தெளிவாக விளக்குவார்',
        'கணக்கு, வியாபாரம், பேச்சுவார்த்தையில் திறமை',
        'புதிய மனிதர்களுடனும் இடங்களுடனும் எளிதில் பொருந்துவார்',
        'உற்சாகமான நகைச்சுவை உணர்வு',
      ],
    },
    challenges: {
      en: [
        'Attention scattered across too many interests',
        'Nervous restlessness',
        'May talk around a feeling instead of facing it',
      ],
      ta: [
        'பல ஆர்வங்களுக்கிடையே கவனம் சிதறலாம்',
        'பதற்றமான அமைதியின்மை',
        'உணர்வை நேரடியாக எதிர்கொள்ளாமல் பேச்சால் சுற்றி வரலாம்',
      ],
    },
    reading: {
      en: [
        'A 5 is happiest when the mind has something to chew on: a puzzle, a negotiation, a new language, a crowd to talk to. Budhan, the messenger, gives them a light touch with people and an eye for patterns and opportunity.',
        'Because they can do many things, the challenge is choosing a few and going deep. With focus, the quick mind of a 5 turns into real mastery, in business, writing, teaching or any field built on clear thinking.',
      ],
      ta: [
        'மனதுக்கு ஏதாவது வேலை இருக்கும்போதே எண் 5 மகிழ்ச்சியாக இருக்கும்: ஒரு புதிர், ஒரு பேரம், ஒரு புதிய மொழி, பேசுவதற்கு ஒரு கூட்டம். தூதுவனான புதன், மனிதர்களுடன் எளிதாகப் பழகும் இயல்பையும், வடிவங்களையும் வாய்ப்புகளையும் காணும் கண்ணையும் அவர்களுக்குத் தருகிறார்.',
        'பல விஷயங்களைச் செய்யத் தெரிந்திருப்பதால், சிலவற்றைத் தேர்ந்தெடுத்து ஆழமாகச் செல்வதே அவர்களின் சவால். கவனம் குவிந்தால், வணிகம், எழுத்து, கற்பித்தல் எனத் தெளிவான சிந்தனையைச் சார்ந்த எந்தத் துறையிலும் எண் 5-ன் கூர்மையான மனம் உண்மையான தேர்ச்சியாக மாறும்.',
      ],
    },
    friendly: [1, 6],
  },
  {
    n: 6,
    graha: 'sukran',
    title: { en: 'The harmoniser', ta: 'இணக்கம் தருபவர்' },
    summary: {
      en: 'Number 6 shines with Sukran: love, beauty, art and the wish to make home and relationships graceful and balanced.',
      ta: 'எண் 6 சுக்கிரனுடன் ஒளிர்கிறது: அன்பு, அழகு, கலை, வீட்டையும் உறவுகளையும் நளினமாகவும் சமநிலையுடனும் வைக்கும் விருப்பம்.',
    },
    keywords: {
      en: ['Love', 'Beauty', 'Harmony', 'Art', 'Comfort'],
      ta: ['அன்பு', 'அழகு', 'இணக்கம்', 'கலை', 'சுகம்'],
    },
    strengths: {
      en: [
        'Creates warmth and beauty wherever they are',
        'Loyal and devoted in relationships',
        'Fine taste in music, dress and design',
        'A peacemaker in family disagreements',
      ],
      ta: [
        'இருக்கும் இடத்தில் எல்லாம் அன்பையும் அழகையும் உருவாக்குவார்',
        'உறவுகளில் விசுவாசமும் அர்ப்பணிப்பும்',
        'இசை, உடை, வடிவமைப்பில் நுட்பமான ரசனை',
        'குடும்பக் கருத்து வேறுபாடுகளில் சமாதானம் செய்பவர்',
      ],
    },
    challenges: {
      en: [
        'Can overindulge in comfort',
        'May please others at their own cost',
        'Sensitive to criticism of their taste',
      ],
      ta: [
        'சுகபோகத்தில் அளவு மீறலாம்',
        'தன்னை வருத்திக்கொண்டு மற்றவர்களை மகிழ்விக்கக்கூடும்',
        'தங்கள் ரசனை விமர்சிக்கப்பட்டால் மனம் நோகலாம்',
      ],
    },
    reading: {
      en: [
        'A 6 notices the plant that needs water and the friend who needs a call. Sukran gives them a feel for beauty and a deep wish for harmony, so they often become the heart of a household or the one who brings everyone together for a celebration.',
        'Their growth lies in balance: caring for others without losing themselves, and enjoying life without excess. A 6 who keeps that balance makes every space they touch feel like home.',
      ],
      ta: [
        'தண்ணீர் தேவைப்படும் செடியையும், ஒரு அழைப்புக்காகக் காத்திருக்கும் நண்பரையும் எண் 6 கவனிக்கும். அழகுணர்வையும் இணக்கத்தின் மீதான ஆழ்ந்த விருப்பத்தையும் சுக்கிரன் அவர்களுக்குத் தருகிறார். அதனால் பெரும்பாலும் அவர்கள் வீட்டின் இதயமாகவோ, கொண்டாட்டத்துக்கு அனைவரையும் ஒன்றுசேர்ப்பவராகவோ இருப்பார்கள்.',
        'சமநிலையில்தான் அவர்களின் வளர்ச்சி உள்ளது: தங்களை இழக்காமல் மற்றவர்களைப் பேணுவது, அளவு மீறாமல் வாழ்க்கையை ரசிப்பது. அந்தச் சமநிலையைக் காக்கும் எண் 6, தான் தொடும் ஒவ்வொரு இடத்தையும் வீடு போல உணரச் செய்யும்.',
      ],
    },
    friendly: [5, 8],
  },
  {
    n: 7,
    graha: 'kethu',
    title: { en: 'The seeker', ta: 'தேடல் கொண்டவர்' },
    summary: {
      en: 'Number 7 walks with Kethu: introspection, intuition, research and a pull toward spiritual and hidden truths.',
      ta: 'எண் 7 கேதுவுடன் நடக்கிறது: சுயபரிசோதனை, உள்ளுணர்வு, ஆராய்ச்சி, ஆன்மிக மற்றும் மறைந்த உண்மைகள் மீதான ஈர்ப்பு.',
    },
    keywords: {
      en: ['Introspection', 'Intuition', 'Research', 'Spirituality', 'Solitude'],
      ta: ['சுயபரிசோதனை', 'உள்ளுணர்வு', 'ஆராய்ச்சி', 'ஆன்மிகம்', 'தனிமை'],
    },
    strengths: {
      en: [
        'A deep, analytical mind',
        'Strong intuition and a rich inner life',
        'Comfortable with silence and solitude',
        'Drawn to healing, research and philosophy',
      ],
      ta: [
        'ஆழமான, பகுப்பாய்வு செய்யும் மனம்',
        'வலுவான உள்ளுணர்வும் வளமான அக வாழ்வும்',
        'அமைதியிலும் தனிமையிலும் இயல்பாக இருப்பார்',
        'மருத்துவம், ஆராய்ச்சி, தத்துவம் மீது ஈர்ப்பு',
      ],
    },
    challenges: {
      en: [
        'Can withdraw from people for too long',
        'May seem distant or hard to read',
        'Can doubt the practical world',
      ],
      ta: [
        'நீண்ட காலம் மனிதர்களிடமிருந்து விலகியிருக்கலாம்',
        'தொலைவானவராகவோ புரிந்துகொள்ளக் கடினமானவராகவோ தோன்றலாம்',
        'நடைமுறை உலகின் மீது சந்தேகம் கொள்ளலாம்',
      ],
    },
    reading: {
      en: [
        'A 7 asks why. Where others are satisfied with the surface, they want the root, whether in science, scripture, medicine or their own heart. Kethu, the graha of letting go, gives them a quiet independence from what the crowd values.',
        'Their path is to bring what they discover back into the world. When a 7 shares their insight with patience, as a healer, researcher, writer or spiritual guide, their solitude becomes a gift to others.',
      ],
      ta: [
        'எண் 7 எப்போதும் “ஏன்?” என்று கேட்கும். மற்றவர்கள் மேலோட்டமாகத் திருப்தி அடையும்போது, அறிவியலிலோ, மறைநூல்களிலோ, மருத்துவத்திலோ, தங்கள் மனதிலோ அவர்கள் வேரைத் தேடுவார்கள். விட்டுவிடுதலின் கிரகமான கேது, கூட்டம் மதிப்பவற்றிலிருந்து விலகிய அமைதியான சுதந்திரத்தை அவர்களுக்குத் தருகிறார்.',
        'தாங்கள் கண்டறிந்ததை மீண்டும் உலகுக்குக் கொண்டு வருவதே அவர்களின் பாதை. மருத்துவராகவோ, ஆய்வாளராகவோ, எழுத்தாளராகவோ, ஆன்மிக வழிகாட்டியாகவோ பொறுமையுடன் தங்கள் ஞானத்தைப் பகிரும்போது, எண் 7-ன் தனிமை மற்றவர்களுக்கு ஒரு வரமாகிறது.',
      ],
    },
    friendly: [6, 9],
  },
  {
    n: 8,
    graha: 'sani',
    title: { en: 'The builder', ta: 'கட்டமைப்பவர்' },
    summary: {
      en: 'Number 8 belongs to Sani: discipline, endurance, responsibility and success that is earned slowly and lasts.',
      ta: 'எண் 8 சனிக்குரியது: ஒழுக்கம், சகிப்புத்தன்மை, பொறுப்பு, மெதுவாக ஈட்டப்பட்டு நிலைத்து நிற்கும் வெற்றி.',
    },
    keywords: {
      en: ['Discipline', 'Endurance', 'Responsibility', 'Justice', 'Patience'],
      ta: ['ஒழுக்கம்', 'சகிப்புத்தன்மை', 'பொறுப்பு', 'நீதி', 'பொறுமை'],
    },
    strengths: {
      en: [
        'Keeps working steadily when others give up',
        'A deep sense of duty and fairness',
        'Builds things that last',
        'Wise beyond their years',
      ],
      ta: [
        'மற்றவர்கள் கைவிடும்போதும் தொடர்ந்து உழைப்பார்',
        'கடமையும் நியாயமும் பற்றிய ஆழ்ந்த உணர்வு',
        'நிலைத்து நிற்பவற்றை உருவாக்குவார்',
        'வயதுக்கு மீறிய முதிர்ச்சி',
      ],
    },
    challenges: {
      en: [
        'Results can feel slow in coming',
        'May carry burdens alone',
        'Can be too serious or too hard on themselves',
      ],
      ta: [
        'பலன்கள் தாமதமாக வருவது போல் தோன்றலாம்',
        'சுமைகளைத் தனியாகச் சுமக்கக்கூடும்',
        'அதிகக் கண்டிப்புடனும் தங்களிடமே கடுமையாகவும் இருக்கலாம்',
      ],
    },
    reading: {
      en: [
        'Many people are wary of the number 8, much as they are of Sani, but tradition paints a fairer picture. An 8 is built for the long road. They respect effort, keep their word and often rise late but solidly, earning respect that does not fade.',
        "Their lesson is to let others share the load and to be gentle with themselves along the way. Patience is Sani's gift, and an 8 who extends that patience to their own journey finds that time is on their side.",
      ],
      ta: [
        'சனியைப் போலவே எண் 8-ஐயும் பலர் தயக்கத்துடன் பார்ப்பது உண்டு. ஆனால் மரபு அதைவிட நியாயமான சித்திரத்தைத் தருகிறது. நீண்ட பயணத்துக்கென்றே அமைந்தது எண் 8. உழைப்பை மதித்து, சொன்ன சொல்லைக் காப்பார்கள். தாமதமாக உயர்ந்தாலும் உறுதியாக உயர்ந்து, மங்காத மரியாதையைப் பெறுவார்கள்.',
        'சுமையை மற்றவர்களுடன் பகிர்ந்துகொள்வதும், வழியில் தங்களிடம் தாங்களே கனிவாக இருப்பதும்தான் அவர்கள் கற்க வேண்டிய பாடம். பொறுமையே சனியின் வரம். அந்தப் பொறுமையைத் தன் பயணத்துக்கும் நீட்டும் எண் 8, காலம் தன் பக்கம் இருப்பதை உணரும்.',
      ],
    },
    friendly: [5, 6],
  },
  {
    n: 9,
    graha: 'sevvai',
    title: { en: 'The warrior', ta: 'வீரர்' },
    summary: {
      en: 'Number 9 burns with Sevvai: courage, energy, protectiveness and the drive to fight for the people and causes it loves.',
      ta: 'எண் 9 செவ்வாயின் நெருப்புடன் ஒளிர்கிறது: தைரியம், ஆற்றல், காக்கும் குணம், நேசிக்கும் மனிதர்களுக்காகவும் கொள்கைகளுக்காகவும் போராடும் முனைப்பு.',
    },
    keywords: {
      en: ['Courage', 'Energy', 'Protection', 'Action', 'Passion'],
      ta: ['தைரியம்', 'ஆற்றல்', 'பாதுகாப்பு', 'செயல்', 'தீவிர ஆர்வம்'],
    },
    strengths: {
      en: [
        'Acts quickly and decisively',
        'Protective of family and friends',
        'High physical energy and stamina',
        'Thrives on a challenge',
      ],
      ta: [
        'விரைவாகவும் உறுதியாகவும் செயல்படுவார்',
        'குடும்பத்தையும் நண்பர்களையும் காப்பார்',
        'உயர்ந்த உடல் ஆற்றலும் தாங்கும் சக்தியும்',
        'சவால்களில் மேலும் வளர்வார்',
      ],
    },
    challenges: {
      en: ['A quick temper', 'Impatience with slower people', 'May rush in before thinking'],
      ta: [
        'சட்டென்று வரும் கோபம்',
        'மெதுவாகச் செயல்படுபவர்களிடம் பொறுமையின்மை',
        'யோசிப்பதற்கு முன்பே களத்தில் இறங்கக்கூடும்',
      ],
    },
    reading: {
      en: [
        'Nine is the last of the root digits, and it has a curious property: add 9 to any number and its root does not change. Numerologists read this as completeness. Joined to Sevvai, it describes people who finish what they start and stand up for others without being asked.',
        'The fire of 9 needs a worthy cause. When their energy is aimed at protecting, building and serving rather than at proving a point, a 9 becomes the brave friend everyone hopes to have.',
      ],
      ta: [
        'அடிப்படை எண்களில் கடைசியானது 9. அதற்கு ஒரு வியப்பான பண்பு உண்டு: எந்த எண்ணுடன் 9-ஐக் கூட்டினாலும் அதன் மூல எண் மாறாது. எண் கணித நிபுணர்கள் இதை முழுமையின் அடையாளமாகப் பார்க்கிறார்கள். செவ்வாயுடன் இணையும்போது, தொடங்கியதை முடிப்பவர்களையும், கேட்காமலேயே மற்றவர்களுக்காக நிற்பவர்களையும் இது குறிக்கிறது.',
        'எண் 9-ன் நெருப்புக்கு ஒரு தகுதியான நோக்கம் தேவை. தான் சொல்வதை நிரூபிப்பதற்குப் பதிலாகக் காப்பதிலும், கட்டியெழுப்புவதிலும், சேவை செய்வதிலும் அந்த ஆற்றல் செலுத்தப்படும்போது, எல்லோரும் விரும்பும் துணிச்சலான நண்பராக எண் 9 மாறுகிறது.',
      ],
    },
    friendly: [1, 2, 3],
  },
];
