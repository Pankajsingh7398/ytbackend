# STREAMLY — Video Sharing & Streaming Ecosystem

Clean full-stack project structure separating the Express backend and React frontend.

## Project Structure

```
ytbackend/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── constants.js
│   │   └── index.js
│   ├── public/
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── pages/
    │   ├── store/
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

## How to Run

### 1. Backend Server
```bash
cd backend
npm run dev
# Running on http://localhost:8000
```

### 2. Frontend Application
```bash
cd frontend
npm run dev
# Running on http://localhost:5173
```