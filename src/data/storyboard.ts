export interface StoryboardCue {
  offsetRatio: number; // 0.0 to 1.0 within scene
  text: string;
}

export interface SceneCallout {
  id: string;
  label: string;
  sublabel?: string;
}

export type DocumentaryFilmId = 'global' | 'ulaanbaatar';

export interface DocumentaryScene {
  id: string;
  index: number;
  roman: string;
  timeRangeLabel: string;
  title: string;
  subtitle: string;
  durationSec: number;
  cameraStart: [number, number, number];
  cameraEnd: [number, number, number];
  lookAtStart: [number, number, number];
  lookAtEnd: [number, number, number];
  narration: string;
  cues: StoryboardCue[];
  callouts: SceneCallout[];
  highlightExplanation?: string;
  mode: 'earth-polluted' | 'earth-clean' | 'city-sources' | 'micro-global' | 'micro-pm' | 'body' | 'consequences' | 'solutions' | 'city-intro' | 'city-clean';
}

export interface DocumentaryFilm {
  id: DocumentaryFilmId;
  label: string;
  mainTopic: string;
  subtitle: string;
  totalDuration: number;
  scenes: DocumentaryScene[];
}

export const GLOBAL_DOCUMENTARY_SCENES: DocumentaryScene[] = [
  {
    id: 'global-1',
    index: 0,
    roman: 'I',
    timeRangeLabel: '00:00 – 00:15',
    title: 'ДЭЛХИЙН АГААРЫН БОХИРДОЛ',
    subtitle: 'Нэг дэлхий. Нэг агаар. Нэг ирээдүй.',
    durationSec: 15,
    cameraStart: [0, 96, 25],
    cameraEnd: [0, 96.4, 14.5],
    lookAtStart: [0, 96, 0],
    lookAtEnd: [0, 96, 0],
    narration:
      'Сансрын уудмаас харахад манай цэнхэр гараг гайхалтай амгалан харагдана. Гэвч агаар мандал руу ойртох тусам тивүүдийн дээгүүр цэлмэг хөх тэнгэрийг саарал утаан бүрхүүл халхлан тогтож буй нь харагддаг.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Сансраас харахад цэнхэр тэнгэрийн зэрэгцээ олон тивийн дээгүүр агаарын бохирдлын саарал бүс тодордог.',
      },
      {
        offsetRatio: 0.45,
        text: 'ДЭЛХИЙН АГААРЫН БОХИРДОЛ — Нэг дэлхий. Нэг агаар. Нэг ирээдүй.',
      },
    ],
    callouts: [
      { id: 'planet', label: 'Манай гараг · Агаар мандал', sublabel: 'Цэлмэг хөх тэнгэр ба бохирдсон бүсүүдийн ялгаа' },
    ],
    mode: 'earth-polluted',
  },
  {
    id: 'global-2',
    index: 1,
    roman: 'II',
    timeRangeLabel: '00:15 – 00:35',
    title: 'Дэлхийн бохирдлын эх үүсвэр',
    subtitle: 'Үйлдвэрлэл, тээвэр, эрчим хүч, хөдөө аж ахуй, барилга ба ойн түймэр',
    durationSec: 20,
    cameraStart: [-26, 11, 20],
    cameraEnd: [22, 10, 14],
    lookAtStart: [-10, 2.5, -2],
    lookAtEnd: [8, 2, -3],
    narration:
      'Дэлхий даяар агаарыг бохирдуулж буй гол хүчин зүйлүүд нь хүнд үйлдвэр, нүүрс ба чулуужсан түлшний цахилгаан станц, их хотуудын авто замын түгжрэл, хөдөө аж ахуй, барилгын тоосжилт болон ой хээрийн түймрийн утаа юм.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Томоохон үйлдвэр, чулуужсан түлшний станц болон хотын замын түгжрэлээс хорт хий, утаа тасралтгүй ялгарна.',
      },
      {
        offsetRatio: 0.5,
        text: 'Хөдөө аж ахуйн үйл ажиллагаа, барилгын тоосжилт, ойн түймрийн утаа агаар мандалд тархдаг.',
      },
    ],
    callouts: [
      { id: 'factories', label: 'Томоохон үйлдвэр ба станцууд' },
      { id: 'traffic', label: 'Хотуудын замын түгжрэл' },
      { id: 'agri', label: 'Хөдөө аж ахуй ба барилгын тоос' },
      { id: 'wildfire', label: 'Ойн түймрийн утаа' },
    ],
    mode: 'city-sources',
  },
  {
    id: 'global-3',
    index: 2,
    roman: 'III',
    timeRangeLabel: '00:35 – 00:55',
    title: 'Агаарын бохирдлын шинжлэх ухаан',
    subtitle: 'PM2.5, PM10, азотын давхар исэл, хүхрийн давхар исэл, озон ба нүүрстөрөгчийн дутуу исэл',
    durationSec: 20,
    cameraStart: [0, 30.2, 19.5],
    cameraEnd: [0, 30.2, 13.0],
    lookAtStart: [0, 30, 0],
    lookAtEnd: [0, 30, 0],
    narration:
      'Агаар мандалд хатуу ширхэгт тоосонцор болон хорт хийнүүд холилдон ордог. Бүдүүн ширхэгтэй РМ10 ба хэт нарийн РМ2.5 тоосонцрын зэрэгцээ азотын давхар исэл, хүхрийн давхар исэл, газрын түвшний озон, нүүрстөрөгчийн дутуу исэл зэрэг хийнүүд агаарыг бохирдуулдаг.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Тоосонцор (РМ2.5 ба РМ10) нь агаарт хөвөх бичил хатуу болон шингэн дуслууд юм.',
      },
      {
        offsetRatio: 0.48,
        text: 'Харин азотын давхар исэл, хүхрийн давхар исэл, газрын озон ба нүүрстөрөгчийн дутуу исэл нь химийн хорт хийнүүд болно.',
      },
    ],
    highlightExplanation:
      'Нарийн тоосонцор хэмжээгээрээ өөр бол хийн бохирдуулагчид нарны гэрэл, чийгтэй урвалд орж шинэ хорт нэгдэл үүсгэдэг.',
    callouts: [
      { id: 'pm25', label: 'Нарийн тоосонцор (РМ2.5)' },
      { id: 'pm10', label: 'Том ширхэгт тоосонцор (РМ10)' },
      { id: 'no2', label: 'Азотын давхар исэл (NO₂)' },
      { id: 'so2', label: 'Хүхрийн давхар исэл (SO₂)' },
      { id: 'o3', label: 'Газрын түвшний озон (O₃)' },
      { id: 'co', label: 'Нүүрстөрөгчийн дутуу исэл (CO)' },
    ],
    mode: 'micro-global',
  },
  {
    id: 'global-4',
    index: 3,
    roman: 'IV',
    timeRangeLabel: '00:55 – 01:15',
    title: 'Хүний эрүүл мэндэд үзүүлэх нөлөө',
    subtitle: 'Нарийн ширхэгт тоосонцор амьсгалын тогтолцоонд нэвтрэх нь',
    durationSec: 20,
    cameraStart: [54.2, 5.4, 13.4],
    cameraEnd: [60.2, 4.15, 7.9],
    lookAtStart: [60, 4.1, 0],
    lookAtEnd: [60, 3.85, 0],
    narration:
      'Хүн амьсгалах үед нарийн ширхэгт тоосонцор биеийн байгалийн шүүлтүүрийг давж амьсгалын замаар дамжин уушгины гүнд нэвтэрдэг. Энэ нь уушги, амьсгалын зам, зүрх судасны тогтолцоо болон хүний ерөнхий эрүүл мэндэд урт хугацааны эрсдэл дагуулдаг.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Нарийн ширхэгт тоосонцор амьсгалын замаар орж уушгины цулцанд тунадаг.',
      },
      {
        offsetRatio: 0.5,
        text: 'Үүний нөлөө нь уушги, амьсгалын зам, зүрх судасны тогтолцоо болон хүний ерөнхий эрүүл мэндэд илэрдэг.',
      },
    ],
    callouts: [
      { id: 'lungs', label: 'Уушги', sublabel: 'Цулцангийн хийн солилцоонд нөлөөлнө' },
      { id: 'airway', label: 'Амьсгалын зам', sublabel: 'Салст бүрхүүлийн үрэвсэл, цочрол' },
      { id: 'cardio', label: 'Зүрх судасны тогтолцоо', sublabel: 'Судас болон зүрхний ачаалал нэмнэ' },
      { id: 'general', label: 'Хүний ерөнхий эрүүл мэнд', sublabel: 'Дархлаа болон биеийн тэсвэрт нөлөөлнө' },
    ],
    mode: 'body',
  },
  {
    id: 'global-5',
    index: 4,
    roman: 'V',
    timeRangeLabel: '01:15 – 01:35',
    title: 'Байгаль орчны үр дагавар',
    subtitle: 'Утаан хөшиг, хүчиллэг бороо, экосистем ба уур амьсгалын ялгаа',
    durationSec: 20,
    cameraStart: [-25, 13.5, 24],
    cameraEnd: [16, 12.5, 22],
    lookAtStart: [-4, 4, -2],
    lookAtEnd: [2, 4, -2],
    narration:
      'Хүхэр ба азотын исэл агаарт ууссанаар хүчиллэг бороо орж, хөрс, ус болон экосистемийг гэмтээдэг. Агаарын бохирдол ба уур амьсгалын өөрчлөлт нь нэг ижил үзэгдэл биш боловч чулуужсан түлшний шаталтаас үүдэн хоёул харилцан бие биеэ хүчитгэдэг.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Хотуудын утаан бүрхүүл, хүчиллэг бороо болон ойн түймрийн утаа байгалийн экосистемд дарамт учруулна.',
      },
      {
        offsetRatio: 0.48,
        text: 'Агаарын бохирдол нь эрүүл мэндэд шууд нөлөөлдөг бол хүлэмжийн хий дэлхийн дулаарлыг өдөөдөг — өөр өөр боловч холбоотой үзэгдлүүд юм.',
      },
    ],
    highlightExplanation:
      'Чухал ялгаа: Агаарын бохирдол нь амьсгалах агаарыг хордуулдаг бол хүлэмжийн хий нь дулаан барьж уур амьсгалын өөрчлөлтийг хурдасгадаг.',
    callouts: [
      { id: 'acid-rain', label: 'Хүчиллэг бороо', sublabel: 'Ой мод, хөрс, усан санд сөрөг нөлөөтэй' },
      { id: 'ecosystem', label: 'Экосистем ба ойн түймэр', sublabel: 'Бүс нутаг дамнасан утааны нүүдэл' },
      { id: 'climate-diff', label: 'Уур амьсгал ба агаарын бохирдол', sublabel: 'Тусдаа үзэгдэл боловч нийтлэг эх үүсвэртэй' },
    ],
    mode: 'consequences',
  },
  {
    id: 'global-6',
    index: 5,
    roman: 'VI',
    timeRangeLabel: '01:35 – 01:50',
    title: 'Дэлхийн шийдэл',
    subtitle: 'Сэргээгдэх эрчим хүч, цахилгаан тээвэр, ногоон хот ба олон улсын хамтын ажиллагаа',
    durationSec: 15,
    cameraStart: [-26, 13, 26],
    cameraEnd: [20, 12, 22],
    lookAtStart: [0, 3, 0],
    lookAtEnd: [0, 3, -2],
    narration:
      'Өнөөдөр улс орнууд нар, салхины сэргээгдэх эрчим хүч, цахилгаан нийтийн тээвэр, цэвэр үйлдвэрлэлийн технологи, хотын ногоон байгууламж болон олон улсын хамтын ажиллагаагаар дамжуулан цэлмэг тэнгэрийг сэргээж байна.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Нар ба салхины сэргээгдэх эрчим хүч, цахилгаан нийтийн тээвэр болон цэвэр технологи бохирдлыг бууруулна.',
      },
      {
        offsetRatio: 0.5,
        text: 'Хотын ногоон байгууламж ба улс орнуудын хамтын ажиллагаа дэлхийн агаарыг цэвэршүүлэх түлхүүр юм.',
      },
    ],
    callouts: [
      { id: 'renewables', label: 'Сэргээгдэх нар, салхины эрчим хүч' },
      { id: 'ev-transit', label: 'Цахилгаан нийтийн тээвэр' },
      { id: 'clean-tech', label: 'Цэвэр үйлдвэрлэлийн технологи' },
      { id: 'urban-green', label: 'Хотын ногоон байгууламж' },
      { id: 'global-coop', label: 'Олон улсын хамтын ажиллагаа' },
    ],
    mode: 'solutions',
  },
  {
    id: 'global-7',
    index: 6,
    roman: 'VII',
    timeRangeLabel: '01:50 – 02:00',
    title: 'ЦЭВЭР АГААР БОЛ ХҮН БҮРИЙН ЭРХ.',
    subtitle: 'ДЭЛХИЙГЭЭ ХАМГААЛЪЯ. ИРЭЭДҮЙГЭЭ ХАМГААЛЪЯ.',
    durationSec: 10,
    cameraStart: [0, 96.3, 15.5],
    cameraEnd: [0, 96, 26],
    lookAtStart: [0, 96, 0],
    lookAtEnd: [0, 96, 0],
    narration:
      'Цэвэр агаар бол хүн бүрийн эрх. Дэлхийгээ хамгаалъя, ирээдүйгээ хамгаалъя.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'ЦЭВЭР АГААР БОЛ ХҮН БҮРИЙН ЭРХ.',
      },
      {
        offsetRatio: 0.45,
        text: 'ДЭЛХИЙГЭЭ ХАМГААЛЪЯ. ИРЭЭДҮЙГЭЭ ХАМГААЛЪЯ.',
      },
    ],
    callouts: [],
    mode: 'earth-clean',
  },
];

