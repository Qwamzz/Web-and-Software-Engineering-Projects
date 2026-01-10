export enum ToolType {
  PEN = 'PEN',
  ERASER = 'ERASER'
}

export interface DrawPoint {
  x: number;
  y: number;
}

export interface AIResponse {
  text?: string;
  imageUrl?: string;
}

export enum AISode {
  DESCRIBE = 'DESCRIBE',
  REIMAGINE = 'REIMAGINE'
}