
export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DetectedObject {
  name: string;
  confidence: number;
  description: string;
  boundingBox?: BoundingBox;
  type: 'object' | 'face' | 'text';
}

export interface VisionAnalysis {
  timestamp: number;
  summary: string;
  objects: DetectedObject[];
  textExtracted?: string;
  colors?: string[];
  suggestedActions?: string[];
}

export interface HistoryItem {
  id: string;
  image: string;
  analysis: VisionAnalysis;
}

export type VisionMode = 'general' | 'face_detect' | 'ocr_pro';
