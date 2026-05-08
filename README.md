# 🤖 AI Resume Screener

A powerful, browser-based AI resume screening tool that analyses, ranks, and scores candidates against job requirements — powered by **Claude AI (Anthropic)**.

![AI Resume Screener](https://img.shields.io/badge/Powered%20by-Claude%20AI-6c63ff?style=flat-square)
![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## ✨ Features

- 📄 **Bulk Resume Upload** — upload `.txt` files or paste resume text directly
- 🎯 **Custom Job Description** — define the role, experience level, and full JD
- ⚖️ **Adjustable Scoring Weights** — set how much Technical Skills, Experience, Culture Fit, Education, and Achievements matter
- 🏆 **AI-Powered Rankings** — every candidate gets an overall score + per-dimension breakdown
- 🟢🔴 **Strengths & Gaps Tags** — instant visual summary for each candidate
- 💬 **Recruiter Feedback** — detailed AI-written feedback per candidate
- 🤖 **Ask AI Chat** — ask follow-up questions like *"Who's best for React?"* or *"Compare top 2 candidates"*
- 📥 **Export CSV** — download the full ranked results table
- 🌙 **Dark Mode UI** — sleek, professional interface

---

## 🚀 Getting Started

### Option 1 — Open directly in browser
Just open `index.html` in any modern browser. No installation needed.

### Option 2 — Serve locally
```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve .
```
Then visit `http://localhost:8080`

---

## 🔑 API Key Setup

This app calls the **Anthropic Claude API** directly from the browser.

1. Get your API key from [console.anthropic.com](https://console.anthropic.com)
2. Open `app.js` and replace the API URL section, or set up a simple proxy server to keep your key secure.

> ⚠️ **Important:** For production use, never expose your API key in client-side code. Use a backend proxy.

---

## 🗂️ Project Structure

```
ai-resume-screener/
├── index.html      # Main app UI
├── style.css       # Dark-themed stylesheet
├── app.js          # All logic + Claude API calls
└── README.md       # This file
```

---

## 📸 How It Works

1. **Setup** — Enter the job title, description, and adjust scoring weights
2. **Add Resumes** — Upload `.txt` files or paste resume text
3. **Analyse** — Click *Analyse & Rank All* — Claude reads every resume and scores them
4. **Results** — View ranked candidates with scores, strengths, gaps, and AI feedback
5. **Ask AI** — Chat with the AI about your candidates for deeper insights

---

## 🛠️ Tech Stack

- Vanilla HTML, CSS, JavaScript (no framework, no build step)
- [Claude claude-sonnet-4-20250514](https://anthropic.com) — AI analysis engine
- [Font Awesome 6](https://fontawesome.com) — icons

---

## 📄 License

MIT — free to use, modify, and distribute.

---

> Built with ❤️ using [Claude AI](https://anthropic.com) by Anthropic
