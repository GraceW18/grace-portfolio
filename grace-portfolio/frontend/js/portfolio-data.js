// Saved public project records and demo excerpts for API outages.
const portfolioData = {
  "projects": [
    {
      "id": 20,
      "presentation": {"label": "Health tech · Android", "puzzle": 0, "topics": "Apps"},
      "featured": false,
      "title": "ITER",
      "summary": "A precision-medicine platform that turns one-minute daily check-ins into clear, AI-assisted health insights that help patients, doctors, and trusted supporters to understand medication response.",
      "problem": "Patients often struggle to track daily side effects, mood changes, physical well-being, and medication adherence consistently between medical appointments, leading to fragmented communication with doctors and a lack of support from family or caregivers",
      "role": "Implemented ElevenLabs API for AI voice chat feature",
      "tech_stack": "Kotlin, Jetpack Compose, Android SDK, Gradle",
      "results": "Built a fully functional Android prototype featuring 19 comprehensive daily check-in questions, interactive progress tracking logic, and dedicated patient, supporter, and clinician flows.",
      "tradeoffs": "Used an in-memory sample data model with no persistent backend for the demo version to prioritize rapid UI scaffolding and flow testing within the hackathon timeframe.",
      "challenge": "Structuring a multi-role mobile architecture (patients, doctors, supporters) with dynamic daily surveys and progress logic entirely within a stateless Jetpack Compose client prototype.",
      "type_label": "HealthTech / Mobile App - HackGT 13 2026",
      "accent": "indigo",
      "links": [
        {
          "url": "https://github.com/marikapescosolido-su/ITER_HackGT2026",
          "label": "GitHub"
        }
      ],
      "images": [
        "/api/projects/images/20/1ecd2032-669d-462a-9d80-8e06f199ab3a.jpg",
        "/api/projects/images/20/ab958853-04b5-4654-ae6c-2af84edfc8b7.jpg"
      ],
      "display_order": 0,
      "created_at": "2026-10-07T01:28:50.454Z",
      "tags": []
    },
    {
      "id": 7,
      "presentation": {"projectDate": "2026-09-08", "label": "Full-stack · Django", "puzzle": 1, "topics": "Apps"},
      "featured": false,
      "title": "GT Movies Store",
      "summary": "A Django-based movie e-commerce platform where users browse, review, and purchase movies, deployed live on PythonAnywhere.",
      "problem": "Built as a coursework project to apply full-stack web development fundamentals, like user authentication, relational data modeling, CRUD operations, and cloud deployment.",
      "role": "Process Description: I worked through this project independently and first built it strictly using the course textbook, testing each feature locally before continuing. Then I worked on the user story for reporting a review (which was not covered in the textbook), and I built a new Report model (model -> migration -> view -> URL -> admin -> template). I worked through any tradeoffs thoroughly, and debugging was iterative.",
      "tech_stack": "Python, Django, SQLite, Bootstrap, HTML/CSS, Git, PythonAnywhere",
      "results": "GT Movies Store Description:\nThe app is organized around 4 Django apps (home, movies, accounts, and cart). These map to a group of user stories -\n1. Browsing & discovery (movies): users can view the full movie catalog on the website, search by the title, and see the individual movie's details, including reviews.\n2. Registration + Login (accounts): users have secure access to their own cart, reviews, and order history\n3. Shopping (cart): users can add movies to a cart, view its contents and cost, and clear all items in their cart\n4. Reviews (movies): logged-in users can write, edit, and delete their own reviews on any movie, and everyone can read all reviews on a movie's page, logged-in users can also report inappropriate reviews",
      "tradeoffs": "Chose SQLite over MySQL for production deployment after determining that MySQL wasn't available on the free hosting tier.",
      "challenge": "Diagnosed and fixed a chain of deployment issues, a malformed Bootstrap collapse ID, and production database misconfiguration",
      "type_label": "Full-Stack Web App -Django",
      "accent": "teal",
      "links": [
        {
          "url": "https://gwang426.pythonanywhere.com/",
          "label": "Project"
        },
        {
          "url": "https://gtvault-my.sharepoint.com/personal/gwang426_gatech_edu/_layouts/15/stream.aspx?id=%2Fpersonal%2Fgwang426%5Fgatech%5Fedu%2FDocuments%2FRecordings%2FProject%201%2FProject%201%20%2D%20Django%20GT%20Movies%20Store%2D20260910%5F101436%2DMeeting%20Recording%2Emp4&nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJTdHJlYW1XZWJBcHAiLCJyZWZlcnJhbFZpZXciOiJTaGFyZURpYWxvZy1MaW5rIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXcifX0&ga=1&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E93c3dd0f%2D8a8b%2D4122%2D92f5%2Decd94c6c8d52",
          "label": "Demo"
        }
      ],
      "images": [
        "/api/projects/images/7/bb3a5ca0-2c8d-4d7a-9a90-ff0153a13649.png"
      ],
      "display_order": 0,
      "created_at": "2026-09-09T12:42:11.040Z",
      "tags": []
    },
    {
      "id": 14,
      "presentation": {"label": "AI · Google", "puzzle": 2, "topics": "AI", "homeLabel": "Google · AI engineering", "homeSummary": "I shipped three agents for activities, dining and itinerary planning, with memory that keeps travel preferences across sessions.", "art": "0", "flow": "Travel preferences → Activities agent / Dining agent → Itinerary agent"},
      "featured": true,
      "title": "Multi-Agent AI Travel Planner",
      "summary": "A conversational travel planner that builds personalized, memory-aware itineraries end-to-end.",
      "problem": "Trip planning is a hassle when going through a dozen tabs and manual research. Travelers need\r\n    one assistant that remembers preferences across a whole conversation and turns them into a real\r\n    itinerary.",
      "role": "Sprinternship AI / Backend engineer on a cross-functional Google team. Shipped the activities, dining, \r\n    and itinerary generation modules end-to-end, including agent-to-agent handoffs and memory persistence.",
      "tech_stack": "Python, Google ADK, Vertex AI, BigQuery, A2UI",
      "results": "Shipped 3 production agent modules across a 6-person cross-functional team during the Sprinternship.",
      "tradeoffs": "Choose multi-agent orchestration over a single monolithic prompt for modularity and easier debugging,\r\n    at the cost of added latency from inter-agent handoffs.",
      "challenge": "Getting agent memory to persist reliably across turns without blowing up context windows or losing user preferences mid-conversation.",
      "type_label": "AI / Backend - Google",
      "accent": "indigo",
      "links": {
        "label": "Google - Private Project"
      },
      "images": [],
      "display_order": 1,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    },
    {
      "id": 15,
      "presentation": {"label": "Research · Georgia Tech", "puzzle": 3, "topics": "Research, Systems", "homeLabel": "Georgia Tech · Research", "homeSummary": "I rewrote CP-ALS to work on nonzero entries. Reconstruction error stayed below 10% in tests on 20 × 20 × 20 rank-3 tensors.", "art": "1"},
      "featured": false,
      "title": "Sparse Tensor Benchmark Suite",
      "summary": "Extended an open-source Python benchmark suite for CP-ALS decomposition on sparse 3rd-order tensors.",
      "problem": "Existing CP-ALS benchmarks assumed dense tensors, so runtime scaled with total tensor size instead of actual data volume — unusable for the sparse, high-dimensional data common in real research.",
      "role": "Research assistant in Dr. Ahrens' lab. Rewrote core decomposition routines to operate on sparse representations and built the verification test suite.",
      "tech_stack": "Python, NumPy, pytest, Sparse Arrays",
      "results": "<10% reconstruction error on 20×20×20 rank-3 tensors + cut complexity from O(I·J·K·R) to O(nnz·R)",
      "tradeoffs": "Optimized for asymptotic complexity over raw constant-factor speed, since the target workloads were large and very sparse.",
      "challenge": "Correctly handling edge cases where sparsity patterns caused rank-deficient intermediate matrices during ALS updates.",
      "type_label": "Research / Systems · Georgia Tech",
      "accent": "teal",
      "links": [
        {
          "url": "https://github.com/SparseArrayProgrammingSuite/SparseArrayProgrammingSuite",
          "label": "GitHub"
        }
      ],
      "images": [],
      "display_order": 2,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    },
    {
      "id": 16,
      "presentation": {"label": "Systems · Java", "puzzle": 4, "topics": "Systems"},
      "featured": false,
      "title": "NoSQL Database Engine",
      "summary": "A custom Java NoSQL engine modeled after Amazon DynamoDB, built from the data structures up.",
      "problem": "Coursework challenge: implement the core primitives (hashing, ordered range queries, eviction) that make a NoSQL key-value store viable at scale, without relying on a library.",
      "role": "Sole implementer. Built the linear-probing HashMap, AVL TreeMap, and LRU-partitioned database layer from scratch.",
      "tech_stack": "Java, HashMap, AVL Tree, LRU Cache",
      "results": "Achieved O(log n + k) range queries via the AVL TreeMap implementation.",
      "tradeoffs": "Chose AVL trees over Red-Black trees for stricter balance guarantees on range-query-heavy workloads, accepting slightly more rotations on insert.",
      "challenge": "Implementing LRU eviction correctly across database partitions without introducing race conditions between eviction and lookup.",
      "type_label": "Systems / Data Structures",
      "accent": "indigo",
      "links": {
        "label": "Georgia Tech - Private Project"
      },
      "images": [],
      "display_order": 3,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    },
    {
      "id": 17,
      "presentation": {"label": "Hardware · MedTech Hack", "puzzle": 5, "topics": "Hardware", "homeLabel": "MedTech Hack · Hardware", "homeSummary": "In 36 hours, I built the Flask backend and live sensor dashboard for a TMJ wearable. Our team placed fifth.", "art": "2"},
      "featured": false,
      "title": "Vibroacoustic Therapy Device",
      "summary": "A low-cost wearable delivering vibroacoustic therapy for TMJ disorder.",
      "problem": "Clinical TMJ therapy devices cost thousands of dollars, putting them out of reach for most of the 11–12 million people in the U.S. with the disorder.",
      "role": "Built the Python/Flask backend ingesting real-time IoT sensor data and the Chart.js biometric dashboard for tracking 30-day treatment cycles.",
      "tech_stack": "Python, Flask, Chart.js, Arduino, IoT",
      "results": "~90% cost reduction versus clinical devices; placed 5th at MedTech Hack.",
      "tradeoffs": "Prioritized shipping a working end-to-end demo in 36 hours over sensor precision, using consumer-grade Arduino hardware instead of medical-grade sensors.",
      "challenge": "Getting reliable real-time sensor data over a shaky hackathon WiFi connection into the Flask backend without dropping readings.",
      "type_label": "IoT / Hardware · MedTech Hack (5th)",
      "accent": "teal",
      "links": {
        "url": "https://github.com/GraceW18/vibroacoustic-therapy-device",
        "label": "GitHub"
      },
      "images": [],
      "display_order": 4,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    },
    {
      "id": 18,
      "presentation": {"label": "Web app · AI", "puzzle": 6, "topics": "Apps, AI"},
      "featured": false,
      "title": "Prospera",
      "summary": "A web app providing personalized investing suggestions paired with an AI budgeting chatbot for first-time investors.",
      "problem": "First-time investors are often intimidated by financial jargon and don't know where to start — they need plain-language guidance tied to their actual funds and goals.",
      "role": "Built the Gemini-powered chatbot (\"Penny\") and integrated it with the personalized suggestion engine.",
      "tech_stack": "HTML/JS, Gemini API, Finance",
      "results": "Delivered a working budgeting chatbot integrated end-to-end with personalized investment suggestions.",
      "tradeoffs": "Used a general-purpose LLM (Gemini) for financial guidance rather than a rules-based engine, trading determinism for more natural, personalized conversations.",
      "challenge": "Keeping chatbot responses financially responsible and non-prescriptive while still feeling personalized and useful.",
      "type_label": "Web App / AI",
      "accent": "indigo",
      "links": {
        "url": "https://github.com/etumanova/prospera",
        "label": "GitHub"
      },
      "images": [],
      "display_order": 5,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    },
    {
      "id": 19,
      "presentation": {"label": "Research · Policy", "puzzle": 7, "topics": "Research"},
      "featured": false,
      "title": "AI Disinformation Policy Memo",
      "summary": "A peer-reviewed policy memo on AI-enhanced disinformation threats to critical infrastructure.",
      "problem": "AI is lowering the cost of producing convincing disinformation targeting CISA-defined critical infrastructure, and federal policy hasn't kept pace with the threat.",
      "role": "Sole author. Researched 30+ sources, built 5 case studies, and authored 3 evidence-based federal intervention proposals.",
      "tech_stack": "Policy Analysis, AI Ethics, Cybersecurity",
      "results": "Accepted to the Journal of Science Policy & Governance (JSPG) Winter issue.",
      "tradeoffs": "Focused on 3 targeted federal interventions rather than a broad policy overhaul, prioritizing proposals that were actionable within existing agency authority.",
      "challenge": "Synthesizing 30+ technical and policy sources into intervention proposals that were both evidence-based and politically feasible.",
      "type_label": "Policy / Writing · Published",
      "accent": "teal",
      "links": {
        "url": "https://www.sciencepolicyjournal.org/article_1038126_jspg280107.html",
        "label": "Publication"
      },
      "images": [],
      "display_order": 6,
      "created_at": "2026-09-10T13:50:52.411Z",
      "tags": []
    }
  ],
  "posts": [
    {
      "title": "What I learned building multi-agent AI systems at Google",
      "date": "Jul 2026",
      "tag": "ai",
      "excerpt": "Shipping a real product with ADK and Vertex AI taught me the difference between a demo that impresses and an architecture that holds. Agent memory is harder than anyone makes it sound, and the gap between prototype and production is where most ideas go to die.",
      "tags": [
        {
          "name": "ai"
        }
      ]
    },
    {
      "title": "Why CS students should care about tech policy",
      "date": "Apr 2026",
      "tag": "policy",
      "excerpt": "We spend four years learning to build systems. We spend almost no time thinking about who decides what those systems are allowed to do — or who gets hurt when they fail. That gap is not accidental, and it's not someone else's problem to fix.",
      "tags": [
        {
          "name": "policy"
        }
      ]
    },
    {
      "title": "Sparse tensors, benchmarks, and why research is humbling",
      "date": "Dec 2025",
      "tag": "research",
      "excerpt": "I spent a semester making things go faster by making them smaller. What CP-ALS decomposition on sparse 3rd-order tensors actually means, why benchmarks matter more than I expected, and what I learned from Dr. Ahrens' lab about the difference between \"it works\" and \"it's correct.\"",
      "tags": [
        {
          "name": "research"
        }
      ]
    },
    {
      "title": "Building a medical device in 36 hours: MedTech Hack recap",
      "date": "Sep 2025",
      "tag": "hardware",
      "excerpt": "11–12 million people in the U.S. have TMJ disorder. Existing devices cost thousands. We wanted to close that gap in a weekend. Spoiler: 5th place, one Flask backend held together by willpower, and a lot of things I'd do differently next time.",
      "tags": [
        {
          "name": "hardware"
        }
      ]
    }
  ],
  "reviews": [
    {
      "title": "Weapons of Math Destruction",
      "author": "Cathy O'Neil",
      "type": "book",
      "accent": "indigo",
      "genre": "AI, Nonfiction",
      "rating": "★★★★★",
      "status": "Essential",
      "review": "A sobering account of how opaque, large-scale algorithms perpetuate inequality in hiring, lending, and criminal justice. Changed how I think about what \"optimization\" actually means when real people are on the other end.",
      "tags": [
        {
          "name": "AI"
        },
        {
          "name": "Nonfiction"
        }
      ]
    },
    {
      "title": "The Alignment Problem",
      "author": "Brian Christian",
      "type": "book",
      "accent": "teal",
      "genre": "AI, Nonfiction",
      "rating": "★★★★★",
      "status": "Rereading",
      "review": "Dense but honest. The most grounded account of where AI safety research actually stands — not doomsday narrative or dismissal, but a genuine engineering and philosophical problem with no clean answers yet.",
      "tags": [
        {
          "name": "AI"
        },
        {
          "name": "Nonfiction"
        }
      ]
    },
    {
      "title": "Attention Is All You Need",
      "author": "Vaswani et al., 2017",
      "type": "paper",
      "accent": "indigo",
      "genre": "AI",
      "rating": "★★★★★",
      "status": "Read twice",
      "review": "The transformer paper. First read it in a course and understood maybe 60%. After building with Vertex AI and debugging multi-agent systems, re-reading it was a completely different experience.",
      "tags": [
        {
          "name": "AI"
        }
      ]
    },
    {
      "title": "A Mind at Play",
      "author": "Jimmy Soni & Rob Goodman",
      "type": "book",
      "accent": "amber",
      "genre": "Biography, Nonfiction",
      "rating": "★★★★☆",
      "status": "Delightful",
      "review": "Biography of Claude Shannon. Made me fall in love with information theory — and with the idea that playful, curious tinkering is a legitimate form of intellectual rigor.",
      "tags": [
        {
          "name": "Biography"
        },
        {
          "name": "Nonfiction"
        }
      ]
    }
  ]
};
