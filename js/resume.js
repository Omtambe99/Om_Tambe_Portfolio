// Public professional facts from Om Tambe's December 2026 resume.
;(function () {
  const facts = [
    ['Profile', 'about-section', 'overview introduce background summary bio who yourself hire strengths', 'Om Tambe studies Electronics and Communication Engineering at IIIT Allahabad. His projects span AI agents, real-time backends and computer vision. He is also a Codeforces Expert and captains the institute volleyball team.'],
    ['Education', 'education', 'college university degree branch graduation graduate batch cgpa gpa academic studying ece', 'Om is pursuing a B.Tech in Electronics and Communication Engineering at IIIT Allahabad (August 2023 to May 2027), with a CGPA of 8.0/10.'],
    ['Coursework', 'skills', 'subjects courses study dbms os oop dsa', 'His coursework covers data structures and algorithms, object-oriented programming, operating systems, DBMS, computer networks and system design.'],
    ['Technical skills', 'skills', 'languages tools stack technologies frameworks databases programming strongest code', 'Om uses C++, Python, JavaScript, TypeScript, Java, C and SQL. His web stack includes FastAPI, SQLAlchemy, Pydantic, Node.js, Express, Socket.IO, React, Next.js and Redux Toolkit. He works with PostgreSQL, MongoDB, MySQL and Redis.'],
    ['Engineering tools', 'skills', 'devops cloud testing skills tools deployment authentication', 'His tools include Docker, AWS EC2 and S3, Git, Linux, pytest, mypy, Sentry, Langfuse and Postman. His backend work covers REST APIs, WebSockets, concurrency, caching, JWT and role-based access control.'],
    ['Financial Research Agent', 'project-section', 'project finance financial rag citation retrieval agent ai genai llm sec backend filings', 'Om built a Python and FastAPI ReAct agent that answers questions over 90+ SEC filings from 11 Fortune 500 companies with verified citations. PostgreSQL combines pgvector and full-text search using Reciprocal Rank Fusion. Redis caches results.'],
    ['Financial agent evaluation', 'project-section', 'finance financial cost accuracy evaluation recall metrics ingestion citation chunks', 'The financial agent indexed 6,000+ chunks with a retryable, idempotent ingestion pipeline. Citation recall rose from 45% to 100% in his evaluation. Estimated query cost fell roughly 700-fold compared with sending full filings to a GPT-4-class model.'],
    ['Zatpat Food', 'project-section', 'project food delivery logistics zatpat backend fullstack real time payment api web', 'Zatpat Food groups orders within 300 metres into a single rider dispatch. Simulations showed up to 80% lower delivery cost per order. Om built a shared Socket.IO cart, MongoDB geospatial matching, Razorpay verification and OTP delivery confirmation, and secured 45+ endpoints.'],
    ['Facial Expression Recognition', 'project-section', 'project face vision sentiment research ml ai paper accuracy emotion inference machine learning', 'His facial expression research uses PyTorch, OpenCV, ONNX Runtime and WebAssembly. Browser inference reached about 12 FPS. Median CPU inference fell from 31.8 to 17.2 ms per face at 91.07% RAF-DB accuracy. The paper is under review.'],
    ['Coding profiles', 'competitive-programming', 'competitive programming rank rating contest dsa coding leetcode codeforces codechef problem solving', 'Om has solved 1,100+ problems. His resume lists Codeforces Expert, CodeChef 1849 and LeetCode 1773, with peak global contest ranks of 177 and 226.'],
    ['Amazon challenges', 'achievements', 'award achievement amazon ml challenge hackon summer school competition rank', 'Om earned AIR 61 in the 2026 Amazon ML Challenge among 80,000+ participants and placed among the 25 fastest coders at HackOn with Amazon 6.0. He was selected for Amazon ML Summer School in 2025 and 2026.'],
    ['Other achievements', 'achievements', 'award achievement finalist hero flipkart grid jee competition', 'Om was a top-five national finalist in Hero Campus ML Challenge Season 10, a Flipkart GRiD 8.0 semifinalist and in the top 0.6% of JEE Main 2023 candidates.'],
    ['Leadership', 'resume-section', 'extracurricular responsibility captain team sport mentor geekhaven volleyball leadership', 'Om mentored juniors in algorithms as a GeekHaven CC Wing executive member. He led a 12-player volleyball squad at Inter-IIIT, Udghosh at IIT Kanpur and Spardha at IIT BHU.'],
    ['Contact', 'contact-section', 'hire contact email reach linkedin github connect resume cv download', 'The Contact section has links to Om’s email, LinkedIn, GitHub and resume.']
  ]
  const stop = new Set('a an and are as at about by can could did do does for from has have he his him how i in is it me of om on or s some tambe tell that the their they to was what where which with work worked you your'.split(' '))
  function tokens(text) {
    return [...new Set((text.toLowerCase().match(/[a-z0-9+#]+/g) || [])
      .filter(word => !stop.has(word)).map(word => word.length > 4 ? word.replace(/s$/, '') : word))]
  }
  const docs = facts.map(([title, id, tags, text]) => ({
    title, id, text, keywords: tokens(title + ' ' + tags), words: tokens(text)
  }))
  function retrieve(question) {
    let query = tokens(question)
    if (/^(who is om|tell me about om|introduce om)[ !?.]*$/i.test(question)) query = ['overview']
    if (/^(what are |show me |tell me about )?(his |om.s )?(top |best |main )?projects?[?!. ]*$/i.test(question)) query = ['project']
    const scores = docs.map(doc => ({ doc, score: 0 }))
    for (const word of query) {
      const matches = scores.filter(({doc}) => doc.keywords.includes(word) || doc.words.includes(word))
      const weight = Math.log(1 + docs.length / (1 + matches.length))
      for (const row of matches) row.score += weight * (row.doc.keywords.includes(word) ? 3 : 1)
    }
    scores.sort((a,b) => b.score - a.score)
    const best = scores[0].score
    return scores.filter(row => row.score > 0 && row.score >= best * .46)
      .slice(0,3).map(({doc:{title,id,text}}) => ({title,id,text}))
  }
  function search(question) {
    const matches = retrieve(question)
    // Generic questions can share words like "search" or "food" with project descriptions.
    const profile = /\b(om|tambe|his|him|he|resume|portfolio|cgpa|college|graduation|iiit|zatpat|financial research agent|facial expression recognition|hackon|flipkart|geekhaven|codeforces|codechef|leetcode|achievements?|qualifications?|leadership|coursework)\b|résumé/i
    const shortTopic = /^(?:your |top |best |main )?(?:projects?|skills?|education|experience|contact|coding profiles?|tech stack|volleyball|financial agent|background)[!?. ]*$/i
    const personal = profile.test(question) || shortTopic.test(question) ||
      /\b(?:your|you|show me|list|built)\b.*\b(?:projects?|skills?|degree|expertise|experience|strengths?|tech stack)\b/i.test(question)
    const relevant = personal || /\b(?:finance|financial) agent\b|\b(?:rag|ai|backend|research|ml|web|delivery|python|java|vision) projects?\b|\b(?:volleyball|coding) (?:team|rank|profiles?)\b/i.test(question)
    return {matches, personal:relevant}
  }
  const summaries = {
    'Financial Research Agent':'Financial Research Agent answers questions about SEC filings with verified citations.',
    'Zatpat Food':'Zatpat Food combines nearby orders into one delivery and supports live shared carts.',
    'Facial Expression Recognition':'His facial expression model runs in the browser at about 12 frames per second.'
  }
  function localAnswer(sources, personal = true) {
    if (!personal) return {mode:'offline', sources:[], answer:'Gemini is unavailable right now. Please try again later. I can still look up Om’s projects, skills and education.'}
    return {mode:'local', sources, answer: sources.length
      ? sources.map(item => sources.length > 1 && summaries[item.title] ? summaries[item.title] : item.text).join('\n\n')
      : 'I couldn’t find that in Om’s résumé. Try asking about his projects, skills or education.'}
  }
  if (typeof module !== 'undefined') module.exports = {retrieve,search,localAnswer}
  else window.omResume = {retrieve,search,localAnswer}
})()
