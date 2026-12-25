import type { Lesson } from '../types';

export const rasiAndNakshatra: Lesson = {
  slug: 'rasi-and-nakshatra',
  order: 4,
  title: { en: 'Rasi and nakshatra', ta: 'ராசியும் நட்சத்திரமும்' },
  description: {
    en: 'How the sky is divided into 12 rasis and 27 nakshatras, what a padam is, and why Tamil astrology names you by the Moon.',
    ta: 'வானம் 12 ராசிகளாகவும் 27 நட்சத்திரங்களாகவும் பிரிக்கப்படும் விதம், பாதம் என்றால் என்ன, தமிழ் ஜோதிடம் ஏன் சந்திரனை வைத்து உங்களை அடையாளம் காண்கிறது.',
  },
  minutes: 7,
  sections: [
    {
      heading: { en: 'One circle, two measures', ta: 'ஒரு வட்டம், இரண்டு அளவுகோல்கள்' },
      body: {
        en: [
          'Picture the band of sky that the Sun, Moon and planets travel through as a circle of 360 degrees. Tamil astrology measures that circle in two ways at once. Cut it into twelve equal parts and you have the rasis, 30 degrees each. Cut it into twenty-seven equal parts and you have the nakshatras, 13 degrees and 20 minutes each.',
          "The rasis follow the Sun's yearly journey, and the Tamil months are set by his passage through them: Chithirai begins when he enters Mesham, Vaikasi when he enters Rishabam, and so on around the year. The nakshatras follow the Moon, who spends roughly a day in each, which is why the day's star appears in every Tamil calendar.",
        ],
        ta: [
          'சூரியனும் சந்திரனும் கோள்களும் பயணிக்கும் வானப் பட்டையை 360 பாகை கொண்ட ஒரு வட்டமாகக் கற்பனை செய்யுங்கள். தமிழ் ஜோதிடம் அந்த வட்டத்தை ஒரே நேரத்தில் இரண்டு விதமாக அளக்கிறது. அதைப் பன்னிரண்டு சம பாகங்களாகப் பிரித்தால் தலா 30 பாகை கொண்ட ராசிகள். இருபத்தேழு சம பாகங்களாகப் பிரித்தால் தலா 13 பாகை 20 கலை கொண்ட நட்சத்திரங்கள்.',
          'ராசிகள் சூரியனின் ஆண்டுப் பயணத்தைப் பின்தொடர்கின்றன. தமிழ் மாதங்களும் சூரியன் அவற்றைக் கடப்பதை வைத்தே அமைகின்றன: சூரியன் மேஷத்தில் நுழையும்போது சித்திரை, ரிஷபத்தில் நுழையும்போது வைகாசி, இப்படியே ஆண்டு முழுவதும் தொடர்கிறது. நட்சத்திரங்கள் சந்திரனைப் பின்தொடர்கின்றன. ஒவ்வொரு நட்சத்திரத்திலும் அவர் ஏறக்குறைய ஒரு நாள் இருப்பதால்தான், ஒவ்வொரு தமிழ் நாட்காட்டியிலும் அன்றைய நட்சத்திரம் இடம் பெறுகிறது.',
        ],
      },
    },
    {
      heading: { en: 'The twelve rasis', ta: 'பன்னிரண்டு ராசிகள்' },
      body: {
        en: [
          "The rasis run from Mesham to Meenam. Each has a ruling graha, an element and a modality. The elements cycle through fire, earth, air and water, so Mesham is fire, Rishabam earth, Mithunam air, Kadagam water, and the pattern repeats. The modalities cycle through movable, fixed and dual, describing whether a sign's energy starts things, holds them steady or adapts them.",
          'Because these qualities repeat, every rasi shares something with others. Mesham, Simmam and Dhanusu are the three fire signs, for example, and Kadagam, Viruchigam and Meenam the three water signs. Astrologers use these families when describing temperament.',
        ],
        ta: [
          'ராசிகள் மேஷம் முதல் மீனம் வரை செல்கின்றன. ஒவ்வொன்றுக்கும் ஓர் அதிபதி கிரகம், ஒரு தத்துவம், ஒரு தன்மை உண்டு. நெருப்பு, நிலம், காற்று, நீர் என்று தத்துவங்கள் சுழல்கின்றன: மேஷம் நெருப்பு, ரிஷபம் நிலம், மிதுனம் காற்று, கடகம் நீர், பிறகு மீண்டும் இதே வரிசை. சரம், ஸ்திரம், உபயம் என்று தன்மைகள் சுழல்கின்றன. ஒரு ராசியின் ஆற்றல் புதியதைத் தொடங்குகிறதா, இருப்பதை நிலையாகத் தக்கவைக்கிறதா, மாற்றத்துக்கு ஏற்பத் தகவமைகிறதா என்பதை அவை விவரிக்கின்றன.',
          'இந்தப் பண்புகள் மீண்டும் மீண்டும் வருவதால், ஒவ்வொரு ராசியும் மற்ற சில ராசிகளுடன் பொதுவான ஒன்றைப் பகிர்ந்துகொள்கிறது. உதாரணமாக, மேஷம், சிம்மம், தனுசு மூன்றும் நெருப்பு ராசிகள். கடகம், விருச்சிகம், மீனம் மூன்றும் நீர் ராசிகள். ஒருவரின் இயல்பை விவரிக்கும்போது ஜோதிடர்கள் இந்தக் குடும்பங்களைப் பயன்படுத்துகின்றனர்.',
        ],
      },
    },
    {
      heading: {
        en: 'The twenty-seven nakshatras and their padams',
        ta: 'இருபத்தேழு நட்சத்திரங்களும் அவற்றின் பாதங்களும்',
      },
      body: {
        en: [
          'In Indian tradition the nakshatras are older than the rasis, and each is anchored to a recognisable star or group of stars, from Aswini near the head of the ram to Revathi among the fish. Every nakshatra has a ruling graha in the Vimshottari order, a presiding deity, a symbol, a gana and an animal, the yoni, that is used in marriage matching.',
          'Each nakshatra is split into four padams, or quarters, of 3 degrees and 20 minutes. Nine padams fill exactly one rasi, since nine times 3 degrees 20 minutes is 30 degrees. So every rasi holds two and a quarter nakshatras, and nine nakshatras, among them Karthigai and Visakam, sit across two rasis with some padams in each.',
          "Padams matter in practice. The traditional first syllables for a baby's name are given padam by padam, and when a nakshatra spans two rasis, the padam tells you which rasi a person belongs to.",
        ],
        ta: [
          'இந்திய மரபில் ராசிகளைவிட நட்சத்திரங்கள் பழமையானவை. ஆட்டின் தலைப் பகுதிக்கு அருகில் உள்ள அஸ்வினி முதல் மீன்களிடையே உள்ள ரேவதி வரை, ஒவ்வொன்றும் அடையாளம் காணக்கூடிய ஒரு நட்சத்திரத்துடனோ நட்சத்திரக் கூட்டத்துடனோ இணைக்கப்பட்டுள்ளது. ஒவ்வொரு நட்சத்திரத்துக்கும் விம்சோத்தரி வரிசையில் ஓர் அதிபதி கிரகம், ஓர் அதிதேவதை, ஒரு சின்னம், ஒரு கணம், திருமணப் பொருத்தத்தில் பயன்படும் யோனி எனும் ஒரு விலங்கு உண்டு.',
          'ஒவ்வொரு நட்சத்திரமும் தலா 3 பாகை 20 கலை கொண்ட நான்கு பாதங்களாகப் பிரிக்கப்படுகிறது. ஒன்பது பாதங்கள் சேர்ந்தால் சரியாக ஒரு ராசி, ஏனெனில் 3 பாகை 20 கலையை ஒன்பதால் பெருக்கினால் 30 பாகை. எனவே ஒவ்வொரு ராசியிலும் இரண்டே கால் நட்சத்திரங்கள் அடங்கும். கார்த்திகை, விசாகம் உட்பட ஒன்பது நட்சத்திரங்கள் இரண்டு ராசிகளில் பரவி, சில பாதங்களை ஒன்றிலும் மற்றவற்றை அடுத்ததிலும் கொண்டுள்ளன.',
          'நடைமுறையில் பாதங்கள் முக்கியமானவை. குழந்தையின் பெயருக்கான மரபு முதல் எழுத்துகள் பாதவாரியாகவே தரப்படுகின்றன. ஒரு நட்சத்திரம் இரண்டு ராசிகளில் பரவியிருக்கும்போது, ஒருவர் எந்த ராசி என்பதைப் பாதமே சொல்லும்.',
        ],
      },
    },
    {
      heading: {
        en: 'Your janma rasi and janma nakshatram',
        ta: 'உங்கள் ஜென்ம ராசியும் ஜென்ம நட்சத்திரமும்',
      },
      body: {
        en: [
          'When a Tamil astrologer asks for your rasi and star, they mean the position of the Moon at the moment you were born. The rasi the Moon occupied is your janma rasi, and the nakshatra is your janma nakshatram. Someone born with the Moon at 15 degrees of sidereal Rishabam, for example, has Rishabam as rasi and Rohini as star, since Rohini runs from 10 degrees to 23 degrees 20 minutes of that sign.',
          'This is different from the lagnam, the rasi rising on the eastern horizon at birth, which changes roughly every two hours and needs an exact birth time. The janma nakshatram changes about once a day, so most people can learn it from their birth date and an approximate time, though the change from one star to the next can happen at any hour.',
        ],
        ta: [
          'ஒரு தமிழ் ஜோதிடர் உங்கள் ராசியையும் நட்சத்திரத்தையும் கேட்கும்போது, நீங்கள் பிறந்த நொடியில் சந்திரன் இருந்த இடத்தையே குறிப்பிடுகிறார். சந்திரன் இருந்த ராசி உங்கள் ஜென்ம ராசி, சந்திரன் இருந்த நட்சத்திரம் உங்கள் ஜென்ம நட்சத்திரம். உதாரணமாக, நிராயன ரிஷபத்தின் 15 பாகையில் சந்திரன் இருக்கும்போது பிறந்தவருக்கு ராசி ரிஷபம், நட்சத்திரம் ரோகிணி. ஏனெனில் ரிஷபத்தின் 10 பாகை முதல் 23 பாகை 20 கலை வரை ரோகிணி பரவியுள்ளது.',
          'இது லக்னத்திலிருந்து வேறுபட்டது. பிறக்கும் நேரத்தில் கிழக்கு அடிவானத்தில் உதயமாகும் ராசியே லக்னம். அது ஏறக்குறைய இரண்டு மணி நேரத்துக்கு ஒருமுறை மாறுவதால் துல்லியமான பிறந்த நேரம் தேவை. ஜென்ம நட்சத்திரம் ஏறக்குறைய நாளுக்கு ஒருமுறை மாறுகிறது. எனவே பிறந்த தேதியும் தோராயமான நேரமும் இருந்தாலே பெரும்பாலானவர்கள் அதை அறியலாம். ஆனால் ஒரு நட்சத்திரத்திலிருந்து அடுத்ததற்கு மாறுவது எந்த நேரத்திலும் நிகழலாம் என்பதை நினைவில் கொள்ளுங்கள்.',
        ],
      },
    },
    {
      heading: { en: 'Why the Moon?', ta: 'ஏன் சந்திரன்?' },
      body: {
        en: [
          'Popular Western astrology is built around the Sun sign. Tamil practice turns to the Moon for several reasons. The Moon signifies the mind, and the tradition holds that how we feel and respond shapes daily life more than anything else. The Moon also moves quickly, so it gives a finer, more personal marker than the Sun, which spends a whole month in each sign.',
          "The Moon's position also drives the most practical tools. The Vimshottari dasa periods are counted from the janma nakshatram. Gochara, or transit, readings such as Guru peyarchi and Sani peyarchi are read from the janma rasi. Marriage porutham compares the two partners' stars. Daily rasi palan in newspapers and apps is written for the twelve Moon signs for the same reason.",
        ],
        ta: [
          'மேற்கத்திய வெகுஜன ஜோதிடம் சூரிய ராசியை மையமாகக் கொண்டது. தமிழ் மரபு பல காரணங்களுக்காகச் சந்திரனை நாடுகிறது. சந்திரன் மனதின் காரகன். நாம் எப்படி உணர்கிறோம், எப்படி எதிர்வினையாற்றுகிறோம் என்பதே அன்றாட வாழ்க்கையை மற்ற எதையும்விட அதிகம் வடிவமைக்கிறது என்பது மரபின் பார்வை. மேலும், ஒவ்வொரு ராசியிலும் ஒரு முழு மாதம் தங்கும் சூரியனைவிட வேகமாக நகரும் சந்திரன், நுட்பமான, தனிப்பட்ட அடையாளத்தைத் தருகிறார்.',
          'மிக நடைமுறையான கருவிகளும் சந்திரனின் நிலையையே சார்ந்துள்ளன. விம்சோத்தரி தசைகள் ஜென்ம நட்சத்திரத்திலிருந்தே கணக்கிடப்படுகின்றன. குருப் பெயர்ச்சி, சனிப் பெயர்ச்சி போன்ற கோசார பலன்கள் ஜென்ம ராசியிலிருந்தே பார்க்கப்படுகின்றன. திருமணப் பொருத்தம் இருவரின் நட்சத்திரங்களையும் ஒப்பிடுகிறது. செய்தித்தாள்களிலும் செயலிகளிலும் வரும் தினசரி ராசிபலன் பன்னிரண்டு சந்திர ராசிகளுக்கே எழுதப்படுவதும் இதனால்தான்.',
        ],
      },
    },
  ],
  faq: [
    {
      q: { en: 'How many nakshatras are there?', ta: 'எத்தனை நட்சத்திரங்கள் உள்ளன?' },
      a: {
        en: 'Twenty-seven, each covering 13 degrees 20 minutes of the zodiac and divided into four padams. Some older lists add a twenty-eighth, Abhijit, which is still used mainly for muhurtham.',
        ta: 'இருபத்தேழு. ஒவ்வொன்றும் ராசி மண்டலத்தின் 13 பாகை 20 கலையைக் கொண்டு நான்கு பாதங்களாகப் பிரிக்கப்பட்டுள்ளது. சில பழைய பட்டியல்கள் அபிஜித் என்ற இருபத்தெட்டாவது நட்சத்திரத்தையும் சேர்க்கின்றன. அது இன்று பெரும்பாலும் முகூர்த்தத்துக்கு மட்டுமே பயன்படுகிறது.',
      },
    },
    {
      q: {
        en: 'Is my rasi decided by the Sun or the Moon?',
        ta: 'என் ராசி சூரியனால் தீர்மானிக்கப்படுகிறதா, சந்திரனாலா?',
      },
      a: {
        en: "In Tamil practice your rasi is the sign the Moon occupied at birth. The Sun's sign is used too, but it is not what people mean when they ask your rasi.",
        ta: 'தமிழ் மரபில் நீங்கள் பிறந்தபோது சந்திரன் இருந்த ராசியே உங்கள் ராசி. சூரியன் இருந்த ராசியும் பயன்படுகிறது, ஆனால் ஒருவர் உங்கள் ராசியைக் கேட்கும்போது அதைக் குறிப்பிடுவதில்லை.',
      },
    },
    {
      q: { en: 'What is a padam?', ta: 'பாதம் என்றால் என்ன?' },
      a: {
        en: 'A quarter of a nakshatra, 3 degrees 20 minutes long. Nine padams make one rasi, and padams are used for naming syllables and for placing a star that spans two signs.',
        ta: 'நட்சத்திரத்தின் கால் பகுதி, 3 பாகை 20 கலை நீளம் கொண்டது. ஒன்பது பாதங்கள் சேர்ந்தால் ஒரு ராசி. பெயர் எழுத்துகளைத் தேர்வு செய்யவும், இரண்டு ராசிகளில் பரவிய நட்சத்திரத்தை எந்த ராசியில் வைப்பது என்று அறியவும் பாதங்கள் பயன்படுகின்றன.',
      },
    },
    {
      q: { en: 'Why do I need my birth time?', ta: 'பிறந்த நேரம் ஏன் தேவை?' },
      a: {
        en: 'The Moon changes nakshatra about once a day, so the date is often enough for your star. Your lagnam changes every two hours or so, and needs the exact time.',
        ta: 'சந்திரன் ஏறக்குறைய நாளுக்கு ஒருமுறைதான் நட்சத்திரம் மாறுவதால், பெரும்பாலும் தேதியே உங்கள் நட்சத்திரத்தைச் சொல்லப் போதுமானது. ஆனால் லக்னம் சுமார் இரண்டு மணி நேரத்துக்கு ஒருமுறை மாறுவதால், அதற்குச் சரியான நேரம் தேவை.',
      },
    },
  ],
};
