
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ConversionResult {
  text: string;
  sources: GroundingSource[];
  timestamp: string;
}

export enum AppMode {
  CALCULATOR = 'CALCULATOR',
  CONVERTER = 'CONVERTER'
}

export interface HistoryItem {
  id: string;
  type: 'calc' | 'conv' | 'smart';
  query?: string;
  result: string;
  timestamp: Date;
}
