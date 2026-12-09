import React, { useState } from 'react';
import { InteractiveWidgetType, PollutantCard } from '../types/book';

interface InteractiveDiagramsProps {
  type: InteractiveWidgetType;
  pollutants?: PollutantCard[];
}

export const InteractiveDiagrams: React.FC<InteractiveDiagramsProps> = ({ type, pollutants }) => {
  switch (type) {
    case 'atmosphere-dispersion':
      return <AtmosphereDispersionWidget />;
    case 'pollutants-explorer':
      return <PollutantsExplorerWidget pollutants={pollutants || []} />;
    case 'so2-lung-profile':
      return <So2LungProfileWidget />;
    case 'greenhouse-simulator':
      return <GreenhouseSimulatorWidget />;
    case 'ozone-shield-model':
      return <OzoneShieldWidget />;
    case 'mongolia-air-explorer':
      return <MongoliaAirExplorerWidget />;
    case 'global-pollution-chart':
      return <GlobalPollutionChartWidget />;
    default:
      return null;
  }
};

/* ------------------------------------------------------------------ */
/* Chapter I: Atmospheric Dispersion & Inversion Interactive Diagram   */
/* ------------------------------------------------------------------ */
const AtmosphereDispersionWidget: React.FC = () => {
  const [condition, setCondition] = useState<'normal' | 'inversion'>('normal');

  return (
    <div className="my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Интерактив схем 1.1 · Агаар мандлын тархалт ба температурын инверс
          </p>
          <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
            {condition === 'normal'
              ? 'Хэвийн агаарын эргэлт: Бохирдол дээш сарнина'
              : 'Температурын инверс: Утаа хөндийд түгжигдэнэ'}
          </h4>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setCondition('normal')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              condition === 'normal'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Хэвийн нөхцөл
          </button>
          <button
            type="button"
            onClick={() => setCondition('inversion')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              condition === 'inversion'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Температурын инверс
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8">
          <svg
            viewBox="0 0 640 280"
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-[#0A1D37] via-[#13315C] to-[#E0F2FE] dark:to-[#102542]"
            role="img"
            aria-label="Агаар мандлын хэвийн эргэлт ба температурын инверсийн схем"
          >
            {/* Mountains / Valley */}
            <path
              d="M0,245 L95,145 L185,220 L455,220 L545,145 L640,245 L640,280 L0,280 Z"
              fill="#1E293B"
            />
            <path d="M180,220 L460,220 L460,280 L180,280 Z" fill="#0F172A" />

            {/* City / Chimney */}
            <rect x="240" y="198" width="22" height="22" fill="#334155" />
            <rect x="275" y="185" width="16" height="35" fill="#475569" />
            <rect x="315" y="194" width="28" height="26" fill="#334155" />
            <rect x="360" y="176" width="10" height="44" fill="#64748B" />

            {condition === 'normal' ? (
              <>
                <text x="24" y="34" fill="#BAE6FD" fontSize="12" fontWeight="600">
                  Дээд давхарга: Хүйтэн агаар (-15°C)
                </text>
                <text x="24" y="165" fill="#E0F2FE" fontSize="12" fontWeight="600">
                  Гадарга орчим: Дулаан агаар (+2°C)
                </text>
                {/* Rising dispersion arrows */}
                <path
                  d="M365,168 C365,120 340,90 305,52"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                  fill="none"
                />
                <polygon points="305,46 300,58 313,55" fill="#38BDF8" />
                <path
                  d="M283,178 C295,130 330,95 390,55"
                  stroke="#34D399"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                  fill="none"
                />
                <polygon points="395,50 383,53 391,63" fill="#34D399" />
                <ellipse cx="345" cy="95" rx="75" ry="24" fill="#94A3B8" opacity="0.25" />
                <text x="415" y="96" fill="#A7F3D0" fontSize="12" fontWeight="600">
                  Утаа чөлөөтэй сарнина
                </text>
              </>
            ) : (
              <>
                {/* Inversion lid */}
                <rect x="75" y="102" width="490" height="32" rx="4" fill="#F59E0B" opacity="0.28" />
                <line x1="75" y1="102" x2="565" y2="102" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 4" />
                <line x1="75" y1="134" x2="565" y2="134" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 4" />
                <text x="195" y="122" fill="#FEF3C7" fontSize="12" fontWeight="700">
                  Дулаан агаарын таглаа давхарга (Инверс: -8°C)
                </text>
                <text x="24" y="34" fill="#BAE6FD" fontSize="12" fontWeight="600">
                  Дээд давхарга: Хүйтэн агаар (-18°C)
                </text>
                {/* Trapped smog */}
                <ellipse cx="320" cy="182" rx="135" ry="30" fill="#94A3B8" opacity="0.62" />
                <ellipse cx="320" cy="192" rx="115" ry="20" fill="#CBD5E1" opacity="0.45" />
                <path d="M365,172 C365,148 330,145 270,154" stroke="#F87171" strokeWidth="2.5" fill="none" />
                <polygon points="262,155 274,159 272,147" fill="#F87171" />
                <text x="208" y="210" fill="#0F172A" fontSize="12" fontWeight="700">
                  Гадарга дээр хүйтэн агаар ба утаа түгжигдэнэ (-28°C)
                </text>
              </>
            )}
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
              Анхдагч → Хоёрдогч урвал
            </p>
            <p className="text-xs leading-relaxed">
              Шууд ялгарсан <span className="font-mono-data font-semibold">SO₂, NO, CO</span> нь нарны хэт ягаан туяа (hν) ба усны ууртай урвалд орж <span className="font-mono-data font-semibold">O₃, H₂SO₄</span> зэрэг хоёрдогч хортой нэгдэл үүсгэнэ.
            </p>
          </div>
          <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
              Инверсийн нөлөө
            </p>
            <p className="text-xs leading-relaxed">
              {condition === 'normal'
                ? 'Өдрийн нар гадаргыг халааснаар агаар босоо чиглэлд эргэлдэж, хотын утааг дээш сарниулна.'
                : 'Уулын хөндийд өвлийн шөнө хүйтэн агаар доор тунаж, дээр нь дулаан давхарга хаалт хийснээр PM2.5 хэд дахин өсдөг.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter II: Pollutants Interactive Cards & WHO Guideline Table       */
/* ------------------------------------------------------------------ */
const PollutantsExplorerWidget: React.FC<{ pollutants: PollutantCard[] }> = ({ pollutants }) => {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedId, setSelectedId] = useState<string>(pollutants[0]?.id || 'so2');

  const activePollutant = pollutants.find((p) => p.id === selectedId) || pollutants[0];

  return (
    <div className="my-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Интерактив гарын авлага 2.1 · 7 үндсэн бохирдуулагч
          </p>
          <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white">
            Бохирдуулагч бодис бүрийн нарийвчилсан карт ба хүснэгт
          </h4>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Картаар үзэх
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Харьцуулах хүснэгт
          </button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        <div className="space-y-5">
          {/* Selector buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {pollutants.map((item) => {
              const active = item.id === activePollutant?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-50/70 dark:border-sky-400 dark:bg-sky-950/50'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="font-mono-data text-sm font-bold text-[#0A1D37] dark:text-sky-300 truncate">
                    {item.formula}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {item.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Card Detail */}
          {activePollutant && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-mono-data text-2xl font-bold text-[#0A1D37] dark:text-sky-300">
                    {activePollutant.formula}
                  </span>
                  <span className="mx-2.5 text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-editorial text-xl font-semibold text-slate-900 dark:text-white">
                    {activePollutant.name}
                  </span>
                </div>
                <div className="text-xs font-mono-data text-emerald-700 dark:text-emerald-400">
                  ДЭМБ хязгаар: {activePollutant.whoLimit}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Шинж чанар
                  </h5>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePollutant.properties}
                  </p>
                </div>
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Үүсэх эх үүсвэр
                  </h5>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePollutant.sources}
                  </p>
                </div>
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Байгаль орчинд үзүүлэх нөлөө
                  </h5>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePollutant.envImpact}
                  </p>
                </div>
                <div className="space-y-1">
                  <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Хүний эрүүл мэндэд үзүүлэх нөлөө
                  </h5>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePollutant.healthImpact}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h5 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Бууруулах арга зам
                </h5>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activePollutant.mitigation}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4 font-semibold">Томьёо</th>
                <th className="py-3 px-4 font-semibold">Бодисын нэр</th>
                <th className="py-3 px-4 font-semibold">Гол эх үүсвэр</th>
                <th className="py-3 px-4 font-semibold">Эрүүл мэндийн гол нөлөө</th>
                <th className="py-3 px-4 font-semibold">ДЭМБ зөвлөмж хязгаар</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {pollutants.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono-data font-semibold text-[#0A1D37] dark:text-sky-300 whitespace-nowrap">
                    {p.formula}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{p.name}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    {p.sources}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    {p.healthImpact}
                  </td>
                  <td className="py-3 px-4 font-mono-data text-xs text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    {p.whoLimit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter IV: SO2 Exposure & Bronchial Response Simulator            */
/* ------------------------------------------------------------------ */
const So2LungProfileWidget: React.FC = () => {
  const [concentration, setConcentration] = useState(40);

  const getStatus = (val: number) => {
    if (val <= 40) {
      return {
        label: 'Хэвийн (ДЭМБ-ын 24 цагийн хязгаар дотор)',
        effect: 'Амьсгалын замд мэдэгдэхүйц цочроол илрэхгүй. Уушгины цэвэрлэх үйл ажиллагаа хэвийн.',
        tone: 'text-emerald-700 dark:text-emerald-400',
        barColor: 'bg-emerald-500',
      };
    }
    if (val <= 125) {
      return {
        label: 'Анхаарах түвшин (Хөнгөн цочроол)',
        effect: 'Хамар, залгиурын салст бүрхэвч загатнах, хуурай ханиалгах. Астматай хүмүүст амьсгал давчдаж эхэлнэ.',
        tone: 'text-amber-700 dark:text-amber-400',
        barColor: 'bg-amber-500',
      };
    }
    return {
      label: 'Аюултай түвшин (Цочмог бронхоспазм)',
      effect: 'Гуурсан хоолойн булчин огцом агшиж амьсгалын зам нарийсна. Нүд хорсох, цээж бачуурах шинж илэрнэ.',
      tone: 'text-rose-700 dark:text-rose-400',
      barColor: 'bg-rose-500',
    };
  };

  const status = getStatus(concentration);
  const airwayScale = Math.max(42, 100 - Math.round((concentration / 500) * 55));

  return (
    <div className="my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 md:p-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Интерактив загвар 4.1 · SO₂ агууламж ба гуурсан хоолойн хариу урвал
        </p>
        <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
          Агаар дахь SO₂-ийн концентрацийг тохируулж уушгинд үзүүлэх нөлөөг шалгах
        </h4>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-7 space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="so2-slider" className="font-medium text-slate-700 dark:text-slate-200">
                SO₂ концентрац (µg/m³)
              </label>
              <span className="font-mono-data text-base font-bold text-[#0A1D37] dark:text-sky-300">
                {concentration} µg/m³
              </span>
            </div>
            <input
              id="so2-slider"
              type="range"
              min={10}
              max={500}
              step={10}
              value={concentration}
              onChange={(e) => setConcentration(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-data text-slate-500 mt-1">
              <span>10 µg/m³</span>
              <span>40 µg/m³ (ДЭМБ)</span>
              <span>250 µg/m³</span>
              <span>500 µg/m³</span>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1.5">
            <p className={`text-xs font-bold ${status.tone}`}>{status.label}</p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {status.effect}
            </p>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#0A1D37] text-white">
          <p className="text-xs text-sky-200 mb-3">Гуурсан хоолойн хөндлөн огтлол</p>
          <svg viewBox="0 0 140 140" className="w-32 h-32" role="img" aria-label="Гуурсан хоолойн нарийсал">
            <circle cx="70" cy="70" r="56" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="2" />
            <circle
              cx="70"
              cy="70"
              r={Math.round((airwayScale / 100) * 44)}
              fill="#071121"
              stroke={concentration > 125 ? '#F43F5E' : concentration > 40 ? '#F59E0B' : '#10B981'}
              strokeWidth="4"
            />
            <text x="70" y="74" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
              {airwayScale}%
            </text>
          </svg>
          <p className="text-xs text-slate-300 mt-2 font-mono-data">
            Агаарын урсгалын нэвтрүүлэлт: {airwayScale}%
          </p>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter VI: Interactive Greenhouse Radiation Simulator & Temp Chart */
/* ------------------------------------------------------------------ */
const TEMP_HISTORY = [
  { year: '1880', delta: -0.16 },
  { year: '1920', delta: -0.25 },
  { year: '1950', delta: -0.17 },
  { year: '1980', delta: 0.26 },
  { year: '2000', delta: 0.39 },
  { year: '2015', delta: 0.9 },
  { year: '2023', delta: 1.45 },
];

const GreenhouseSimulatorWidget: React.FC = () => {
  const [co2Ppm, setCo2Ppm] = useState(422);

  // Calibrated educational relationship from 280 ppm baseline (0.0 C) to 560 ppm (+2.8 C)
  const tempDelta = Number((((co2Ppm - 280) / (560 - 280)) * 2.8).toFixed(2));
  const trappedPercent = Math.min(92, Math.round(45 + ((co2Ppm - 280) / 280) * 42));

  const getScenarioLabel = (ppm: number) => {
    if (ppm <= 300) return 'Аж үйлдвэрийн хувьсгалын өмнөх үе (1750 он)';
    if (ppm <= 430) return 'Өнөөгийн түвшин (2024 он: ~422 ppm)';
    return 'Өндөр ялгарлын хувилбар (2100 он)';
  };

  return (
    <div className="my-8 space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 md:p-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Интерактив схем 6.1 · Нарны цацраг, дэлхийн гадарга ба хүлэмжийн хийн дулаан ойлголт
        </p>
        <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
          CO₂-ийн агууламж ба дэлхийн дулаарлын интерактив загвар
        </h4>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive SVG diagram */}
        <div className="lg:col-span-7">
          <svg
            viewBox="0 0 600 310"
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-[#040D1A] via-[#0A1D37] to-[#13315C]"
            role="img"
            aria-label="Нарны цацраг ба хүлэмжийн хийн дулаан буцаан ойлгох схем"
          >
            {/* Sun */}
            <circle cx="70" cy="56" r="34" fill="#FBBF24" />
            <circle cx="70" cy="56" r="44" fill="#FBBF24" opacity="0.2" />
            <text x="70" y="112" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="600">
              Нарны цацраг
            </text>

            {/* Greenhouse gas layer */}
            <path
              d="M0,155 Q300,122 600,155 L600,188 Q300,155 0,188 Z"
              fill="#38BDF8"
              opacity={0.14 + ((co2Ppm - 280) / 280) * 0.35}
            />
            <text x="300" y="152" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="600">
              Хүлэмжийн хийн давхарга ({co2Ppm} ppm)
            </text>

            {/* Earth Surface */}
            <path d="M0,255 Q300,225 600,255 L600,310 L0,310 Z" fill="#065F46" />
            <text x="300" y="286" textAnchor="middle" fill="#D1FAE5" fontSize="12" fontWeight="600">
              Дэлхийн гадарга (ΔT: +{tempDelta}°C)
            </text>

            {/* Incoming Solar Shortwave */}
            <line x1="108" y1="75" x2="225" y2="242" stroke="#FDE047" strokeWidth="3" />
            <polygon points="229,248 228,235 217,242" fill="#FDE047" />
            <text x="128" y="198" fill="#FEF08A" fontSize="11">
              Богино долгион
            </text>

            {/* Outgoing IR escaping */}
            <line x1="275" y1="238" x2="330" y2="48" stroke="#F97316" strokeWidth="2.5" strokeDasharray="5 4" />
            <polygon points="332,40 323,51 335,54" fill="#F97316" />
            <text x="342" y="72" fill="#FDBA74" fontSize="11">
              Сансар луу гарах дулаан ({100 - trappedPercent}%)
            </text>

            {/* Trapped / Reflected IR */}
            <line x1="390" y1="236" x2="430" y2="162" stroke="#EF4444" strokeWidth="3" />
            <line x1="430" y1="162" x2="485" y2="240" stroke="#EF4444" strokeWidth={2 + ((co2Ppm - 280) / 280) * 3} />
            <polygon points="489,246 488,233 477,240" fill="#EF4444" />
            <text x="455" y="205" fill="#FCA5A5" fontSize="11" fontWeight="600">
              Буцаж ойх дулаан ({trappedPercent}%)
            </text>
          </svg>
        </div>

        {/* Controls + KPI */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="co2-slider" className="font-medium text-slate-700 dark:text-slate-200">
                CO₂ агууламж (ppm)
              </label>
              <span className="font-mono-data text-base font-bold text-[#0A1D37] dark:text-sky-300">
                {co2Ppm} ppm
              </span>
            </div>
            <input
              id="co2-slider"
              type="range"
              min={280}
              max={560}
              step={4}
              value={co2Ppm}
              onChange={(e) => setCo2Ppm(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
              {getScenarioLabel(co2Ppm)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">Температурын өсөлт</p>
              <p className="font-mono-data text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                +{tempDelta}°C
              </p>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">Саатах дулааны хувь</p>
              <p className="font-mono-data text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {trappedPercent}%
              </p>
            </div>
          </div>

          {/* Mini Temperature Anomaly Chart */}
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Дэлхийн дундаж температурын хазайлт (°C)
              </span>
              <span className="text-slate-500 dark:text-slate-400">NASA GISS · 1880–2023</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
              {TEMP_HISTORY.map((pt) => {
                const heightPx = Math.max(10, Math.round(((pt.delta + 0.35) / 1.85) * 68));
                const isWarm = pt.delta > 0;
                return (
                  <div key={pt.year} className="flex flex-col items-center justify-end h-full">
                    <span className="font-mono-data text-[10px] text-slate-600 dark:text-slate-300 mb-1">
                      {pt.delta > 0 ? `+${pt.delta}` : pt.delta}
                    </span>
                    <div
                      className={`w-full rounded-t ${
                        pt.delta >= 0.9
                          ? 'bg-rose-500'
                          : isWarm
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                      }`}
                      style={{ height: `${heightPx}px` }}
                    />
                    <span className="font-mono-data text-[10px] text-slate-500 mt-1">{pt.year}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter VII: Ozone Layer & Montreal Protocol Timeline              */
/* ------------------------------------------------------------------ */
const OZONE_EPOCHS = [
  {
    year: '1970',
    label: '1970 · Хэвийн төлөв',
    du: 305,
    uvBlocked: 96,
    note: 'CFC үйлдвэрлэл дөнгөж өсөж байсан бөгөөд Антарктидын озоны давхарга хэвийн зузаантай (305 DU) байв.',
  },
  {
    year: '1987',
    label: '1987 · Монреалийн протокол',
    du: 215,
    uvBlocked: 84,
    note: 'Озоны цоорхой илэрч, дэлхийн улс орнууд CFC-ийг хориглох Монреалийн протоколд гарын үсэг зурлаа.',
  },
  {
    year: '2000',
    label: '2000 · Цоорхойн оргил үе',
    du: 135,
    uvBlocked: 68,
    note: 'Өмнө нь цацагдсан CFC стратосферт хүрснээр Антарктидын озоны цоорхой 29.9 сая км² буюу дээд хэмжээндээ хүрэв.',
  },
  {
    year: '2024',
    label: '2024 · Сэргэлтийн үе',
    du: 235,
    uvBlocked: 89,
    note: 'CFC бүрэн зогсож, HCFC буурснаар озоны давхарга арван жил тутамд 1–3%-аар тогтвортой сэргэж байна.',
  },
  {
    year: '2060',
    label: '2060 · Бүрэн сэргэлт (Таамаг)',
    du: 300,
    uvBlocked: 95,
    note: 'UNEP/WMO-ийн тооцооллоор озоны давхарга 1980 оны өмнөх хэвийн түвшиндээ бүрэн эргэн орно.',
  },
];

const OzoneShieldWidget: React.FC = () => {
  const [epochIdx, setEpochIdx] = useState(3);
  const current = OZONE_EPOCHS[epochIdx];

  return (
    <div className="my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 md:p-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Интерактив цагийн хэлхээс 7.1 · Озоны давхаргын зузаан (Добсоны нэгж, DU) ба UV хамгаалалт
        </p>
        <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
          Озоны цоорхой ба Монреалийн протоколын сэргэлт (1970–2060)
        </h4>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {OZONE_EPOCHS.map((ep, idx) => (
          <button
            key={ep.year}
            type="button"
            onClick={() => setEpochIdx(idx)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              idx === epochIdx
                ? 'bg-[#0A1D37] text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {ep.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 grid grid-cols-2 gap-3">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs text-slate-500 dark:text-slate-400">Озоны зузаан</p>
            <p className="font-mono-data text-2xl font-bold text-[#0A1D37] dark:text-sky-300 mt-1">
              {current.du} DU
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
            <p className="text-xs text-slate-500 dark:text-slate-400">UV-B шүүлт</p>
            <p className="font-mono-data text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {current.uvBlocked}%
            </p>
          </div>
        </div>

        <div className="md:col-span-7 space-y-2">
          <div className="w-full h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round((current.du / 320) * 100)}%` }}
            />
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
            {current.note}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Эх сурвалж: UNEP & WMO Scientific Assessment of Ozone Depletion (2022) · Хэвийн босго: 220 DU-ээс дээш
          </p>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter VIII: Mongolia & Ulaanbaatar Air Quality Explorer          */
/* ------------------------------------------------------------------ */
const UB_STATIONS = [
  {
    id: 'bayankhoshuu',
    name: 'Баянхошуу (СХД)',
    x: 135,
    y: 88,
    winterPm25: 198,
    summerPm25: 14,
    aqiWinter: 'Маш их бохирдолтой',
    note: 'Гэр хорооллын нягтрал хамгийн өндөр бүс тул өвлийн шөнө PM2.5 оргилдоо хүрдэг.',
  },
  {
    id: 'tolgoit',
    name: 'Толгойт (СХД)',
    x: 92,
    y: 135,
    winterPm25: 162,
    summerPm25: 13,
    aqiWinter: 'Их бохирдолтой',
    note: 'Баруун захын хөндийн салхины урсгал болон гэр хорооллын түлшний нөлөө өндөр.',
  },
  {
    id: '100ail',
    name: '100 айл (СБД)',
    x: 280,
    y: 108,
    winterPm25: 145,
    summerPm25: 16,
    aqiWinter: 'Бохирдолтой',
    note: 'Хойд гэр хорооллын утаа ба хотын төвийн авто замын NO₂ давхарддаг цэг.',
  },
  {
    id: 'misheel',
    name: 'Мишээл экспо (ХУД)',
    x: 215,
    y: 185,
    winterPm25: 94,
    summerPm25: 12,
    aqiWinter: 'Бага бохирдолтой',
    note: 'Туул голын хөндий ба ДЦС-3, авто замын огтлолцлын агаарыг хянана.',
  },
  {
    id: 'amgalan',
    name: 'Амгалан (БЗД)',
    x: 415,
    y: 142,
    winterPm25: 132,
    summerPm25: 14,
    aqiWinter: 'Бохирдолтой',
    note: 'Зүүн бүсийн гэр хороолол болон дулааны станцын орчны бохирдлыг хэмжинэ.',
  },
  {
    id: 'zaisan',
    name: 'Зайсан (ХУД)',
    x: 275,
    y: 222,
    winterPm25: 58,
    summerPm25: 9,
    aqiWinter: 'Дунд зэрэг',
    note: 'Богдхан уулын бэлд өндөрлөгт оршдог тул инверсийн давхаргаас харьцангуй дээр байна.',
  },
];

const UB_MONTHLY_PM25 = [
  { month: '1-р', val: 165 },
  { month: '2-р', val: 128 },
  { month: '3-р', val: 72 },
  { month: '4-р', val: 38 },
  { month: '5-р', val: 21 },
  { month: '6-р', val: 13 },
  { month: '7-р', val: 11 },
  { month: '8-р', val: 12 },
  { month: '9-р', val: 24 },
  { month: '10-р', val: 68 },
  { month: '11-р', val: 134 },
  { month: '12-р', val: 178 },
];

const MongoliaAirExplorerWidget: React.FC = () => {
  const [selectedStationId, setSelectedStationId] = useState(UB_STATIONS[0].id);
  const station = UB_STATIONS.find((s) => s.id === selectedStationId) || UB_STATIONS[0];

  return (
    <div className="my-8 space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 md:p-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Интерактив хяналт 8.1 · Улаанбаатарын харуулууд ба улирлын PM2.5 (µg/m³)
        </p>
        <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
          Улаанбаатар хотын агаарын чанарын харуул ба сарын хэлбэлзэл
        </h4>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Station Map of UB Valley */}
        <div className="lg:col-span-7 space-y-3">
          <svg
            viewBox="0 0 520 265"
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-[#0A1D37]"
            role="img"
            aria-label="Улаанбаатар хотын агаарын чанарын хяналтын харуулуудын байршил"
          >
            {/* Surrounding Mountain Ridges */}
            <path d="M10,55 Q150,20 260,38 Q390,15 510,55" stroke="#334155" strokeWidth="2" fill="none" />
            <text x="260" y="28" textAnchor="middle" fill="#94A3B8" fontSize="10">
              Чингэлтэй · Сонгинохайрхан уулын хөндий
            </text>

            {/* Tuul River */}
            <path d="M10,202 Q160,185 270,198 Q400,210 510,178" stroke="#38BDF8" strokeWidth="4" opacity="0.45" fill="none" />
            <text x="455" y="198" fill="#7DD3FC" fontSize="10">
              Туул гол
            </text>

            {/* Bogdkhan Mountain */}
            <path d="M40,252 Q260,235 490,252" stroke="#10B981" strokeWidth="2" opacity="0.6" fill="none" />
            <text x="260" y="256" textAnchor="middle" fill="#6EE7B7" fontSize="10">
              Богдхан уул
            </text>

            {/* Monitoring Stations */}
            {UB_STATIONS.map((st) => {
              const isSelected = st.id === station.id;
              const radius = isSelected ? 11 : 8;
              const fill =
                st.winterPm25 >= 150 ? '#EF4444' : st.winterPm25 >= 100 ? '#F59E0B' : '#10B981';

              return (
                <g
                  key={st.id}
                  onClick={() => setSelectedStationId(st.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${st.name} харуул`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedStationId(st.id);
                  }}
                >
                  {isSelected && (
                    <circle cx={st.x} cy={st.y} r="17" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                  )}
                  <circle cx={st.x} cy={st.y} r={radius} fill={fill} stroke="#FFFFFF" strokeWidth="1.5" />
                  <text
                    x={st.x}
                    y={st.y - 14}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {st.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Харуул дээр дарж өвлийн ба зуны PM2.5 дундаж хэмжилтийг харна уу.
          </p>
        </div>

        {/* Selected Station Telemetry Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-4">
          <div>
            <p className="text-xs text-sky-700 dark:text-sky-400 font-semibold">Сонгосон харуул</p>
            <h5 className="font-editorial text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {station.name}
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {station.note}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Өвлийн дундаж PM2.5</p>
              <p className="font-mono-data text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                {station.winterPm25} µg/m³
              </p>
            </div>
            <div className="p-3 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Зуны дундаж PM2.5</p>
              <p className="font-mono-data text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {station.summerPm25} µg/m³
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Өвлийн үнэлгээ:</span>
            <span className="font-semibold text-slate-900 dark:text-white">{station.aqiWinter}</span>
          </div>
        </div>
      </div>

      {/* Monthly Seasonality Bar Chart */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Улаанбаатар хотын сарын дундаж PM2.5 агууламж (µg/m³)
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Эх сурвалж: ЦУОШГ / Agaar.mn · 2023–2024 оны сарын дундаж
          </span>
        </div>
        <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-end h-36 pt-4">
          {UB_MONTHLY_PM25.map((m) => {
            const h = Math.max(8, Math.round((m.val / 185) * 105));
            const color =
              m.val >= 100
                ? 'bg-rose-500'
                : m.val >= 35
                ? 'bg-amber-500'
                : 'bg-emerald-500';
            return (
              <div key={m.month} className="flex flex-col items-center justify-end h-full">
                <span className="font-mono-data text-[10px] text-slate-600 dark:text-slate-300 mb-1">
                  {m.val}
                </span>
                <div className={`w-full rounded-t ${color}`} style={{ height: `${h}px` }} />
                <span className="font-mono-data text-[10px] text-slate-500 mt-1.5">{m.month}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter X: Global Air Pollution Comparison Chart                   */
/* ------------------------------------------------------------------ */
interface CountryMetric {
  country: string;
  region: 'asia' | 'europe_na' | 'mongolia_ca';
  pm25: number;
  note: string;
}

const GLOBAL_COUNTRY_DATA: CountryMetric[] = [
  { country: 'Бангладеш', region: 'asia', pm25: 79.9, note: 'Өмнөд Азийн хамгийн өндөр үзүүлэлт' },
  { country: 'Энэтхэг', region: 'asia', pm25: 54.4, note: 'Үйлдвэр, тээвэр ба хөдөө аж ахуйн шатаалт' },
  { country: 'БНХАУ', region: 'asia', pm25: 32.5, note: '2013 оноос хойш 50%+ буурсан' },
  { country: 'Монгол Улс', region: 'mongolia_ca', pm25: 22.8, note: 'Өвлийн саруудад УБ-т 100+ µg/m³ хүрдэг' },
  { country: 'Казахстан', region: 'mongolia_ca', pm25: 22.2, note: 'Нүүрсний ДЦС ба өвлийн халаалт' },
  { country: 'Япон', region: 'asia', pm25: 9.6, note: 'Тээврийн хатуу стандарттай' },
  { country: 'АНУ', region: 'europe_na', pm25: 9.1, note: 'Clean Air Act бодлогын үр дүн' },
  { country: 'Швед', region: 'europe_na', pm25: 5.1, note: 'Сэргээгдэх эрчим хүч давамгай' },
  { country: 'Финланд', region: 'europe_na', pm25: 4.9, note: 'ДЭМБ-ын 5 µg/m³ хязгаарыг хангасан' },
];

const GlobalPollutionChartWidget: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<'all' | 'asia' | 'mongolia_ca' | 'europe_na'>('all');

  const filtered =
    regionFilter === 'all'
      ? GLOBAL_COUNTRY_DATA
      : GLOBAL_COUNTRY_DATA.filter((d) => d.region === regionFilter);

  return (
    <div className="my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 md:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Интерактив график 10.1 · Хүн амд жинлэсэн жилийн дундаж PM2.5 (µg/m³)
          </p>
          <h4 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
            Улс орнуудын агаарын бохирдлын харьцуулалт (2023 он)
          </h4>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {[
            { id: 'all', label: 'Бүгд' },
            { id: 'asia', label: 'Ази' },
            { id: 'mongolia_ca', label: 'Монгол ба Төв Ази' },
            { id: 'europe_na', label: 'Европ ба Хойд Америк' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegionFilter(tab.id as typeof regionFilter)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                regionFilter === tab.id
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const widthPct = Math.min(100, Math.round((item.pm25 / 82) * 100));
          const barColor =
            item.pm25 > 35
              ? 'bg-rose-500'
              : item.pm25 > 15
              ? 'bg-amber-500'
              : item.pm25 > 5
              ? 'bg-sky-500'
              : 'bg-emerald-500';
          return (
            <div key={item.country} className="space-y-1">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">{item.country}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                    · {item.note}
                  </span>
                </div>
                <span className="font-mono-data text-xs font-bold text-slate-900 dark:text-sky-300 whitespace-nowrap">
                  {item.pm25.toFixed(1)} µg/m³
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${widthPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>ДЭМБ-ын жилийн зөвлөмж босго: 5.0 µg/m³ · Хэмжих нэгж: µg/m³ · Он: 2023</span>
        <span>Эх сурвалж: IQAir World Air Quality Report & WHO (2023)</span>
      </div>
    </div>
  );
};
