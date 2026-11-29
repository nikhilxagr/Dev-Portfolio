# Nikhil Agrahari's Projects — Complete Portfolio Catalog

Nikhil Agrahari has built **19 signature projects** in his portfolio catalog plus his **full-stack Developer Portfolio & Nikhil AI platform** (20+ production and engineering projects in total).

- **Portfolio Projects Page**: https://nikhilxagr.vercel.app/projects
- **GitHub Profile**: https://github.com/nikhilxagr (30+ public repositories)

---

## Flagship Full-Stack & AI Projects

### 1. WhatsApp Clone (whatsapp-fullstack-clone)
- **Category**: Full Stack
- **Status**: Completed (Live on Vercel)
- **Tagline**: Real-time chat app with read receipts, 24-hour status stories, reactions, Cloudinary media uploads, and dual Email/SMS OTP login.
- **Tech Stack**: React 19, Node.js, Express 5, Socket.IO v4, MongoDB Atlas, Mongoose 9 (TTL Indexes), Cloudinary CDN, Multer, JWT (HTTP-only cookies), Tailwind CSS, Axios, Nodemailer (Email OTP), Twilio (SMS OTP), Firebase SDK.
- **Live URL**: https://whatsapp-webclone.vercel.app/
- **GitHub**: https://github.com/nikhilxagr/whatsapp-fullstack-clone
- **Key Features**:
  - **Direct 1-on-1 Messaging**: Synchronized via Socket.IO rooms with real-time `sent`, `delivered`, and `read` tick acknowledgments.
  - **Media & Reactions**: Image and video uploads streamed through Multer to Cloudinary CDN, plus emoji message reactions.
  - **24-Hour Status Stories**: Text, photo, or video stories with viewer counts that auto-expire after 86,400 seconds using native MongoDB TTL indexes (no cron jobs needed).
  - **Dual-Channel OTP Auth**: 6-digit login verification via Email (Nodemailer SMTP) or SMS (Twilio) with HTTP-only JWT cookie sessions.
  - **Live Presence**: Online/offline state, last-seen timestamps, and debounced 3-second typing indicators.

### 2. Developer Portfolio & AI Assistant Platform
- **Category**: Full Stack / AI / Security Showcase
- **Status**: Production Live on Vercel + Render
- **Live URL**: https://nikhilxagr.vercel.app
- **Tech Stack**: React, Vite, Tailwind CSS, Framer Motion, Node.js, Express.js, MongoDB Atlas, Google OAuth 2.0, Cashfree Payment Gateway, Google Gemini API, Groq API, FLUX.2-dev Image Studio.
- **Highlights**:
  - **Nikhil AI**: Streaming assistant with Deep Think mode, Image Studio, voice input, conversation history, and curated knowledge retrieval.
  - **Dev Terminal CLI & Security Labs**: Interactive browser terminal (`ls`, `cat`, `neofetch`, `open`) + cybersecurity tools and methodology showcase.
  - **Admin Console & Payments**: Full CMS management for projects, blogs, journey entries, site settings, and Cashfree-backed freelance service checkout.

### 3. VISTAGRAM (vistagram)
- **Category**: Full Stack
- **Status**: Completed (Live on Vercel + Android APK)
- **Tagline**: MERN social networking platform with photo feeds, snap-scrolling short Reels, 24h stories, nested comments, and live WebSocket alerts/chat.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, Socket.IO, Redux Toolkit, Cloudinary, Tailwind CSS, JWT.
- **Live URL**: https://myvistagram.vercel.app/
- **Android APK**: https://nikhilxagr.vercel.app/Vistagram.apk
- **GitHub**: https://github.com/nikhilxagr/Vistagram

### 4. Kanoon-Mate (kanoon-mate)
- **Category**: AI / Full Stack
- **Status**: Completed (Built at Nerds Hack Days Lucknow 2026)
- **Tagline**: AI-powered LegalTech operating system that explains legal notices in plain language and organizes court dates.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, Gemini API, Tailwind CSS.
- **GitHub**: https://github.com/nikhilxagr/Kanoon-Mate--HackethonProjects-

### 5. Smart LMS (smart-lms)
- **Category**: Full Stack
- **Status**: Completed (SaaS LMS Architecture)
- **Tagline**: Multi-role e-learning platform with Redux Toolkit state management, Google OAuth 2.0, verified Razorpay webhooks, and Gemini-powered search.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, Redux Toolkit, Razorpay, Gemini API, OAuth 2.0, Tailwind CSS.
- **GitHub**: https://github.com/nikhilxagr/smart-lms-mern

### 6. SmartMess (smartmess)
- **Category**: Full Stack
- **Status**: Completed (Live in Production — TechX26 Hackathon 2026)
- **Tagline**: Campus dining management platform with live hostel menus, one-tap meal attendance, meal ratings, and ticketed complaint tracking.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, JWT, Tailwind CSS, Vercel.
- **Live URL**: https://smartmesslms.vercel.app/
- **GitHub**: https://github.com/nikhilxagr/SmartMess

