# VoiceSaathi

A mobile-friendly, voice-first prototype for rural and semi-urban communities in India.

## Features
- Language selector: Telugu, Hindi, Tamil, Kannada and English.
- Browser speech-to-text using the Web Speech API where supported.
- Spoken responses using browser text-to-speech where supported.
- Example question buttons for a reliable demo without microphone input.
- Simple demo classification for weather, agriculture/crop prices, government schemes and general questions.
- Recent conversation history stored locally in the browser.
- Clear microphone permission, unsupported-browser and offline messages.
- Responsive, accessible blue-and-white interface.

## Run locally
1. Download and extract the ZIP.
2. Open the folder in VS Code.
3. Run with the **Live Server** extension, or use a local server:
   - Python: `python -m http.server 5500`
4. Visit `http://localhost:5500`.

Microphone access generally requires HTTPS or localhost. Google Chrome is recommended. Speech recognition availability and language support depend on the browser, operating system and network connection.

## Important prototype limitations
This is a front-end demo. It does not connect to live weather, mandi-price or government-scheme databases, and its sample answers are not verified advice. Do not use demo responses to make financial, agricultural or eligibility decisions. A production version should connect to trusted official data sources and a robust multilingual speech/AI service.

## Publish on GitHub
1. Create a new public repository named `voicesaathi`.
2. Upload `index.html`, `style.css`, `app.js` and `README.md`.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish your site. The repository page will show the website URL.
