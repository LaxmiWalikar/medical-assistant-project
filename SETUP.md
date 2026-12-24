# MedAssist setup
1. Back up `database.db`.
2. `python -m venv venv`, then `venv\Scripts\activate` (Mac/Linux: `source venv/bin/activate`).
3. `pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and fill it in. Never commit `.env`.
   - Gemini key: create one in Google AI Studio.
   - Gmail: turn on 2-Step Verification, create an App Password and use that, not your normal password.
5. `python app.py`, then open http://127.0.0.1:5000

New database columns are added automatically; existing records are kept.
