# InterviewIQ – AI Interview Behavior Analyzer

InterviewIQ is an AI-powered interview simulation platform designed to help candidates improve their interview performance through real-time behavioral analysis and personalized feedback.

The platform analyzes multiple interview parameters including **facial expressions, eye contact, speech confidence, communication clarity, and response quality** to provide actionable insights. It also provides analytics dashboards to track performance and identify improvement areas.

---

# Features

## AI Mock Interview Simulation
- Simulates real-world interview scenarios.
- Provides an interactive interview environment.
- Records candidate responses through camera and microphone.

## Facial & Behavior Analysis
- Real-time facial emotion detection.
- Eye-contact tracking.
- Analyzes confidence and engagement level.
- Evaluates body language patterns.

## Speech Analysis
- Evaluates voice confidence and clarity.
- Analyzes speaking pace and pauses.
- Provides communication improvement suggestions.

## AI Response Evaluation
- Uses NLP techniques to analyze interview answers.
- Evaluates answer relevance and quality.
- Generates personalized feedback.

## Performance Analytics Dashboard
- Displays interview performance scores.
- Provides visual insights using charts.
- Tracks:
  - Confidence Score
  - Communication Score
  - Eye Contact Percentage
  - Overall Interview Rating

---

# Tech Stack

## Frontend

- **React 18** – UI development
- **TypeScript** – Type-safe development
- **Vite** – Fast build and development environment
- **Tailwind CSS** – Responsive styling
- **shadcn/ui** – Reusable UI components
- **Framer Motion** – Animations and transitions
- **Recharts** – Data visualization
- **Lucide React** – Icon library

---

## Backend

- **FastAPI** – REST API development
- **Python** – Backend programming
- **MongoDB** – Database management
- **REST APIs** – Client-server communication

---

## AI & ML Technologies

- **OpenCV** – Facial and eye movement analysis
- **NLP Models** – Interview response evaluation
- **Speech Processing** – Voice analysis
- **Machine Learning Models** – Behavior scoring

---

# System Architecture

```
                    Candidate
                        |
                        |
              Interview Interface
                        |
        --------------------------------
        |              |               |
        ▼              ▼               ▼
 Facial Analysis   Speech AI       NLP Analysis
   (OpenCV)       (Voice Data)    (Responses)
        |              |               |
        --------------------------------
                        |
                        ▼
              AI Evaluation Engine
                        |
                        ▼
             Performance Dashboard
```

---

# Project Structure

```
InterviewIQ/
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── CameraFeed.tsx
│   │   │   ├── VoiceRecorder.tsx
│   │   │   ├── ScoreCard.tsx
│   │   │   └── DashboardCard.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Interview.tsx
│   │   │   ├── Result.tsx
│   │   │   └── Dashboard.tsx
│   │   │
│   │   ├── features/
│   │   │   ├── emotion-analysis/
│   │   │   ├── eye-tracking/
│   │   │   ├── speech-analysis/
│   │   │   └── response-analysis/
│   │   │
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   └── package.json
│
├── backend/
│   │
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   │   ├── emotion_detection.py
│   │   │   ├── speech_analysis.py
│   │   │   └── nlp_analysis.py
│   │   ├── database/
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── ml-models/
├── docs/
├── README.md
└── .gitignore
```

---

# Installation & Setup

## Prerequisites

Install:

- Node.js (v18+)
- npm
- Python 3.10+
- Git

---

# Frontend Setup

Clone repository:

```bash
git clone https://github.com/muskanyadav1234/InterviewIQ.git
```

Navigate to frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Frontend will run on:

```
http://localhost:5173
```

---

# Backend Setup

Navigate to backend:

```bash
cd backend
```

Create virtual environment:

```bash
python -m venv venv
```

Activate environment:

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run backend:

```bash
uvicorn app.main:app --reload
```

Backend will run on:

```
http://localhost:8000
```

---

# Environment Variables

Create `.env` file:

```env
DATABASE_URL=your_database_url
API_KEY=your_ai_api_key
```

---

# Performance Metrics

InterviewIQ evaluates candidates based on:

| Metric | Description |
|---|---|
| Confidence Score | Measures confidence during interview |
| Eye Contact | Tracks visual engagement |
| Speech Clarity | Evaluates communication quality |
| Facial Emotion | Detects expressions |
| Response Quality | NLP-based answer evaluation |

---

# Future Enhancements

- AI interviewer chatbot
- Resume-based personalized questions
- Multi-language interview support
- Real-time feedback generation
- Advanced emotion recognition
- Cloud deployment

---

# Author

**Muskan Yadav**

GitHub:  
https://github.com/muskanyadav1234

LinkedIn:  
https://www.linkedin.com/in/muskan-yadav-021462306

---

# 📄 License

This project is licensed under the MIT License.
