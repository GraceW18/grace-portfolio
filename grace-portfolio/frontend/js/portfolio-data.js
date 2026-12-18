// Public excerpts and project details from backend/db/migrations.sql for API outages.
const portfolioData = {
  "projects": [
    {
      "title": "Multi-Agent AI Travel Planner",
      "summary": "A conversational travel planner that builds personalized, memory-aware itineraries end-to-end.",
      "problem": "Trip planning is a hassle when going through a dozen tabs and manual research. Travelers need one assistant that remembers preferences across a whole conversation and turns them into a real itinerary.",
      "role": "Sprinternship AI / Backend engineer on a cross-functional Google team. Shipped the activities, dining, and itinerary generation modules end-to-end, including agent-to-agent handoffs and memory persistence.",
      "tech_stack": "Python, Google ADK, Vertex AI, BigQuery, A2UI",
      "results": "Shipped 3 production agent modules across a 6-person cross-functional team during the Sprinternship.",
      "tradeoffs,\nchallenge": "Choose multi-agent orchestration over a single monolithic prompt for modularity and easier debugging, at the cost of added latency from inter-agent handoffs.",
      "type_label": "Getting agent memory to persist reliably across turns without blowing up context windows or losing user preferences mid-conversation.",
      "accent": "AI / Backend - Google",
      "links": [],
      "display_order": "[{\"label\":\"Google - Private Project\"]",
      "tags": [
        {
          "name": "Getting agent memory to persist reliably across turns without blowing up context windows or losing user preferences mid-conversation."
        }
      ]
    },
    {
      "title": "Sparse Tensor Benchmark Suite",
      "summary": "Extended an open-source Python benchmark suite for CP-ALS decomposition on sparse 3rd-order tensors.",
      "problem": "Existing CP-ALS benchmarks assumed dense tensors, so runtime scaled with total tensor size instead of actual data volume — unusable for the sparse, high-dimensional data common in real research.",
      "role": "Research assistant in Dr. Ahrens' lab. Rewrote core decomposition routines to operate on sparse representations and built the verification test suite.",
      "tech_stack": "Python, NumPy, pytest, Sparse Arrays",
      "results": "Cut complexity from O(I·J·K·R) to O(nnz·R); verified <10% reconstruction error on 20×20×20 rank-3 tensors.",
      "tradeoffs,\nchallenge": "Optimized for asymptotic complexity over raw constant-factor speed, since the target workloads were large and very sparse.",
      "type_label": "Correctly handling edge cases where sparsity patterns caused rank-deficient intermediate matrices during ALS updates.",
      "accent": "Research / Systems · Georgia Tech",
      "links": [],
      "display_order": "[{\"label\":\"Georgia Tech - Private Project\"}]",
      "tags": [
        {
          "name": "Correctly handling edge cases where sparsity patterns caused rank-deficient intermediate matrices during ALS updates."
        }
      ]
    },
    {
      "title": "NoSQL Database Engine",
      "summary": "A custom Java NoSQL engine modeled after Amazon DynamoDB, built from the data structures up.",
      "problem": "Coursework challenge: implement the core primitives (hashing, ordered range queries, eviction) that make a NoSQL key-value store viable at scale, without relying on a library.",
      "role": "Sole implementer. Built the linear-probing HashMap, AVL TreeMap, and LRU-partitioned database layer from scratch.",
      "tech_stack": "Java, HashMap, AVL Tree, LRU Cache",
      "results": "Achieved O(log n + k) range queries via the AVL TreeMap implementation.",
      "tradeoffs,\nchallenge": "Chose AVL trees over Red-Black trees for stricter balance guarantees on range-query-heavy workloads, accepting slightly more rotations on insert.",
      "type_label": "Implementing LRU eviction correctly across database partitions without introducing race conditions between eviction and lookup.",
      "accent": "Systems / Data Structures",
      "links": [],
      "display_order": "[{\"label\":\"Georgia Tech - Private Project\"]",
      "tags": [
        {
          "name": "Implementing LRU eviction correctly across database partitions without introducing race conditions between eviction and lookup."
        }
      ]
    },
    {
      "title": "Vibroacoustic Therapy Device",
      "summary": "A low-cost wearable delivering vibroacoustic therapy for TMJ disorder.",
      "problem": "Clinical TMJ therapy devices cost thousands of dollars, putting them out of reach for most of the 11–12 million people in the U.S. with the disorder.",
      "role": "Built the Python/Flask backend ingesting real-time IoT sensor data and the Chart.js biometric dashboard for tracking 30-day treatment cycles.",
      "tech_stack": "Python, Flask, Chart.js, Arduino, IoT",
      "results": "~90% cost reduction versus clinical devices; placed 5th at MedTech Hack.",
      "tradeoffs,\nchallenge": "Prioritized shipping a working end-to-end demo in 36 hours over sensor precision, using consumer-grade Arduino hardware instead of medical-grade sensors.",
      "type_label": "Getting reliable real-time sensor data over a shaky hackathon WiFi connection into the Flask backend without dropping readings.",
      "accent": "IoT / Hardware · MedTech Hack (5th)",
      "links": [],
      "display_order": "[{\"label\":\"GitHub\",\"url\":\"https://github.com/GraceW18/vibroacoustic-therapy-device\"}]",
      "tags": [
        {
          "name": "Getting reliable real-time sensor data over a shaky hackathon WiFi connection into the Flask backend without dropping readings."
        }
      ]
    },
    {
      "title": "Prospera",
      "summary": "A web app providing personalized investing suggestions paired with an AI budgeting chatbot for first-time investors.",
      "problem": "First-time investors are often intimidated by financial jargon and don't know where to start — they need plain-language guidance tied to their actual funds and goals.",
      "role": "Built the Gemini-powered chatbot (\"Penny\") and integrated it with the personalized suggestion engine.",
      "tech_stack": "HTML/JS, Gemini API, Finance",
      "results": "Delivered a working budgeting chatbot integrated end-to-end with personalized investment suggestions.",
      "tradeoffs,\nchallenge": "Used a general-purpose LLM (Gemini) for financial guidance rather than a rules-based engine, trading determinism for more natural, personalized conversations.",
      "type_label": "Keeping chatbot responses financially responsible and non-prescriptive while still feeling personalized and useful.",
      "accent": "Web App / AI",
      "links": [],
      "display_order": "[{\"label\":\"GitHub\",\"url\":\"https://github.com/etumanova/prospera\"}]",
      "tags": [
        {
          "name": "Keeping chatbot responses financially responsible and non-prescriptive while still feeling personalized and useful."
        }
      ]
    },
    {
      "title": "AI Disinformation Policy Memo",
      "summary": "A peer-reviewed policy memo on AI-enhanced disinformation threats to critical infrastructure.",
      "problem": "AI is lowering the cost of producing convincing disinformation targeting CISA-defined critical infrastructure, and federal policy hasn't kept pace with the threat.",
      "role": "Researched 30+ sources, built 5 case studies, and authored 3 evidence-based federal intervention proposals.",
      "tech_stack": "Policy Analysis, AI Ethics, Cybersecurity",
      "results": "Accepted to the Journal of Science Policy & Governance (JSPG) Winter issue.",
      "tradeoffs,\nchallenge": "Focused on 3 targeted federal interventions rather than a broad policy overhaul, prioritizing proposals that were actionable within existing agency authority.",
      "type_label": "Synthesizing 30+ technical and policy sources into intervention proposals that were both evidence-based and politically feasible.",
      "accent": "Policy / Writing · Published",
      "links": [],
      "display_order": "[{\"label\":\"Publication\",\"url\":\"https://www.sciencepolicyjournal.org/article_1038126_jspg280107.html\"}]",
      "tags": [
        {
          "name": "Synthesizing 30+ technical and policy sources into intervention proposals that were both evidence-based and politically feasible."
        }
      ]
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
