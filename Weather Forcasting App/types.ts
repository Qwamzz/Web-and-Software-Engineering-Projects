
export interface WeatherData {
  city: string;
  country: string;
  current: {
    temp: number;
    condition: string;
    description: string;
    high: number;
    low: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    uvIndex: number;
    visibility: number;
    pressure: number;
  };
  forecast: DailyForecast[];
  aiAnalysis: string;
  sources: { title: string; uri: string }[];
}

export interface DailyForecast {
  day: string;
  temp: number;
  low: number;
  condition: string;
}

export interface AppState {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
}