### 7. InTube (intube)
- **Category**: Full Stack / Media Utility
- **Status**: Live in Production
- **Tagline**: Ad-free web video/audio downloader combining `yt-dlp`, Innertube fallbacks, and live FFmpeg stream piping for YouTube, Instagram, and Facebook.
- **Tech Stack**: React, Node.js, Express.js, `yt-dlp`, FFmpeg, Innertube, Tailwind CSS, REST API.
- **Live URL**: https://intubedl.vercel.app/
- **GitHub**: https://github.com/nikhilxagr/InTube

### 8. snapURL (snapurl)
- **Category**: Full Stack
- **Status**: Live on Vercel
- **Tagline**: Full-stack URL shortener with indexed short-code redirects and link management.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, Mongoose, Axios.
- **Live URL**: https://snapurl-url-shortner.vercel.app/
- **GitHub**: https://github.com/nikhilxagr/snapurl-URL-SHORTNER

### 9. AI Powered Code Reviewer (ai-powered-code-reviewer)
- **Category**: AI / Full Stack
- **Status**: Completed
- **Tagline**: React and Node.js review tool calling server-proxied Gemini AI prompts to detect bugs, security risks, and store review history in MongoDB.
- **Tech Stack**: React, Node.js, Express.js, MongoDB, Gemini AI.
- **GitHub**: https://github.com/nikhilxagr/AI-Powered-Code-Reviewer-MERN-Project

### Hackathon & AI Agent Prototypes
- **MedLens (RxLens)** *(Hackfest Lucknow — Hacktoberfest 2026, 4-hour MLH × GDG SRMCEM build with Team SYNAPSE PRO)*: Open-source Python + Streamlit medicine search & price comparison prototype using Gemma 4 (Gemini API) strip OCR and RapidFuzz matching on 580 Jan Aushadhi medicines, with safety-first `"Not found"` fallback. Live: https://rxlens-glcb2gjndmdkzmrhsnczma.streamlit.app/ | GitHub: https://github.com/Lakshya0920/rxlens
- **Ghost Data Still Exists — AI Deletion Verification Agent** *(HackerRank Orchestrate – October 2026, Rank #1666 / 4,094)*: Evidence-based AI agent verifying personal data deletion across databases, logs, backups, exports, and search indexes using `COMPLETE`, `INCOMPLETE`, and `NOT_APPLICABLE` classifications.

---

## Web Development Storefronts & Frontend Utilities

### 10. Fast Feast (fast-feast)
- **Stack**: HTML, CSS, JavaScript, Responsive Design
- **Description**: Food ordering storefront with categorized dishes and live cart calculations.
- **Live URL**: https://fastfeast-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Food%20Delivery%20Website

### 11. Notes App (notes-app)
- **Stack**: HTML, CSS, JavaScript, LocalStorage
- **Live URL**: https://notes-app-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Notes%20App

### 12. QRCode Generator (qrcode-generator)
- **Stack**: HTML, CSS, JavaScript, QR Code API
- **Live URL**: https://qrcode-generator-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/QR%20Code%20Generator

### 13. Weather App (weather-app)
- **Stack**: HTML, CSS, JavaScript, OpenWeather API
- **Live URL**: https://weatherappagr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Weather%20App%20(%20Using%20API%20)

### 14. To Do List App (todo-list-app)
- **Stack**: HTML, CSS, JavaScript, LocalStorage
- **Live URL**: https://todo-list-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/To%20do%20List

### 15. Age Calculator (age-calculator)
- **Stack**: HTML, CSS, JavaScript, Date Algorithms
- **Live URL**: https://age-calc-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Age%20Calculator

### 16. Text To Speech Converter (text-to-speech)
- **Stack**: HTML, CSS, JavaScript, Web Speech API
- **Live URL**: https://text-to-speech-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Text%20To%20Speech

### 17. Music Player (music-player)
- **Stack**: HTML, CSS, JavaScript, HTML5 Audio
- **Live URL**: https://music-player-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Music%20Player

### 18. Mini Calendar App (mini-calendar)
- **Stack**: HTML, CSS, JavaScript
- **Live URL**: https://mini-calender-agr.netlify.app/
- **GitHub**: https://github.com/nikhilxagr/Web-Dev-Projects/tree/main/Mini%20Calendar

---

## Python Desktop Applications

### 19. UPI QR Code Generator (upi-qrcode-generator)
- **Stack**: Python, Tkinter, Pillow, QRCode
- **Description**: Desktop GUI tool creating standard `upi://pay` QR codes with merchant VPA, recipient name, fixed amount, and PNG export.
- **GitHub**: https://github.com/nikhilxagr/Python-projects/tree/main/QR%20Code%20Generator

### 20. Tic Tac Toe — Python GUI (tic-tac-toe-python)
- **Stack**: Python, Tkinter, OOP
- **Description**: Desktop grid game implementing 2D board checks, alternating turns, victory dialogs, and reset logic.
- **GitHub**: https://github.com/nikhilxagr/Python-projects/tree/main/Tic%20Tac%20Toe%20Game
