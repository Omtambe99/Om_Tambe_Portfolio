# Om Tambe | Software Engineer

[Portfolio](https://om-portfolio-puce-theta.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/om-tambe09/) · [GitHub](https://github.com/Omtambe99)

I study Electronics and Communication Engineering at IIIT Allahabad and build backend systems, AI agents and real-time applications.

## Projects

- [Financial Research Agent](https://github.com/Omtambe99/finance-agent) — Answers questions about 90+ SEC filings with citations you can check.
- [Zatpat Food](https://github.com/Omtambe99/Zatpat_food_delivery) — Groups orders within 300 metres into one multi-stop delivery.
- [Facial Expression Recognition](https://github.com/Omtambe99/Sentiment_Analysis) — Runs in the browser at about 12 FPS on CPU. Paper under review.
- [Lawyer Up](https://github.com/Omtambe99/Lawyer_Up) — Legal software in development. The first release checks API health.
- [Interview Buddy](https://github.com/Omtambe99/Interview_Buddy) — Turns interview preparation material into downloadable PDFs.
- [IIITA SmartDesk](https://github.com/Omtambe99/IIITA_SmartDesk) — Brings academic and student administration into one campus portal.
- [Off-Grid Solar EV Charging](https://github.com/Omtambe99/Off-Grid-PV-based-EV-Charging-) — Simulates charging an electric vehicle from solar panels.

## Highlights

- AIR 61 in Amazon ML Challenge 2026 and top 25 fastest coders at HackOn with Amazon 6.0
- Codeforces Expert, CodeChef 1849 and LeetCode 1773 with 1,100+ problems solved
- Hero Campus Challenge Season 10 national finalist (top 5) and Flipkart GRiD 8.0 semifinalist

## Run locally

Run **Node.js 22** from this directory with `node server.cjs` and visit <http://localhost:8174/>. Run `node --test tests/chat.test.cjs` for offline checks.

## Pip, the AI assistant

The browser and server use the professional facts in `js/resume.js`. Update this curated index when changing the résumé. The Drive link is separate. Retrieval ranks résumé passages by keyword overlap and term rarity. Every question runs through retrieval first. Gemini answers general questions without portfolio context. For relevant questions it receives up to three résumé passages. Only passages cited in its response get portfolio links. Chat history resides in page memory.

Set `GEMINI_API_KEY` in the server environment before starting Node. Optionally set `GEMINI_MODEL`. Never place a key in public files. When Gemini is unavailable, profile questions use local résumé search and general questions show an offline notice. Static hosts without a Node function only support local search.

The local server binds to loopback. Before enabling a public endpoint, set an API quota and add a shared rate limiter for multiple instances. The current request limit is per process and socket address.

The site uses static HTML, CSS and JavaScript without a build step. Edit content in `index.html`, layout in `css/portfolio.css` and navigation and scroll animations in `js/portfolio.js`. Visitors can filter projects by discipline or play a short volleyball game. The project details work without JavaScript. Motion follows the visitor’s reduced motion setting.