export const ULAANBAATAR_SCENES: DocumentaryScene[] = [
  {
    id: 'scene-1',
    index: 0,
    roman: 'I',
    timeRangeLabel: '00:00 – 00:15',
    title: 'АГААРЫН БОХИРДОЛ',
    subtitle: 'Бидний амьсгалж буй агаар ямар байна вэ?',
    durationSec: 15,
    cameraStart: [-38, 25, 44],
    cameraEnd: [10, 14, 26],
    lookAtStart: [0, 2, 0],
    lookAtEnd: [0, 3, -2],
    narration:
      'Өвлийн тэсгим хүйтэн өглөө, уулсаар хүрээлэгдсэн Улаанбаатар хот өтгөн саарал утаанд автжээ. Хөндийн хүйтэн агаарт түгжигдсэн бохирдол бидний өдөр тутам амьсгалж буй агаарын чанарыг сорьж байна.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Өвлийн улиралд уулсаар хүрээлэгдсэн Улаанбаатар хотын дээгүүр өтгөн саарал утаа бүрхэн тогтдог.',
      },
      {
        offsetRatio: 0.48,
        text: 'АГААРЫН БОХИРДОЛ — Бидний амьсгалж буй агаар ямар байна вэ?',
      },
    ],
    callouts: [
      { id: 'ub-winter', label: 'Улаанбаатар хот · Өвөл', sublabel: 'Хөндийн утааны бүрхүүл' },
      { id: 'inversion', label: 'Агаарын түгжрэл', sublabel: 'Хүйтэн агаарт утаа сарнихгүй хуримтлагддаг' },
    ],
    mode: 'city-intro',
  },
  {
    id: 'scene-2',
    index: 1,
    roman: 'II',
    timeRangeLabel: '00:15 – 00:30',
    title: 'Бохирдлын эх үүсвэр',
    subtitle: 'Гэр хороолол, тээврийн хэрэгсэл, үйлдвэрлэл ба тоосжилт',
    durationSec: 15,
    cameraStart: [-22, 7.8, -4.5],
    cameraEnd: [18, 8.8, 15],
    lookAtStart: [-8, 2.2, -9],
    lookAtEnd: [6, 2, 2],
    narration:
      'Агаарын бохирдлын үндсэн эх үүсвэр нь гэр хорооллын нүүрсний шаталт, авто замын хөдөлгөөн дэх тээврийн хэрэгслийн утаа, дулааны станц ба үйлдвэрийн ялгаруулалт, мөн агаарт дэгдэх хөрсний болон замын тоосжилт юм.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Гэр хорооллын нүүрсний галлагаа болон үйлдвэрийн яндангаас өтгөн утаа агаарт цутгана.',
      },
      {
        offsetRatio: 0.5,
        text: 'Автомашины утаа ба хөрсний тоосжилт нь хотын агаарын бохирдлыг улам нэмэгдүүлдэг.',
      },
    ],
    callouts: [
      { id: 'ger', label: 'Гэр хорооллын нүүрс галлагаа' },
      { id: 'traffic', label: 'Автомашины утаа' },
      { id: 'industry', label: 'Үйлдвэрийн ялгаруулалт' },
      { id: 'dust', label: 'Агаар дахь тоосжилт' },
    ],
    mode: 'city-sources',
  },
  {
    id: 'scene-3',
    index: 2,
    roman: 'III',
    timeRangeLabel: '00:30 – 00:45',
    title: 'Агаарын бохирдлын шинжлэх ухаан',
    subtitle: 'PM2.5 ба PM10 нарийн тоосонцрын хэмжээсийн харьцуулалт',
    durationSec: 15,
    cameraStart: [0, 30, 17.5],
    cameraEnd: [0, 30.6, 11.8],
    lookAtStart: [0, 30, 0],
    lookAtEnd: [0, 30, 0],
    narration:
      'Бичил ертөнцөд харвал PM10 бүдүүн ширхэгтэй тоосонцор болон түүнээс дөрөв дахин жижиг PM2.5 тоосонцор агаарт хөвдөг. Нарийн ширхэгт тоосонцор нь хүний амьсгалын замаар нэвтэрч, эрүүл мэндэд сөргөөр нөлөөлж болдог.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'PM10 нь 10 микрометр хүртэлх бүдүүн ширхэгтэй бол PM2.5 нь түүнээс 4 дахин жижиг (2.5 мкм) нарийн тоосонцор юм.',
      },
      {
        offsetRatio: 0.44,
        text: 'Нарийн ширхэгт тоосонцор нь хүний амьсгалын замаар нэвтэрч, эрүүл мэндэд сөргөөр нөлөөлж болдог.',
      },
    ],
    highlightExplanation:
      'Нарийн ширхэгт тоосонцор нь хүний амьсгалын замаар нэвтэрч, эрүүл мэндэд сөргөөр нөлөөлж болдог.',
    callouts: [
      { id: 'pm10', label: 'Том ширхэгт тоосонцор (10 мкм хүртэлх)' },
      { id: 'pm25', label: 'Нарийн ширхэгт тоосонцор (2.5 мкм хүртэлх)' },
    ],
    mode: 'micro-pm',
  },
  {
    id: 'scene-4',
    index: 3,
    roman: 'IV',
    timeRangeLabel: '00:45 – 01:00',
    title: 'Хүний эрүүл мэндэд үзүүлэх нөлөө',
    subtitle: 'Тунгалаг биеийн загвар ба уушгинд нэвтрэх нарийн тоосонцор',
    durationSec: 15,
    cameraStart: [54.2, 5.4, 13.4],
    cameraEnd: [60.2, 4.15, 7.9],
    lookAtStart: [60, 4.1, 0],
    lookAtEnd: [60, 3.85, 0],
    narration:
      'Нарийн ширхэгт тоосонцор хамрын шүүлтүүрийг давж амьсгалын замаар уушгины гүнд ордог. Ингэснээр уушгины хийн солилцоо болон зүрх судасны тогтолцооны үйл ажиллагаанд эрсдэл учруулдаг.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Амьсгалсан бохирдол амьсгалын дээд замаар орж уушгины гуурсан хоолойд хүрнэ.',
      },
      {
        offsetRatio: 0.5,
        text: 'Хэт нарийн тоосонцор уушги болон зүрх судасны тогтолцоонд сөрөг ачаалал үүсгэдэг.',
      },
    ],
    callouts: [
      { id: 'airway', label: 'Амьсгалын зам', sublabel: 'Цочрол ба үрэвслийн эрсдэл' },
      { id: 'lungs', label: 'Уушги', sublabel: 'Цулцангийн хийн солилцоонд саад учруулна' },
      { id: 'cardio', label: 'Зүрх судасны тогтолцоо', sublabel: 'Хүчилтөрөгчийн хангамж болон зүрхэнд нөлөөлнө' },
    ],
    mode: 'body',
  },
  {
    id: 'scene-5',
    index: 4,
    roman: 'V',
    timeRangeLabel: '01:00 – 01:20',
    title: 'Монголын ирээдүй',
    subtitle: 'Бохирдолтой хотоос цэвэр, ногоон, орчин үеийн Улаанбаатар руу',
    durationSec: 20,
    cameraStart: [-26, 13, 27],
    cameraEnd: [20, 12, 22],
    lookAtStart: [0, 3, 0],
    lookAtEnd: [0, 3, -2],
    narration:
      'Сэргээгдэх цэвэр эрчим хүч, цахилгаан нийтийн тээвэр, ногоон цэцэрлэгт хүрээлэн, орчин үеийн дэд бүтэц болон байгаль орчны хяналтын дэвшилтэт технологи нь Улаанбаатарыг цэлмэг, эрүүл хот болгон хувиргаж чадна.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'Цэвэр эрчим хүч, цахилгаан нийтийн тээвэр ба орчин үеийн дэд бүтэц утааг эрс бууруулна.',
      },
      {
        offsetRatio: 0.5,
        text: 'Ногоон цэцэрлэгт хүрээлэн болон байгаль орчны хяналтын технологи цэвэр ирээдүйг баталгаажуулна.',
      },
    ],
    callouts: [
      { id: 'clean-energy', label: 'Цэвэр эрчим хүч' },
      { id: 'electric-transit', label: 'Цахилгаан нийтийн тээвэр' },
      { id: 'parks', label: 'Ногоон цэцэрлэгт хүрээлэн' },
      { id: 'infra', label: 'Орчин үеийн дэд бүтэц' },
      { id: 'monitoring', label: 'Байгаль орчны хяналтын технологи' },
    ],
    mode: 'solutions',
  },
  {
    id: 'scene-6',
    index: 5,
    roman: 'VI',
    timeRangeLabel: '01:20 – 01:30',
    title: 'ЦЭВЭР АГААР — ЭРҮҮЛ ИРЭЭДҮЙ',
    subtitle: 'Цэлмэг тэнгэр доорх цэвэр Улаанбаатар',
    durationSec: 10,
    cameraStart: [14, 10, 22],
    cameraEnd: [-4, 21, 42],
    lookAtStart: [0, 3.5, 0],
    lookAtEnd: [0, 4, -4],
    narration: 'Цэвэр агаарыг бүтээх нь бидний хамтын үүрэг юм.',
    cues: [
      {
        offsetRatio: 0.0,
        text: 'ЦЭВЭР АГААР — ЭРҮҮЛ ИРЭЭДҮЙ',
      },
      {
        offsetRatio: 0.4,
        text: 'Цэвэр агаарыг бүтээх нь бидний хамтын үүрэг юм.',
      },
    ],
    callouts: [],
    mode: 'city-clean',
  },
];

