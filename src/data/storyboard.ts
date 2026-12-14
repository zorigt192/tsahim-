export interface StoryboardCue {
  offsetRatio: number; // 0.0 to 1.0 within scene
  text: string;
}

export interface SceneCallout {
  id: string;
  label: string;
  sublabel?: string;
}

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
}

export const DOCUMENTARY_SCENES: DocumentaryScene[] = [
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
      { id: 'pm10', label: 'PM10 (10 мкм хүртэлх)', sublabel: 'Том ширхэгтэй тоосонцор · Диаметр 4 дахин том' },
      { id: 'pm25', label: 'PM2.5 (2.5 мкм хүртэлх)', sublabel: 'Нарийн тоосонцор · Уушгины гүнд нэвтрэх чадвартай' },
    ],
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
    callouts: [
      { id: 'final-msg', label: 'ЦЭВЭР АГААР — ЭРҮҮЛ ИРЭЭДҮЙ', sublabel: 'Монгол Улсын тогтвортой ирээдүй' },
    ],
  },
];

export const TOTAL_DOCUMENTARY_DURATION = DOCUMENTARY_SCENES.reduce(
  (sum, s) => sum + s.durationSec,
  0
);
