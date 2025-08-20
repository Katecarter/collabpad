# CollabPad

**A real-time collaborative text editor** built with Django (with Channels) and React + TypeScript.

---

## 🚀 Run it locally

1. **Backend**  
   ```bash
   cd backend
   python -m venv .venv
   source .venv/Scripts/activate   # (Windows Git Bash)
   pip install -r requirements.txt
   python -m daphne -p 8000 collabpad.asgi:application
   ```

2. **Frontend**  
   In a separate terminal:
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   npm run dev
   ```

3. **Use it**  
   Open your browser at:  
   `http://localhost:5173/?room=demo` (or replace `demo` with any room name).  

   Open another tab with the same room → edits sync instantly.

---

## ✨ Features

- ✅ Real-time sync with WebSockets (Django Channels)  
- ✅ Room isolation (`?room=` parameter)  
- 🔄 Load initial content from DB (hydrate on connect)  
- 🔄 Persist edits with REST API (save on interval/disconnect)  
- 📦 Monorepo: Backend (Python) + Frontend (React TS)  

---

## 🛠️ Tech Stack

- **Backend**: Django, Channels, Daphne (ASGI)
- **Frontend**: Vite, React, TypeScript
- **Architecture**: WebSockets + REST

---

## 🔮 Future Work

- Swap `contentEditable` for **Remirror** rich-text editor  
- Add authentication & permissions  
- Show multiple cursors + presence  
- CRDT/OT for conflict-free collaboration  

---

## 📌 Notes for Reviewers

This repo demonstrates:  
- Full-stack real-time collaboration  
- Python + TypeScript interoperability  
- Production-minded architecture (ASGI, modular repo)  

---

**Built by Kate · 2025** ✨