export const DOCUMENTARY_FILMS: Record<DocumentaryFilmId, DocumentaryFilm> = {
  global: {
    id: 'global',
    label: 'Дэлхийн баримтат кино (120с)',
    mainTopic: 'ДЭЛХИЙН АГААРЫН БОХИРДОЛ — ХҮН ТӨРӨЛХТНИЙ ТУЛГАМДСАН АСУУДАЛ',
    subtitle: 'Нэг дэлхий. Нэг агаар. Нэг ирээдүй.',
    totalDuration: GLOBAL_DOCUMENTARY_SCENES.reduce((sum, s) => sum + s.durationSec, 0),
    scenes: GLOBAL_DOCUMENTARY_SCENES,
  },
  ulaanbaatar: {
    id: 'ulaanbaatar',
    label: 'Улаанбаатар хот (90с)',
    mainTopic: 'АГААРЫН БОХИРДОЛ — МОНГОЛ УЛСЫН УЛААНБААТАР ХОТ',
    subtitle: 'Бидний амьсгалж буй агаар ямар байна вэ?',
    totalDuration: ULAANBAATAR_SCENES.reduce((sum, s) => sum + s.durationSec, 0),
    scenes: ULAANBAATAR_SCENES,
  },
};

export const DOCUMENTARY_SCENES = ULAANBAATAR_SCENES;
export const TOTAL_DOCUMENTARY_DURATION = 90;
