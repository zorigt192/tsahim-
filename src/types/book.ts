export type AppSection = 'animation' | 'home' | 'chapters' | 'glossary' | 'sources';

export interface PollutantCard {
  id: string;
  name: string;
  formula: string;
  properties: string;
  sources: string;
  envImpact: string;
  healthImpact: string;
  mitigation: string;
  whoLimit: string;
}

export interface HealthSystemItem {
  id: string;
  title: string;
  mechanism: string;
  symptoms: string;
  pollutants: string;
}

export interface VulnerableGroup {
  group: string;
  reason: string;
  risks: string;
  protection: string;
}

export interface SolutionItem {
  id: string;
  title: string;
  category: string;
  description: string;
  impact: string;
}

export interface ChapterSubSection {
  id: string;
  title: string;
  paragraphs: string[];
  bulletPoints?: string[];
  calloutTitle?: string;
  calloutText?: string;
}

export interface ChapterFigure {
  src: string;
  alt: string;
  caption: string;
  figureNumber: string;
}

export type InteractiveWidgetType =
  | 'atmosphere-dispersion'
  | 'pollutants-explorer'
  | 'so2-lung-profile'
  | 'greenhouse-simulator'
  | 'ozone-shield-model'
  | 'mongolia-air-explorer'
  | 'global-pollution-chart';

export interface BookChapter {
  id: string;
  roman: string;
  number: number;
  title: string;
  subtitle: string;
  readingTime: string;
  leadParagraph: string;
  pullQuote?: {
    text: string;
    attribution: string;
  };
  figure?: ChapterFigure;
  secondaryFigure?: ChapterFigure;
  sections: ChapterSubSection[];
  interactiveWidget?: InteractiveWidgetType;
  pollutants?: PollutantCard[];
  healthSystems?: HealthSystemItem[];
  vulnerableGroups?: VulnerableGroup[];
  solutions?: SolutionItem[];
  keyTakeaways: string[];
}

export interface QuizQuestion {
  id: number;
  chapterRef: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GlossaryTerm {
  term: string;
  symbol?: string;
  category: 'Бохирдуулагч' | 'Уур амьсгал' | 'Эрүүл мэнд ба хэмжилт' | 'Озоны давхарга';
  shortDefinition: string;
  detail: string;
}

export interface SourceReference {
  id: string;
  organization: string;
  shortName: string;
  scope: string;
  description: string;
  url: string;
  dataUsed: string;
}

export interface LightboxImage {
  src: string;
  alt: string;
  caption: string;
  figureNumber?: string;
}
