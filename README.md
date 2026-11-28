# Web and Software Engineering Projects

Single-page web apps built with React, TypeScript and Vite. Most of them use the
Google Gemini API for vision, search and reasoning, and they all share one
modern, responsive interface style built with Tailwind CSS.

| Project | What it does | Highlights |
|---|---|---|
| [Elite Classic Chess](Chess%20Game) | Local two-player chess in the browser | Full move validation, check and checkmate with `chess.js`, game reset, minimalist board |
| [VisionQuest](Computer%20Vision%20Project) | Real-time computer vision from your camera | Captures frames from the webcam, then detects objects, reads text and draws an overlay of what it found |
| [Drawing App](Drawing%20App) | A sketching canvas with an assistant | Freehand drawing with undo and download, plus sketch descriptions, reimagined versions and colour palettes from Gemini |
| [SmartNexus Calc](SmartNexus%20Calculator%20and%20Currency%20Converter) | Scientific calculator and live currency converter | Plain-language queries answered with Gemini search grounding, and a history of past calculations |
| [SkyCast](Weather%20Forcasting%20App) | Weather forecast dashboard | Search by city or use your location, 7-day forecast charts with Recharts, and lifestyle advice based on the conditions |

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, lucide-react icons
- **APIs:** Google Gemini API (`@google/genai`), the browser camera and geolocation APIs
- **Libraries:** `chess.js` for chess rules, Recharts for the weather charts

## Running an app

You need [Node.js](https://nodejs.org/) and, for the apps that use Gemini, a
free API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/Qwamzz/Web-and-Software-Engineering-Projects.git
cd "Web-and-Software-Engineering-Projects/Weather Forcasting App"
npm install
# put your key in .env.local:  GEMINI_API_KEY=your-key
npm run dev
```

Then open the local address Vite prints, usually `http://localhost:5173`.
Never commit a real API key. Keep `.env.local` to placeholders in the
repository.
