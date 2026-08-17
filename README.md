# MoveBloom Prototype

Mobile-first PWA prototype for **MoveBloom — AI Mobility that Makes Life Bloom**.

## Included flows
- Large-button elderly-friendly home screen
- Voice ride request (Web Speech API when supported; demo fallback otherwise)
- Mock AI interpretation of destination/time
- Senior Shuttle / Partner Taxi comparison
- Booking confirmation and trip-safety screen
- Caregiver proxy-booking mode
- Activity/place suggestions
- “Blooming flower” outing history
- Text-size control and Korean/English toggle
- Installable PWA shell

## Run locally
Because this uses a service worker, run it through a small local web server instead of double-clicking `index.html`.

### Option 1: VS Code Live Server
Open the folder in VS Code and use **Open with Live Server**.

### Option 2: Python
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.

## Important: AI / voice status
This prototype uses the browser's Web Speech API for microphone input where available. It uses a **demo parser** to simulate AI understanding so that no API key is required.

For a production version, replace `parseRideRequest()` with a server-side AI endpoint that returns structured fields such as:
- intent
- destination
- date/time
- accessibility needs
- caregiver requirement

Do **not** put a private OpenAI API key directly in browser JavaScript. Use a backend/serverless function.

## Suggested next integration
1. AI natural-language interpretation
2. Google Places / Routes or another maps provider
3. Transportation partner API / dispatch integration
4. Authentication for caregiver/family accounts
5. Real booking/payment and local-government subsidy logic

## Demo tip
On the Home screen, tap the large microphone and say:
> “I need to go to the hospital tomorrow at 10.”

If voice recognition is unavailable, the prototype automatically uses this example request.
MoveBloom prototype
