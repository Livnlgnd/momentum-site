/* ─────────────────────────────────────────────────────────────
   Momentum — interactive product demo
   Vanilla JS. No build step, no dependencies. Mirrors the seeded
   Expo app: feed, poll, post + comments, classroom, events,
   leaderboard and profile — all wired to the same demo state.
   ───────────────────────────────────────────────────────────── */
(() => {
  "use strict";

  // ── Tiny helpers ────────────────────────────────────────────────────────
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const initials = (name) =>
    name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  // ── Icons (stroke, 24×24) ───────────────────────────────────────────────
  const svg = (paths, extra = "") =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${paths}</svg>`;

  const I = {
    chat: svg('<path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.4 9.4 0 0 1-3.8-.8L3 21l1.8-4.6A8.1 8.1 0 0 1 3.6 11.5a8.4 8.4 0 0 1 9-8.5 8.4 8.4 0 0 1 8.4 8.5Z"/>'),
    play: svg('<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>'),
    calendar: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 15h2"/>'),
    trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'),
    bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-2 7h16s-2-1-2-7Z"/><path d="M10.5 20a2 2 0 0 0 3 0"/>'),
    heart: svg('<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1l8.8 8.8 8.8-8.8a5 5 0 0 0 0-7.1Z"/>'),
    message: svg('<path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.4 9.4 0 0 1-3.8-.8L3 21l1.8-4.6A8.1 8.1 0 0 1 3.6 11.5a8.4 8.4 0 0 1 9-8.5 8.4 8.4 0 0 1 8.4 8.5Z"/>'),
    share: svg('<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m8 7 4-4 4 4M12 3v12"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    back: svg('<path d="M15 18l-6-6 6-6"/>'),
    playCircle: svg('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8Z"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M17 5a3 3 0 0 1 0 6M18 14.5c2 .6 3.5 2.2 3.5 5"/>'),
    pin: svg('<path d="M9 4h6l-1 6 4 3v1H6v-1l4-3-1-6Z"/><path d="M12 14v7"/>'),
    check: svg('<path d="m5 13 4 4L19 7"/>'),
    download: svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5M4 20h16"/>'),
    send: svg('<path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z"/><path d="m10 13 5-5"/>'),
    sparkles: svg('<path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.8L12 18l-1.7-5.5L4.8 10.7 10.3 9 12 3.5Z"/><path d="M19 15.5 19.7 18l2.3.8-2.3.7L19 22l-.7-2.5-2.3-.7 2.3-.8L19 15.5Z"/>'),
    lock: svg('<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>'),
    flame: svg('<path d="M12 22c4 0 6.5-2.6 6.5-6.2 0-2.6-1.3-4.6-3.1-6.3-.4 1.3-1.1 2.2-2.1 2.7.2-3-1-5.7-3.5-7.7.2 2.7-.9 4.2-2.2 5.8-1.5 1.8-2.1 3.3-2.1 5.5C5.5 19.4 8 22 12 22Z"/>'),
    chevron: svg('<path d="m9 6 6 6-6 6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    book: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 18.5"/>'),
    crown: svg('<path d="M3 7l4 4 5-7 5 7 4-4-2 12H5L3 7Z"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8"/><path d="M12 17h.01"/>'),
    logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>'),
    pencil: svg('<path d="M4 20h4L20 8a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m14 6 4 4"/>'),
    shield: svg('<path d="M12 3 5 6v6c0 4 3 7.4 7 9 4-1.6 7-5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'),
    star: svg('<path d="m12 3 2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3Z"/>'),
    zap: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  };

  // ── Brand presets (the white-label switch) ──────────────────────────────
  const THEMES = {
    momentum: {
      name: "Momentum",
      tagline: "Community",
      p: "#6366f1",
      p2: "#a5b4fc",
      soft: "rgba(99,102,241,0.16)",
      line: "rgba(129,140,248,0.42)",
      bg: "#0b1020",
      surface: "#151b2e",
      swatch: "linear-gradient(90deg,#6366f1,#a5b4fc)",
    },
    ember: {
      name: "Ember",
      tagline: "Collective",
      p: "#f97316",
      p2: "#fdba74",
      soft: "rgba(249,115,22,0.16)",
      line: "rgba(251,146,60,0.4)",
      bg: "#120c0a",
      surface: "#211613",
      swatch: "linear-gradient(90deg,#f97316,#facc15)",
    },
    tide: {
      name: "Tide",
      tagline: "Studio",
      p: "#0d9488",
      p2: "#5eead4",
      soft: "rgba(13,148,136,0.18)",
      line: "rgba(45,212,191,0.4)",
      bg: "#061417",
      surface: "#0f2429",
      swatch: "linear-gradient(90deg,#0d9488,#22d3ee)",
    },
  };

  // ── People ──────────────────────────────────────────────────────────────
  const USERS = {
    maya: { name: "Maya Chen", hue: 330, role: "Admin", level: 9, streak: 42, tier: "Inner Circle" },
    jordan: { name: "Jordan Blake", hue: 205, role: "Moderator", level: 8, streak: 28, tier: "Inner Circle" },
    priya: { name: "Priya Nair", hue: 278, role: "", level: 8, streak: 19, tier: "Inner Circle" },
    marcus: { name: "Marcus Reed", hue: 25, role: "", level: 7, streak: 14, tier: "Creator Pro" },
    sofia: { name: "Sofia Alvarez", hue: 160, role: "", level: 6, streak: 9, tier: "Creator Pro" },
    liam: { name: "Liam O'Connor", hue: 48, role: "", level: 6, streak: 7, tier: "Creator Pro" },
    emma: { name: "Emma Kowalski", hue: 255, role: "", level: 5, streak: 12, tier: "Creator Pro" },
    noah: { name: "Noah Williams", hue: 192, role: "", level: 4, streak: 4, tier: "Community" },
    aisha: { name: "Aisha Rahman", hue: 140, role: "", level: 3, streak: 2, tier: "Community" },
    diego: { name: "Diego Santos", hue: 12, role: "", level: 2, streak: 1, tier: "Community" },
  };

  const LEVELS = [
    { level: 1, name: "Spark", min: 0 },
    { level: 2, name: "Starter", min: 100 },
    { level: 3, name: "Builder", min: 250 },
    { level: 4, name: "Maker", min: 500 },
    { level: 5, name: "Creator", min: 900 },
    { level: 6, name: "Pro Creator", min: 1400 },
    { level: 7, name: "Influencer", min: 2100 },
    { level: 8, name: "Trailblazer", min: 3000 },
    { level: 9, name: "Luminary", min: 4200 },
  ];

  const levelFor = (points) => {
    let found = LEVELS[0];
    for (const level of LEVELS) if (points >= level.min) found = level;
    return found;
  };

  const avatar = (key, size = 40, cls = "") => {
    const user = USERS[key] || { name: key, hue: 220 };
    return `<span class="avatar ${cls}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.34)}px;background:linear-gradient(135deg,hsl(${user.hue} 70% 61%),hsl(${user.hue + 42} 64% 44%))" aria-hidden="true">${initials(user.name)}</span>`;
  };

  // ── Content ─────────────────────────────────────────────────────────────
  const SPACES = [
    {
      id: "general",
      name: "General Lounge",
      emoji: "💬",
      category: "Start Here",
      description: "Introductions, quick wins and everything in between. Start here.",
    },
    {
      id: "grow",
      name: "Launch & Grow",
      emoji: "🚀",
      category: "Build",
      description: "Share launches, ask for feedback and celebrate revenue milestones.",
    },
    {
      id: "inner",
      name: "Inner Circle",
      emoji: "🔒",
      category: "Members only",
      description: "The private mastermind for Inner Circle members.",
      locked: true,
    },
  ];

  const POSTS = [
    {
      id: "welcome",
      space: "general",
      author: "maya",
      pinned: true,
      time: "Nov 16",
      title: "Welcome to Momentum 👋 Start here",
      body:
        "This community exists for one reason: to help you turn what you know into something people gladly pay for.\n\nThree quick tips:\n1. Introduce yourself below — your name, what you build and one goal for the next 30 days.\n2. Use the Launch & Grow space when you want feedback.\n3. Complete a lesson in the Classroom and drop your biggest takeaway.\n\nOur monthly live Q&A is on the calendar. RSVP and say hi — I read every reply.",
      media: [{ grad: "linear-gradient(165deg,#c3d3e4,#e6d2bd 48%,#71805f)", tag: "Momentum HQ" }],
      likes: 7,
      comments: 2,
      replies: [
        { author: "jordan", text: "Pinned and ready. Let's make this the best community on the internet. 👏", time: "2d" },
        { author: "priya", text: "The 30-day goal framework in Lesson 2 already paid for itself. Thank you for building this.", time: "1d" },
      ],
    },
    {
      id: "poll",
      space: "general",
      author: "jordan",
      time: "Nov 20",
      title: "What's your #1 growth blocker right now?",
      body: "I'm collecting data for next week's workshop. Be honest — where are you actually stuck?",
      likes: 9,
      comments: 2,
      poll: {
        options: [
          { label: "Getting consistent visibility", votes: 4 },
          { label: "Converting followers into buyers", votes: 3 },
          { label: "Pricing & packaging my offer", votes: 2 },
          { label: "Finding time to create", votes: 1 },
        ],
        closes: "Closes in 6 days",
      },
      replies: [
        { author: "marcus", text: "Converting followers into buyers, without question. My audience is engaged but the offer conversation feels pushy.", time: "3d" },
        { author: "emma", text: "Pricing & packaging. I keep adding deliverables instead of raising the price.", time: "2d" },
      ],
    },
    {
      id: "hundred",
      space: "general",
      author: "diego",
      time: "2d",
      title: "First 100 members without paid ads 🎉",
      body:
        "Six weeks ago I posted my first lesson. Today the community crossed 100 members — all from two YouTube videos and one newsletter swap.\n\nThe unlock: niche down harder than felt comfortable. 'Filmmakers' became 'documentary editors in Latin America' and everything got easier.",
      media: [
        { grad: "linear-gradient(135deg,#1e293b,#0e7490 60%,#22d3ee)", tag: "Member growth", emoji: "📈" },
      ],
      likes: 9,
      comments: 2,
      replies: [
        { author: "maya", text: "This is the most useful post of the week. 'Niche down harder than comfortable' is the whole game.", time: "2d" },
        { author: "liam", text: "Congrats Diego! Curious how you structured the newsletter swap.", time: "1d" },
      ],
    },
    {
      id: "launch",
      space: "grow",
      author: "marcus",
      pinned: true,
      time: "6d",
      title: "Launch results: $18.4k in 9 days (full breakdown)",
      body:
        "Sharing the numbers because this community helped me get here.\n\n• Email list: 4,100 → 4,850 (lead magnet)\n• Webinar registrations: 612\n• Show-up rate: 41%\n• Offers: 96 sold at $197 = $18,912\n• Refunds so far: 4\n\nBiggest lesson: the webinar deck that worked was 11 slides, not 40. Story → framework → proof → offer. That's it.\n\nHappy to answer anything below.",
      media: [{ grad: "linear-gradient(135deg,#312e81,#6d28d9 55%,#c026d3)", tag: "Launch week", emoji: "🚀" }],
      likes: 9,
      comments: 2,
      replies: [
        { author: "priya", text: "The 11-slide webinar detail is gold. Did you run it live or evergreen?", time: "5d" },
        { author: "marcus", text: "Live twice, then evergreen for the replay. Live still converts 2x better for us.", time: "5d" },
      ],
    },
    {
      id: "pricing",
      space: "grow",
      author: "priya",
      time: "4d",
      title: "Behind the scenes: my 3-tier pricing (and why it works)",
      body:
        "After 14 months I finally have a pricing structure that doesn't create anxiety.\n\n• Studio ($39/mo): library + monthly critique\n• Accelerator ($149/mo): live teardowns + templates\n• Inner Studio ($499/mo): small-group coaching\n\nThe middle tier is 68% of revenue. Most people underprice their middle tier — it should feel like the obvious choice.",
      likes: 5,
      comments: 1,
      replies: [
        { author: "maya", text: "68% from the middle tier matches everything I've seen. Also makes support manageable.", time: "4d" },
      ],
    },
    {
      id: "recovery",
      space: "grow",
      author: "emma",
      time: "2d",
      title: "The follow-up email that recovered 23% of abandoned checkouts",
      body:
        "One email, three sentences, sent 4 hours after checkout abandonment:\n\n1. 'Saw you were checking out — any questions I can answer?'\n2. One specific proof point relevant to their goal.\n3. A deadline (bonus expires in 48h).\n\nNo fake urgency, no countdown timer. Recovery rate went from 4% to 27%. I'll post the exact template in the Classroom resources.",
      likes: 5,
      comments: 0,
      replies: [],
    },
  ];

  const COURSES = [
    {
      id: "launchpad",
      title: "Creator Launchpad",
      level: 1,
      tier: "Community",
      emoji: "🏝️",
      thumb: "linear-gradient(160deg,#bae6fd,#fef3c7 52%,#fca5a5)",
      tag: "Flagship",
      description:
        "Go from idea to a validated, paid offer in 14 days. The exact framework used by 400+ creators in this community. Includes worksheets, pricing calculators and launch checklists.",
      modules: [
        {
          title: "Find your niche",
          lessons: [
            { title: "Welcome to the Launchpad", desc: "How the next 14 days work and how to get the most from this course.", duration: "6:24", free: true },
            { title: "The niche clarity framework", desc: "Three questions that turn a vague audience into a specific, reachable niche.", duration: "10:42", attachment: "Niche Clarity Worksheet.pdf", size: "180 KB" },
            { title: "Validate before you build", desc: "Run a 48-hour validation sprint with zero product.", duration: "8:31" },
          ],
        },
        {
          title: "Build your offer",
          lessons: [
            { title: "Offer anatomy", desc: "Outcome, mechanism, proof, risk reversal.", duration: "12:08" },
            { title: "Pricing without fear", desc: "The three-tier structure and how to choose your anchor price.", duration: "15:03", attachment: "Pricing Calculator.xlsx", size: "50 KB" },
          ],
        },
        {
          title: "Launch week",
          lessons: [
            { title: "Your 7-day launch plan", desc: "A day-by-day sequence for a calm, profitable launch.", duration: "14:07" },
            { title: "Launch day checklist", desc: "The 27 things to check before you hit send.", duration: "7:35", attachment: "Launch Day Checklist.pdf", size: "96 KB" },
          ],
        },
      ],
    },
    {
      id: "scale",
      title: "Scale to Six Figures",
      level: 5,
      tier: "Inner Circle",
      emoji: "🌊",
      thumb: "linear-gradient(160deg,#0f172a,#475569 58%,#a5b4c4)",
      tag: "Advanced",
      description:
        "The advanced playbook for creators past their first $10k. Build systems for content, email, paid acquisition and retention — without burning out. Inner Circle members get monthly live reviews.",
      modules: [
        {
          title: "Systems that sell",
          lessons: [
            { title: "The content engine", desc: "One weekly pillar asset, repurposed into 12 touchpoints.", duration: "18:40" },
            { title: "Email that converts", desc: "The 5-email launch sequence, annotated.", duration: "16:26", attachment: "5-Email Swipe File.pdf", size: "240 KB" },
          ],
        },
        {
          title: "Paid community economics",
          lessons: [
            { title: "Membership economics", desc: "LTV, churn and the math behind a durable membership.", duration: "22:25" },
            { title: "Retention loops", desc: "Rituals, streaks and recognition that keep members renewing.", duration: "14:38" },
            { title: "Live workshop replay: pricing teardowns", desc: "Recorded mastermind session with four member teardowns.", duration: "62:00" },
          ],
        },
      ],
    },
  ];

  const EVENTS = [
    {
      id: "qa",
      title: "Monthly Live Q&A with Maya",
      days: 5,
      hour: 18,
      host: "maya",
      going: 9,
      level: 1,
      tier: "",
      location: "Zoom",
      description: "Bring your questions about offers, pricing, content or community. No agenda, just answers.",
    },
    {
      id: "workshop",
      title: "Launch Sprint: 5-Email Sequence Workshop",
      days: 12,
      hour: 18,
      host: "jordan",
      going: 5,
      level: 3,
      tier: "Creator Pro",
      location: "Zoom",
      description: "A hands-on 90-minute workshop. Bring a draft email; leave with a tested sequence.",
    },
    {
      id: "mastermind",
      title: "Inner Circle Mastermind",
      days: 21,
      hour: 17,
      host: "maya",
      going: 3,
      level: 5,
      tier: "Inner Circle",
      location: "Google Meet",
      description: "Quarterly hot-seat session. Four members present a challenge; the group solves it live.",
    },
  ];

  const PAST_EVENTS = [
    { id: "p1", title: "Pricing teardown: four member offers", day: -18, host: "maya", going: 11 },
    { id: "p2", title: "Content sprint: one pillar, twelve posts", day: -32, host: "jordan", going: 8 },
  ];

  const POINTS = { post: 10, comment: 5, lesson: 15, rsvp: 5, poll: 5 };

  const LEADERBOARD = {
    "7d": { maya: 620, jordan: 540, priya: 380, marcus: 310, sofia: 265, liam: 210, emma: 180, noah: 120, aisha: 95, diego: 60 },
    "30d": { maya: 1980, jordan: 1640, priya: 1240, marcus: 1010, sofia: 880, liam: 720, emma: 610, noah: 430, aisha: 290, diego: 180 },
    all: { maya: 5240, jordan: 3815, priya: 3120, marcus: 2440, sofia: 1815, liam: 1340, emma: 985, noah: 640, aisha: 310, diego: 145 },
  };

  // ── State ───────────────────────────────────────────────────────────────
  const initialCompleted = () => [
    "launchpad:0", "launchpad:1", "launchpad:2", "launchpad:3", "launchpad:4", "launchpad:5",
    "scale:0", "scale:1",
  ];

  const state = {
    brand: "momentum",
    screen: { name: "feed" },
    space: "general",
    liked: new Set(),
    likedComments: new Set(),
    votes: {},
    userComments: {},
    completed: new Set(initialCompleted()),
    rsvps: new Set(),
    rsvpAwarded: new Set(),
    league: "7d",
    points: 3120,
    toastTimer: null,
    tourToken: null,
    events: [],
  };

  const eventDate = (days, hour = 18) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return date;
  };
  const fmtDay = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const fmtWhen = (date) =>
    date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) +
    " · " +
    date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  state.events = EVENTS.map((event) => ({ ...event, startsAt: eventDate(event.days, event.hour) }));

  const courseById = (id) => COURSES.find((course) => course.id === id);
  const courseLessons = (course) => course.modules.flatMap((module) => module.lessons);
  const lessonKey = (courseId, index) => `${courseId}:${index}`;
  const postById = (id) => POSTS.find((post) => post.id === id);
  const userLevel = () => levelFor(state.points);

  const courseProgress = (course) => {
    const total = courseLessons(course).length;
    const done = courseLessons(course).filter((_, index) => state.completed.has(lessonKey(course.id, index))).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  // ── DOM roots ───────────────────────────────────────────────────────────
  const phone = $("#demo-phone");
  const body = $("#app-body");
  const toastEl = $("#app-toast");
  const toastText = $("#app-toast-text");
  const fab = $("#demo-fab");
  const tourBar = $("#tour-bar");
  const tourStep = $("#tour-step");
  const tourTitle = $("#tour-title");
  const tourText = $("#tour-text");
  const tourStop = $("#tour-stop");
  const tourToggle = $("[data-demo-tour]");

  if (!phone || !body) return;

  // ── Toast ───────────────────────────────────────────────────────────────
  function showToast(message, tone = "amber") {
    if (!toastEl) return;
    toastText.textContent = message;
    const icon = toastEl.querySelector(".toast-icon");
    icon.className = `toast-icon${tone === "green" ? " green" : ""}`;
    icon.innerHTML = tone === "green" ? I.check : I.star;
    toastEl.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  // ── Scoring ─────────────────────────────────────────────────────────────
  function award(points, reason, { silent = false } = {}) {
    const before = userLevel().level;
    state.points += points;
    const after = userLevel();
    if (!silent) {
      if (after.level > before) {
        showToast(`Level ${after.level} unlocked · ${after.name}`, "green");
      } else {
        showToast(`+${points} points · ${reason}`, "green");
      }
    }
  }

  // ── Rendering ───────────────────────────────────────────────────────────
  function render({ keepScroll = false } = {}) {
    const scroll = body.scrollTop;
    const screen = state.screen;
    let html = "";

    if (screen.name === "feed") html = renderFeed();
    else if (screen.name === "post") html = renderPost(screen.id);
    else if (screen.name === "classroom") html = renderClassroom();
    else if (screen.name === "course") html = renderCourse(screen.id);
    else if (screen.name === "lesson") html = renderLesson(screen.courseId, screen.index);
    else if (screen.name === "events") html = renderEvents();
    else if (screen.name === "leaderboard") html = renderLeaderboard();
    else if (screen.name === "profile") html = renderProfile();

    body.innerHTML = html;
    body.scrollTop = keepScroll ? scroll : 0;

    const activeTab =
      screen.name === "post" ? "feed" : screen.name === "course" || screen.name === "lesson" ? "classroom" : screen.name;
    $$(".app-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === activeTab);
    });

    if (fab) {
      const onFeed = screen.name === "feed";
      fab.hidden = !onFeed;
    }

    applyBrand();
  }

  function statusAvatar() {
    return avatar("priya", 38, "me");
  }

  function feedHeader() {
    return `
      <div class="screen-head">
        <div class="sh-left">
          <span class="brandmark">${I.sparkles}</span>
          <div>
            <div class="brandmark-name" data-brand-name>${THEMES[state.brand].name}</div>
            <div class="brandmark-sub" data-brand-tagline>${THEMES[state.brand].tagline}</div>
          </div>
        </div>
        <div class="sh-left" style="gap:8px">
          <button class="icon-btn" type="button" data-action="notifications" aria-label="Notifications">
            ${I.bell}<span class="dot-badge">1</span>
          </button>
          ${statusAvatar()}
        </div>
      </div>`;
  }

  function pageHead(eyebrow, title, back = true) {
    return `
      <div class="screen-head">
        <div class="sh-left">
          ${
            back
              ? `<button class="icon-btn" type="button" data-action="back" aria-label="Go back">${I.back}</button>`
              : ""
          }
          <div>
            <div class="screen-eyebrow">${esc(eyebrow)}</div>
            <h1 class="screen-title ${title.length > 18 ? "sm" : ""}">${esc(title)}</h1>
          </div>
        </div>
        ${statusAvatar()}
      </div>`;
  }

  // ── Feed ────────────────────────────────────────────────────────────────
  function renderFeed() {
    const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const space = SPACES.find((entry) => entry.id === state.space) || SPACES[0];
    const posts = POSTS.filter((post) => post.space === state.space);

    return `
      <div class="screen">
        ${feedHeader()}
        <div class="greeting">
          <div class="date">${esc(today)}</div>
          <h2>Hey Priya 👋</h2>
          <p>Here's what your community is talking about.</p>
        </div>

        <div class="chips" role="tablist" aria-label="Spaces">
          ${SPACES.map(
            (entry) => `
            <button class="chip ${entry.id === state.space ? "active" : ""} ${entry.locked ? "locked" : ""}"
              type="button" role="tab" aria-selected="${entry.id === state.space}"
              data-action="space" data-space="${entry.id}">
              <span class="chip-emoji">${entry.emoji}</span>${esc(entry.name)}
            </button>`
          ).join("")}
        </div>

        <div class="space-head">
          <div>
            <h3>${esc(space.name)}</h3>
            <p>${esc(space.description)}</p>
          </div>
          <div class="space-stats">${posts.length} posts<br />${esc(space.category)}</div>
        </div>

        ${posts.map(renderPostCard).join("")}
      </div>`;
  }

  function renderPostCard(post) {
    const author = USERS[post.author];
    const liked = state.liked.has(post.id);
    return `
      <article class="post" data-action="openPost" data-post="${post.id}" role="button" tabindex="0" aria-label="Open post: ${esc(post.title)}">
        <div class="post-top">
          ${avatar(post.author, 40)}
          <div class="post-who">
            <div class="post-name">
              ${esc(author.name)}
              ${author.role ? `<span class="role-badge">${esc(author.role)}</span>` : ""}
            </div>
            <div class="post-meta">@${esc(author.name.toLowerCase().replace(/[^a-z]/g, ""))} · ${esc(post.time)}</div>
          </div>
          ${post.pinned ? `<span class="pin-badge">${I.pin} Pinned</span>` : ""}
        </div>

        <h3 class="post-title">${esc(post.title)}</h3>
        <p class="post-text">${esc(post.body)}</p>

        ${post.media ? renderMedia(post.media[0]) : ""}
        ${post.poll ? renderPoll(post) : ""}

        <div class="post-actions">
          <button class="act ${liked ? "liked" : ""}" type="button" data-action="like" data-post="${post.id}">
            ${I.heart}<span>${post.likes + (liked ? 1 : 0)}</span>
          </button>
          <button class="act" type="button" data-action="openPost" data-post="${post.id}">
            ${I.message}<span>${post.comments + (state.userComments[post.id]?.length || 0)}</span>
          </button>
          <button class="act spacer" type="button" data-action="share" aria-label="Share post">${I.share}</button>
        </div>
      </article>`;
  }

  function renderMedia(media) {
    return `<div class="post-media" style="background:${media.grad}">${media.emoji || ""}${
      media.tag ? `<span class="media-tag">${esc(media.tag)}</span>` : ""
    }</div>`;
  }

  function renderPoll(post) {
    const vote = state.votes[post.id];
    const hasVoted = vote !== undefined;
    const total = post.poll.options.reduce((sum, option) => sum + option.votes, 0) + (hasVoted ? 1 : 0);
    return `
      <div class="poll" data-poll="${post.id}">
        ${post.poll.options
          .map((option, index) => {
            const votes = option.votes + (vote === index ? 1 : 0);
            const pct = total ? Math.round((votes / total) * 100) : 0;
            return `
              <button class="poll-option ${vote === index ? "voted" : ""}" type="button"
                data-action="vote" data-post="${post.id}" data-option="${index}" ${hasVoted ? "disabled" : ""}>
                <span class="bar" style="width:${hasVoted ? pct : 0}%"></span>
                <span class="poll-label">${esc(option.label)}</span>
                ${hasVoted ? `<span class="poll-pct">${pct}%</span>` : ""}
                <span class="poll-check"></span>
              </button>`;
          })
          .join("")}
        <div class="poll-foot">
          <span>${total} votes${hasVoted ? " · you voted" : ""}</span>
          <span>${esc(post.poll.closes)}</span>
        </div>
      </div>`;
  }

  // ── Post detail ─────────────────────────────────────────────────────────
  function renderPost(id) {
    const post = postById(id);
    if (!post) return renderFeed();
    const author = USERS[post.author];
    const liked = state.liked.has(post.id);
    const replies = [...(post.replies || []), ...(state.userComments[post.id] || [])];

    return `
      <div class="screen post-detail">
        ${pageHead("Community", "Post", true)}
        <article class="detail-card">
          <div class="post-top" style="margin-bottom:0">
            ${avatar(post.author, 42)}
            <div class="post-who">
              <div class="post-name">
                ${esc(author.name)}
                ${author.role ? `<span class="role-badge">${esc(author.role)}</span>` : ""}
              </div>
              <div class="post-meta">@${esc(author.name.toLowerCase().replace(/[^a-z]/g, ""))} · ${esc(post.time)}</div>
            </div>
            ${post.pinned ? `<span class="pin-badge">${I.pin} Pinned</span>` : ""}
          </div>
          <h2 class="post-title" style="font-size:20px;margin-top:14px">${esc(post.title)}</h2>
          <div class="detail-body">${esc(post.body)}</div>
          ${post.media ? `<div class="post-media detail-media" style="background:${post.media[0].grad}">${post.media[0].emoji || ""}</div>` : ""}
          ${post.poll ? renderPoll(post) : ""}
          <div class="post-actions">
            <button class="act ${liked ? "liked" : ""}" type="button" data-action="like" data-post="${post.id}">
              ${I.heart}<span>${post.likes + (liked ? 1 : 0)}</span>
            </button>
            <button class="act" type="button" data-action="focusComment">
              ${I.message}<span>${replies.length}</span>
            </button>
            <button class="act spacer" type="button" data-action="share" aria-label="Share post">${I.share}</button>
          </div>
        </article>

        <div class="section-label">Comments <span>${replies.length} replies</span></div>

        <div id="comments">
          ${replies.map((reply, index) => renderComment(reply, index)).join("")}
          ${
            replies.length === 0
              ? `<p style="font-size:12px;color:var(--muted);padding:8px 2px">No comments yet — start the conversation.</p>`
              : ""
          }
        </div>

        <form class="composer" id="comment-form" autocomplete="off">
          <input id="comment-input" type="text" maxlength="240" placeholder="Add a comment…" aria-label="Add a comment" />
          <button type="submit" aria-label="Send comment">${I.send}</button>
        </form>
      </div>`;
  }

  function renderComment(reply, index) {
    const user = USERS[reply.author] || { name: reply.author, hue: 220 };
    const key = `${reply.postId || ""}:${reply.author || "me"}:${index}`;
    const liked = state.likedComments.has(key);
    return `
      <div class="comment">
        ${avatar(reply.author || "priya", 30)}
        <div class="c-body">
          <div class="c-top">
            <span class="c-name">${esc(user.name)}</span>
            <span class="c-time">${esc(reply.time || "now")}</span>
          </div>
          <p class="c-text">${esc(reply.text)}</p>
        </div>
        <button class="c-like ${liked ? "liked" : ""}" type="button" data-action="likeComment" data-key="${esc(key)}" aria-label="Like comment">
          ${I.heart}
        </button>
      </div>`;
  }

  // ── Classroom ───────────────────────────────────────────────────────────
  function renderClassroom() {
    const level = userLevel();
    const lessonsDone = state.completed.size;
    return `
      <div class="screen">
        ${pageHead("Classroom", "Level up your craft", false)}
        <div class="hero-card">
          <div class="hc-top">
            <div>
              <div class="hc-eyebrow">${esc(USERS.priya.tier)} member</div>
              <h3>${lessonsDone} lessons in motion</h3>
              <p>Complete lessons to earn points and unlock higher-level content.</p>
            </div>
            <span class="hc-icon">${I.book}</span>
          </div>
          <div class="hc-tags">
            <span class="tag">${I.star} Level ${level.level} · ${level.name}</span>
            <span class="tag amber">${state.points.toLocaleString()} points</span>
            <span class="tag green">${I.flame} ${USERS.priya.streak}-day streak</span>
          </div>
        </div>

        <div class="row-head"><h3>Continue learning</h3><span>2 in progress</span></div>
        ${COURSES.map((course) => {
          const progress = courseProgress(course);
          return `
            <button class="course-card" type="button" data-action="openCourse" data-course="${course.id}">
              <div class="course-thumb" style="background:${course.thumb}">
                <span class="thumb-badge">${esc(course.tag)}</span>
                ${course.emoji}
              </div>
              <div class="course-body">
                <h4>${esc(course.title)}</h4>
                <p>${progress.done}/${progress.total} lessons · ${progress.pct}%</p>
                <div class="progress ${progress.pct === 100 ? "green" : ""}"><i style="width:${progress.pct}%"></i></div>
                <div class="progress-meta"><span>Level ${course.level} access</span><span>${esc(course.tier)}</span></div>
              </div>
            </button>`;
        }).join("")}

        <div class="row-head" style="margin-top:20px"><h3>All courses</h3><span>${COURSES.length} courses</span></div>
        <div class="points-help">
          ${I.zap} Lessons earn <strong style="color:#fbbf24">+${POINTS.lesson} points</strong>. Levels unlock courses, events and badges across the community.
        </div>
      </div>`;
  }

  function renderCourse(courseId) {
    const course = courseById(courseId);
    if (!course) return renderClassroom();
    const progress = courseProgress(course);
    let index = 0;
    return `
      <div class="screen">
        ${pageHead("Classroom", course.title, true)}
        <div class="course-hero" style="background:${course.thumb}">${course.emoji}</div>
        <div class="course-head">
          <h2>${esc(course.title)}</h2>
          <div class="course-meta">
            <span class="tag">${I.star} Level ${course.level}+</span>
            <span class="tag amber">${esc(course.tier)}</span>
            <span class="tag green">${progress.done}/${progress.total} done</span>
          </div>
          <p>${esc(course.description)}</p>
          <div class="progress ${progress.pct === 100 ? "green" : ""}" style="margin-top:14px"><i style="width:${progress.pct}%"></i></div>
        </div>

        ${course.modules
          .map((module) => {
            const moduleHtml = `
              <div class="module">
                <div class="module-head"><h4>${esc(module.title)}</h4><span style="font-size:10px;color:var(--muted)">${module.lessons.length} lessons</span></div>
                ${module.lessons
                  .map((lesson) => {
                    const currentIndex = index++;
                    const done = state.completed.has(lessonKey(course.id, currentIndex));
                    return `
                      <button class="lesson ${done ? "done" : ""}" type="button"
                        data-action="openLesson" data-course="${course.id}" data-index="${currentIndex}">
                        <span class="l-icon">${done ? I.check : I.playCircle}</span>
                        <span class="l-body">
                          <span class="l-title">${esc(lesson.title)}</span>
                          <span class="l-meta">
                            ${lesson.free ? `<span class="l-free">Free preview</span>` : ""}
                            ${lesson.attachment ? "<span>Resource included</span>" : ""}
                          </span>
                        </span>
                        <span class="l-dur">${esc(lesson.duration)}</span>
                      </button>`;
                  })
                  .join("")}
              </div>`;
            return moduleHtml;
          })
          .join("")}
      </div>`;
  }

  function lessonAt(courseId, index) {
    const course = courseById(courseId);
    if (!course) return null;
    let cursor = 0;
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (cursor === index) return { lesson, module };
        cursor++;
      }
    }
    return null;
  }

  function renderLesson(courseId, index) {
    const course = courseById(courseId);
    const entry = lessonAt(courseId, index);
    if (!course || !entry) return renderClassroom();
    const { lesson, module } = entry;
    const done = state.completed.has(lessonKey(courseId, index));
    const total = courseLessons(course).length;

    return `
      <div class="screen">
        ${pageHead(module.title, course.title, true)}
        <div class="lesson-player" id="lesson-player">
          <div class="lp-bg" style="background:${course.thumb}"></div>
          <button class="lp-play" type="button" data-action="playLesson" aria-label="Play lesson">${I.play}</button>
          <div class="lp-bar"><i></i></div>
          <span class="lp-time">${esc(lesson.duration)}</span>
        </div>
        <div class="lesson-body">
          <h2>${esc(lesson.title)}</h2>
          <div class="lesson-meta">
            <span class="tag">Lesson ${index + 1} of ${total}</span>
            ${done ? `<span class="tag green">${I.check} Completed</span>` : `<span class="tag amber">${I.zap} +${POINTS.lesson} points</span>`}
          </div>
          <p>${esc(lesson.desc)}</p>

          ${
            lesson.attachment
              ? `<button class="attachment" type="button" data-action="download" data-name="${esc(lesson.attachment)}">
                  <span class="a-icon">${I.book}</span>
                  <span class="a-body"><b>${esc(lesson.attachment)}</b><small>Downloadable resource · ${esc(lesson.size || "PDF")}</small></span>
                  ${I.download}
                </button>`
              : ""
          }

          <button class="btn-app ${done ? "done" : ""}" type="button" data-action="completeLesson"
            data-course="${courseId}" data-index="${index}" ${done ? "disabled" : ""}>
            ${done ? `${I.check} Lesson completed` : "Mark lesson complete"}
          </button>
          <button class="btn-app ghost" type="button" data-action="nextLesson" data-course="${courseId}" data-index="${index}">
            Next lesson ${I.chevron}
          </button>
        </div>
      </div>`;
  }

  // ── Events ──────────────────────────────────────────────────────────────
  function renderEvents() {
    return `
      <div class="screen">
        ${pageHead("Events", "Show up live", false)}
        <div class="segmented">
          <button class="segment active" type="button" data-action="noop">Upcoming</button>
          <button class="segment" type="button" data-action="pastEvents">Past</button>
        </div>

        ${state.events.map(renderEventCard).join("")}

        <div class="event-note">
          ${I.shield} Meeting links only unlock after you RSVP. Times are shown in your local timezone — Momentum handles the conversion.
        </div>
      </div>`;
  }

  function renderEventCard(event) {
    const going = state.rsvps.has(event.id);
    const count = event.going + (going ? 1 : 0);
    const date = event.startsAt;
    return `
      <article class="event">
        <div class="event-date">
          <span class="e-month">${date.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}</span>
          <span class="e-day">${date.getDate()}</span>
          <span class="e-wday">${date.toLocaleDateString("en-US", { weekday: "short" })}</span>
        </div>
        <div class="event-main">
          <div class="event-title-row">
            <h3 class="event-title">${esc(event.title)}</h3>
            <span class="status-badge ${going ? "" : "locked"}">${going ? "Going" : `L${event.level}+`}</span>
          </div>
          <div class="event-when">${I.clock} ${esc(fmtWhen(date))}</div>
          <div class="event-people">${I.users} ${count} going${event.tier ? ` · <span style="color:#fbbf24">${esc(event.tier)}</span>` : ""}</div>
          <div class="event-host">${avatar(event.host, 22)} Hosted by ${esc(USERS[event.host].name)}</div>
          <div class="event-foot">
            <button class="rsvp-btn ${going ? "going" : ""}" type="button" data-action="rsvp" data-event="${event.id}">
              ${going ? "You're going ✓" : "RSVP · +5 points"}
            </button>
            ${going ? `<button class="join-btn" type="button" data-action="join" data-event="${event.id}">Join ${esc(event.location)}</button>` : ""}
          </div>
        </div>
      </article>`;
  }

  // ── Leaderboard ─────────────────────────────────────────────────────────
  function renderLeaderboard() {
    const me = state.points - 3120;
    const base = LEADERBOARD[state.league];
    const rows = Object.keys(base)
      .map((key) => ({
        key,
        points: base[key] + (key === "priya" ? me : 0),
      }))
      .sort((a, b) => b.points - a.points)
      .map((row, index) => ({ ...row, rank: index + 1, ...USERS[row.key] }));

    const podiumOrder = rows.length >= 3 ? [rows[1], rows[0], rows[2]] : rows;
    const meRow = rows.find((row) => row.key === "priya");
    const leaderPoints = rows[0]?.points || 1;

    return `
      <div class="screen">
        ${pageHead("Leaderboard", "Community legends", false)}
        <div class="segmented three" style="grid-template-columns:repeat(3,1fr)">
          ${[
            ["7d", "7 days"],
            ["30d", "30 days"],
            ["all", "All time"],
          ]
            .map(
              ([value, label]) =>
                `<button class="segment ${state.league === value ? "active" : ""}" type="button" data-action="league" data-league="${value}">${label}</button>`
            )
            .join("")}
        </div>

        <div class="you-card">
          <div class="yc-top">
            ${avatar("priya", 38, "ring")}
            <div class="yc-name">Your position<span class="yc-sub">Rank #${meRow.rank} of ${rows.length} · ${meRow.points.toLocaleString()} pts this period</span></div>
            <div class="yc-rank">#${meRow.rank}</div>
          </div>
          <div class="progress"><i style="width:${Math.round((meRow.points / leaderPoints) * 100)}%"></i></div>
        </div>

        <div class="podium">
          ${podiumOrder
            .map((row) => {
              const place = rows.length >= 3 ? ([2, 1, 3][podiumOrder.indexOf(row)] || row.rank) : row.rank;
              return `
                <div class="podium-card ${place === 1 ? "first" : ""}">
                  ${place === 1 ? `<span class="crown">👑</span>` : ""}
                  <span class="p-place">${place}</span>
                  ${avatar(row.key, place === 1 ? 54 : 46)}
                  <span class="p-name">${esc(row.name.split(" ")[0])}</span>
                  <span class="p-pts">${row.points.toLocaleString()} pts</span>
                </div>`;
            })
            .join("")}
        </div>

        ${rows
          .slice(3)
          .map(
            (row) => `
            <div class="rank-row ${row.key === "priya" ? "me" : ""}">
              <span class="rank-num">${row.rank}</span>
              ${avatar(row.key, 32)}
              <div class="rank-body">
                <div class="rank-name">${esc(row.name)}${row.key === "priya" ? `<span class="role-badge primary">You</span>` : ""}</div>
                <div class="rank-meta">L${row.level} · ${esc(LEVELS[row.level - 1]?.name || "")} · 🔥 ${row.streak}</div>
              </div>
              <div class="rank-pts">${row.points.toLocaleString()}<small>pts</small></div>
            </div>`
          )
          .join("")}

        <div class="points-help">
          ${I.zap} <strong style="color:#e2e8f0">Posts +${POINTS.post}</strong> · comments +${POINTS.comment} · lessons +${POINTS.lesson} · RSVPs +${POINTS.rsvp}. Period boards reset; the all-time board never does.
        </div>
      </div>`;
  }

  // ── Profile ─────────────────────────────────────────────────────────────
  function renderProfile() {
    const level = userLevel();
    const next = LEVELS.find((entry) => entry.min > state.points) || null;
    const pct = next ? Math.round(((state.points - level.min) / (next.min - level.min)) * 100) : 100;
    const lessons = state.completed.size;

    return `
      <div class="screen">
        ${pageHead("Profile", "Your corner", false)}
        <div class="profile-top">
          ${avatar("priya", 82, "ring")}
          <h2>Priya Nair</h2>
          <span class="handle">@priyanair</span>
          <p class="bio">Design educator. Building a 1,000-member design studio. Ask me about cohort pricing.</p>
          <div class="profile-tags">
            <span class="tag amber">${I.crown} Inner Circle</span>
            <span class="tag">${I.star} L${level.level} ${esc(level.name)}</span>
            <span class="tag green">${I.flame} ${USERS.priya.streak}-day streak</span>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat"><b>${state.points.toLocaleString()}</b><span>Points</span></div>
          <div class="stat"><b>${lessons}</b><span>Lessons</span></div>
          <div class="stat"><b>14</b><span>Posts</span></div>
        </div>

        <div class="level-card">
          <div class="lc-top">
            <span class="lc-title">Level ${level.level} · ${esc(level.name)}</span>
            <span class="lc-pts">${state.points.toLocaleString()} pts</span>
          </div>
          <div class="progress"><i style="width:${clamp(pct, 2, 100)}%"></i></div>
          <div class="lc-sub">
            <span>${next ? `${(next.min - state.points).toLocaleString()} pts to ${next.name}` : "Top level reached"}</span>
            <span>${next ? `L${next.level}` : "★"}</span>
          </div>
        </div>

        <div class="member-card">
          <div class="mc-top">
            <div>
              <div class="mc-label">Membership</div>
              <h4>Inner Circle</h4>
              <p>$99/month · renews Dec 18</p>
            </div>
            <span class="tag amber">Active</span>
          </div>
          <div class="mc-action">
            <button class="btn-app" type="button" data-action="manage">Manage membership</button>
          </div>
        </div>

        <div class="menu">
          <button class="menu-row" type="button" data-action="editProfile"><span class="m-icon">${I.pencil}</span>Edit profile<span class="m-arrow">${I.chevron}</span></button>
          <button class="menu-row" type="button" data-action="notifications"><span class="m-icon">${I.bell}</span>Notification settings<span class="m-arrow">${I.chevron}</span></button>
          <button class="menu-row" type="button" data-action="membership"><span class="m-icon">${I.crown}</span>Membership &amp; billing<span class="m-arrow">${I.chevron}</span></button>
          <button class="menu-row" type="button" data-action="help"><span class="m-icon">${I.help}</span>Help &amp; support<span class="m-arrow">${I.chevron}</span></button>
          <button class="menu-row danger" type="button" data-action="signout"><span class="m-icon">${I.logout}</span>Sign out</button>
        </div>
        <p class="signout-note">Demo account · data resets when you reload</p>
      </div>`;
  }

  // ── Branding ────────────────────────────────────────────────────────────
  function applyBrand() {
    const theme = THEMES[state.brand];
    phone.style.setProperty("--p", theme.p);
    phone.style.setProperty("--p-2", theme.p2);
    phone.style.setProperty("--p-soft", theme.soft);
    phone.style.setProperty("--p-line", theme.line);
    phone.style.setProperty("--bg", theme.bg);
    phone.style.setProperty("--surface", theme.surface);
    phone.style.setProperty("--accent", "#f59e0b");
    $$("[data-brand-name]").forEach((el) => (el.textContent = theme.name));
    $$("[data-brand-tagline]").forEach((el) => (el.textContent = theme.tagline));
    $$("[data-brand]").forEach((button) => {
      const active = button.dataset.brand === state.brand;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function setBrand(key) {
    if (!THEMES[key]) return;
    state.brand = key;
    applyBrand();
    showToast(`Rebranded to ${THEMES[key].name} · one config file`, "green");
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  function navigate(screen) {
    state.screen = screen;
    render();
  }

  function toggleLike(postId) {
    if (state.liked.has(postId)) state.liked.delete(postId);
    else state.liked.add(postId);
    render({ keepScroll: true });
  }

  function vote(postId, optionIndex) {
    if (state.votes[postId] !== undefined) return;
    state.votes[postId] = optionIndex;
    award(POINTS.poll, "Poll vote");
    render({ keepScroll: true });
  }

  function completeLesson(courseId, index, { silent = false } = {}) {
    const key = lessonKey(courseId, index);
    if (state.completed.has(key)) return false;
    state.completed.add(key);
    const course = courseById(courseId);
    const progress = courseProgress(course);
    if (!silent && progress.pct === 100) {
      state.points += POINTS.lesson;
      showToast(`${course.title} complete 🎉 · +${POINTS.lesson} points`, "green");
    } else {
      award(POINTS.lesson, "Lesson complete", { silent });
    }
    return true;
  }

  function toggleRsvp(eventId, { silent = false } = {}) {
    if (state.rsvps.has(eventId)) {
      state.rsvps.delete(eventId);
      showToast("RSVP cancelled");
    } else {
      state.rsvps.add(eventId);
      if (!state.rsvpAwarded.has(eventId)) {
        state.rsvpAwarded.add(eventId);
        award(POINTS.rsvp, "Event RSVP", { silent });
      } else {
        showToast("You're going");
      }
    }
    render({ keepScroll: true });
  }

  function addComment(postId, text) {
    const value = String(text || "").trim();
    if (!value) return false;
    if (!state.userComments[postId]) state.userComments[postId] = [];
    state.userComments[postId].push({ author: "priya", text: value, time: "now" });
    award(POINTS.comment, "Comment posted");
    render({ keepScroll: true });
    return true;
  }

  function handleAction(action, el) {
    switch (action) {
      case "tab":
        navigate({ name: el.dataset.tab });
        break;
      case "space": {
        const space = SPACES.find((entry) => entry.id === el.dataset.space);
        if (space?.locked) {
          showToast("Space locked · Inner Circle members only");
          return;
        }
        state.space = el.dataset.space;
        render();
        break;
      }
      case "openPost":
        navigate({ name: "post", id: el.dataset.post });
        break;
      case "like":
        toggleLike(el.dataset.post);
        break;
      case "likeComment": {
        const key = el.dataset.key;
        if (state.likedComments.has(key)) state.likedComments.delete(key);
        else state.likedComments.add(key);
        render({ keepScroll: true });
        break;
      }
      case "vote":
        vote(el.dataset.post, Number(el.dataset.option));
        break;
      case "focusComment":
        $("#comment-input")?.focus();
        break;
      case "share":
        showToast("Link copied to clipboard");
        break;
      case "notifications":
        showToast("3 new notifications · demo mode");
        break;
      case "back":
        navigate({ name: "feed" });
        break;
      case "openCourse":
        navigate({ name: "course", id: el.dataset.course });
        break;
      case "openLesson":
        navigate({ name: "lesson", courseId: el.dataset.course, index: Number(el.dataset.index) });
        break;
      case "completeLesson":
        completeLesson(el.dataset.course, Number(el.dataset.index));
        render({ keepScroll: true });
        break;
      case "nextLesson": {
        const index = Number(el.dataset.index) + 1;
        if (index >= courseLessons(courseById(el.dataset.course)).length) {
          showToast("Course finished — nice work 🎉", "green");
          return;
        }
        navigate({ name: "lesson", courseId: el.dataset.course, index });
        break;
      }
      case "playLesson": {
        const player = $("#lesson-player");
        player?.classList.add("playing");
        showToast("Playing preview · demo video");
        break;
      }
      case "download":
        showToast(`Downloading ${el.dataset.name}`);
        break;
      case "rsvp":
        toggleRsvp(el.dataset.event);
        break;
      case "join":
        showToast("Opening the meeting room…");
        break;
      case "pastEvents":
        showToast("2 replays available in the archive");
        break;
      case "league":
        state.league = el.dataset.league;
        render({ keepScroll: true });
        break;
      case "manage":
      case "membership":
        showToast("Mock billing — no card required");
        break;
      case "editProfile":
        showToast("Profile editing opens in the native app");
        break;
      case "help":
        showToast("support@momentum.example");
        break;
      case "signout":
        showToast("Signed out · demo mode");
        break;
      case "compose":
        showToast("Demo mode · posting is disabled");
        break;
      case "noop":
        break;
      default:
        break;
    }
  }

  // ── Event wiring ────────────────────────────────────────────────────────
  phone.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    if (state.tourToken) stopTour();
    handleAction(target.dataset.action, target);
  });

  phone.addEventListener("submit", (event) => {
    if (event.target.id !== "comment-form") return;
    event.preventDefault();
    const input = $("#comment-input");
    const postId = state.screen.id;
    if (addComment(postId, input?.value)) {
      const nextInput = $("#comment-input");
      if (nextInput) {
        nextInput.value = "";
        nextInput.focus();
      }
    }
  });

  phone.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest('.post[data-action="openPost"]');
    if (!card) return;
    event.preventDefault();
    navigate({ name: "post", id: card.dataset.post });
  });

  $("[data-demo-reset]")?.addEventListener("click", () => resetDemo(false));

  // ── Tour ────────────────────────────────────────────────────────────────
  const TOUR = [
    {
      title: "The member app",
      text: "Community feed, spaces and the daily pulse — this is where members land.",
      run() {
        state.space = "general";
        navigate({ name: "feed" });
      },
    },
    {
      title: "Vote in a poll",
      text: "Polls are live. Tap an option to vote, see results and earn points.",
      run() {
        navigate({ name: "feed" });
        vote("poll", 1);
        requestAnimationFrame(() => {
          const poll = $('[data-poll="poll"]');
          poll?.scrollIntoView({ block: "center", behavior: "smooth" });
        });
      },
    },
    {
      title: "Open a conversation",
      text: "Posts open into threaded comments, likes and rich media.",
      run() {
        navigate({ name: "post", id: "launch" });
      },
    },
    {
      title: "Add a comment",
      text: "Every reply earns points. Momentum rewards the members who show up.",
      run() {
        addComment("launch", "Saved. The 11-slide deck detail is the part nobody talks about.");
        navigate({ name: "post", id: "launch" });
      },
    },
    {
      title: "The classroom",
      text: "Courses are gated by level and tier, with progress that follows you.",
      run() {
        navigate({ name: "classroom" });
      },
    },
    {
      title: "Open a course",
      text: "Modules, lessons, resources and per-lesson completion.",
      run() {
        navigate({ name: "course", id: "launchpad" });
      },
    },
    {
      title: "Complete a lesson",
      text: "Mark it done and watch points, progress and levels update live.",
      run() {
        navigate({ name: "lesson", courseId: "launchpad", index: 6 });
        completeLesson("launchpad", 6);
        navigate({ name: "lesson", courseId: "launchpad", index: 6 });
      },
    },
    {
      title: "RSVP to a live event",
      text: "One tap secures a seat and reveals the meeting link.",
      run() {
        navigate({ name: "events" });
        toggleRsvp("qa");
        requestAnimationFrame(() => {
          $('[data-action="rsvp"][data-event="qa"]')?.scrollIntoView({ block: "center", behavior: "smooth" });
        });
      },
    },
    {
      title: "Leaderboards",
      text: "Points become status. Seven-day, 30-day and all-time boards.",
      run() {
        state.league = "7d";
        navigate({ name: "leaderboard" });
      },
    },
    {
      title: "Profile & membership",
      text: "Tier, level, streak and billing — all owned by the member.",
      run() {
        navigate({ name: "profile" });
      },
    },
  ];

  const setPlayState = (playing) => {
    if (!tourToggle) return;
    tourToggle.classList.toggle("is-playing", playing);
    tourToggle.innerHTML = playing
      ? `${I.close} Stop tour`
      : `${I.play} Play guided tour`;
  };

  async function startTour() {
    if (state.tourToken) {
      stopTour();
      return;
    }
    resetDemo(true);
    const token = Symbol("tour");
    state.tourToken = token;
    tourBar?.removeAttribute("hidden");
    tourStop?.removeAttribute("hidden");
    setPlayState(true);

    for (let index = 0; index < TOUR.length; index++) {
      if (state.tourToken !== token) return;
      const step = TOUR[index];
      if (tourStep) tourStep.textContent = index + 1;
      if (tourTitle) tourTitle.textContent = step.title;
      if (tourText) tourText.textContent = step.text;
      step.run();
      await sleep(index === 0 ? 2600 : 3400);
      if (state.tourToken !== token) return;
    }

    stopTour(true);
  }

  function stopTour(finished = false) {
    state.tourToken = null;
    setPlayState(false);
    if (tourStop) tourStop.hidden = true;
    if (tourStep) tourStep.textContent = "?";
    if (tourTitle) tourTitle.textContent = "Try it yourself";
    if (tourText)
      tourText.textContent = finished
        ? "That's the whole loop. Tap anything in the phone to explore."
        : "Tap around the app, or replay the tour any time.";
  }

  tourToggle?.addEventListener("click", startTour);
  tourStop?.addEventListener("click", () => stopTour(false));

  // ── Reset / external controls ───────────────────────────────────────────
  function resetDemo(silent) {
    state.screen = { name: "feed" };
    state.space = "general";
    state.liked = new Set();
    state.likedComments = new Set();
    state.votes = {};
    state.userComments = {};
    state.completed = new Set(initialCompleted());
    state.rsvps = new Set();
    state.rsvpAwarded = new Set();
    state.league = "7d";
    state.points = 3120;
    render();
    if (!silent) showToast("Demo reset · fresh session");
  }

  function tryAction(action, extra) {
    stopTour(false);
    switch (action) {
      case "poll":
        state.screen = { name: "feed" };
        state.space = "general";
        render();
        requestAnimationFrame(() => {
          const poll = $('[data-poll="poll"]');
          poll?.scrollIntoView({ block: "center", behavior: "smooth" });
          poll?.classList.add("pulse");
        });
        break;
      case "lesson":
        navigate({ name: "lesson", courseId: "launchpad", index: 6 });
        break;
      case "rsvp":
        navigate({ name: "events" });
        break;
      case "leaderboard":
        navigate({ name: "leaderboard" });
        break;
      case "brand":
        setBrand(extra);
        break;
      case "comments":
        navigate({ name: "post", id: "launch" });
        break;
      default:
        break;
    }
  }

  window.MomentumDemo = { try: tryAction, tour: startTour, reset: () => resetDemo(false) };

  $$("[data-demo-try]").forEach((button) => {
    button.addEventListener("click", () => tryAction(button.dataset.demoTry, button.dataset.demoBrand));
  });

  $$("[data-brand]").forEach((button) => {
    button.addEventListener("click", () => setBrand(button.dataset.brand));
  });

  // ── Boot ────────────────────────────────────────────────────────────────
  $$("[data-tab-icon]").forEach((el) => {
    el.innerHTML = I[el.dataset.tabIcon] || "";
  });

  applyBrand();
  render();
  stopTour(false);
})();
