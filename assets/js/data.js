/* Structured portfolio & CV data */
(function (root) {
  var PORTFOLIO_DATA = {
  profile: {
    name: "Gollavilli Navya Sri Annapurna",
    monogram: "GN",
    location: "Maharashtra, India",
    email: "navya.gollavilli@universalai.in",
    linkedin: "https://www.linkedin.com/in/navya-sri-annapurna-gollavilli-4b3126419?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    phone: "6300832919",
    degree: "Bachelor of Business Administration (2026–2028)",
    university: "Universal AI University, Maharashtra",
    school: "St. John’s English Medium School, Tenali, Andhra Pradesh",
    summary:
      "BBA student at Universal AI University turning creative ideas into structured execution. Experience across AI Pulse leadership, Global Week 2026 and Pitch Fest coordination, class representation, and research on India's EV transition."
  },

  stages: {
    plan: {
      title: "Preparation",
      text: "Mapping performance sequences, rehearsal schedules, and team cues with the Dance Club."
    },
    coord: {
      title: "Coordination",
      text: "Aligning performers, transitions, and backstage timing so multiple acts move as one show."
    },
    perf: {
      title: "Execution",
      text: "Helped coordinate approximately 18 of 20 annual-day performances at St. John’s English Medium School."
    }
  },

  roles: [
    {
      id: "class-rep",
      step: "01 / 07",
      title: "Class Representative",
      org: "Universal AI University",
      short: "ClassRep",
      status: "Current",
      group: "Current",
      badge: "Current Responsibility",
      summary:
        "Class Representative at Universal AI University: bridging communication between students and faculty, representing student concerns, coordinating information, and supporting class-level organisation.",
      bullets: [
        "Direct communication channel between students and faculty.",
        "Represent student concerns and coordinate class-level schedules and announcements.",
        "Support day-to-day academic coordination for the cohort."
      ]
    },
    {
      id: "sports-club",
      step: "02 / 07",
      title: "Member — Sports Club",
      org: "Sports Club, Universal AI University",
      short: "Sports Club",
      status: "Current · No designation yet",
      group: "Current",
      badge: "Current Member (No Designation)",
      summary:
        "Currently associated with the university Sports Club. Contributions focus on documentation, Excel sheets and records, marketing support, and club activities. No formal designation yet (club interviews pending).",
      bullets: [
        "Maintain club documentation, Microsoft Excel sheets, and operational records.",
        "Contribute to marketing and promotional work for Sports Club activities.",
        "Support ongoing club events while awaiting formal designation interviews."
      ]
    },
    {
      id: "pitch-fest",
      step: "03 / 07",
      title: "Pitch Fest: Event Coordination",
      org: "SOM UG & SOLABS · Global Week 2026",
      short: "Pitch Fest",
      status: "Final Day of Global Week 2026",
      group: "Events & organising",
      badge: "Coordinated Assigned Tracks",
      summary:
        "Pitch Fest was organised by the university and held on the final day of Global Week 2026. Coordinated with the Pitch Fest organising team on behalf of SOM UG and SOLABS, handling assigned responsibilities (not management of the entire event).",
      bullets: [
        "Planning and preparation alongside the Pitch Fest organising team.",
        "Creating and managing registration and participation forms.",
        "Event documentation, stakeholder communication, and coordination.",
        "Final-day event scheduling and timing execution."
      ]
    },
    {
      id: "global-week",
      step: "04 / 07",
      title: "Management Team Member — Global Week 2026",
      org: "SOM UG & SOLABS, Universal AI University",
      short: "Global Week",
      status: "Global Week 2026",
      group: "Events & organising",
      badge: "Team Membership",
      summary:
        "Member of the Global Week 2026 management team, organised by SOM UG and SOLABS at Universal AI University. Worked as part of the larger team responsible for activities across the week (not sole manager of the event).",
      bullets: [
        "Collaborative planning with the SOM UG & SOLABS management team.",
        "Coordinated multiple activities taking place throughout the university-wide week.",
        "Supported organisational execution culminating in Pitch Fest on the final day."
      ]
    },
    {
      id: "ai-pulse",
      step: "05 / 07",
      title: "General Secretary (Former) — AI Pulse",
      org: "AI Pulse, Universal AI University",
      short: "AI Pulse",
      status: "Former Position",
      group: "Former",
      badge: "Former Leadership",
      summary:
        "Former General Secretary of AI Pulse, Universal AI University’s AI community focused on AI awareness, workshops, expert sessions, competitions, hackathons, and student engagement. Organised the Smart India Hackathon during tenure.",
      bullets: [
        "Leadership role driving coordination, communication, and community responsibility.",
        "Organised the Smart India Hackathon within AI Pulse during tenure as General Secretary.",
        "Supported AI awareness through workshops, expert sessions, competitions, and student engagement."
      ]
    },
    {
      id: "dance-vp",
      step: "06 / 07",
      title: "Vice-President (Former) — School Dance Club",
      org: "St. John’s English Medium School, Tenali",
      short: "Dance Club VP",
      status: "Former Position",
      group: "Former",
      badge: "Former Leadership · ≈18/20",
      summary:
        "Former Vice-President of the School Dance Club at St. John’s English Medium School, Tenali. Helped coordinate approximately 18 of 20 annual-day performances (coordination count, not claiming sole choreography or management of all twenty).",
      bullets: [
        "Helped coordinate approximately 18 of 20 annual-day performances.",
        "Worked closely with club members on creative coordination, teamwork, and stage readiness.",
        "Combined discipline and creative expression through performance."
      ]
    },
    {
      id: "class-monitor",
      step: "07 / 07",
      title: "Class Monitor",
      org: "St. John’s English Medium School, Tenali",
      short: "Monitor",
      status: "Multiple School Terms",
      group: "Early responsibility",
      badge: "Early Responsibility",
      summary:
        "Received multiple opportunities to serve as Class Monitor across school terms: early foundation in taking initiative, discipline, responsibility, coordination, and working with peers.",
      bullets: [
        "Selected across multiple school terms to assist teachers and peers.",
        "Built early habits of discipline, peer coordination, and taking initiative."
      ]
    }
  ],

  projects: [
    {
      id: "proj-pitch",
      title: "Pitch Fest Coordination",
      category: "Events · Ownership",
      tags: ["event", "lead"],
      summary: "Coordinated forms, documentation, communication, and final-day scheduling on behalf of SOM UG & SOLABS.",
      role: "Coordinated assigned tracks with the Pitch Fest organising team (not sole manager of the full event).",
      outcome: "Smooth registration flow, clear documentation, and on-time final-day execution during Global Week 2026.",
      steps: ["Planning", "Registration Forms", "Documentation", "Scheduling", "Final-Day Execution"]
    },
    {
      id: "proj-global",
      title: "Global Week 2026",
      category: "Events · Team Operations",
      tags: ["event", "lead"],
      summary: "Member of the SOM UG & SOLABS management team executing university-wide activities across a full week.",
      role: "Management team member coordinating multi-event logistics alongside peers.",
      outcome: "Delivered a week-long campus program culminating in Pitch Fest.",
      steps: ["Team Alignment", "Activity Planning", "Weekly Coordination", "Live Execution"]
    },
    {
      id: "proj-ev",
      title: "Electric Vehicles in India",
      category: "Academic Research · NGM Conference",
      tags: ["res"],
      summary: "Research paper analysing challenges and opportunities for India's EV sector under the India–Argentina Agreement.",
      role: "Academic researcher examining industry dynamics and bilateral context.",
      outcome: "Structured conference paper prepared for the NGM Conference.",
      steps: ["Sector Mapping", "Challenge Analysis", "Bilateral Context", "Research Paper"]
    },
    {
      id: "proj-sih",
      title: "Smart India Hackathon",
      category: "AI Community · Event Organising",
      tags: ["ai", "event", "lead"],
      summary: "Organised within AI Pulse during tenure as General Secretary at Universal AI University.",
      role: "General Secretary of AI Pulse involved in community-level event organising.",
      outcome: "Strengthened student engagement with applied problem-solving and hackathons.",
      steps: ["AI Pulse Mandate", "Event Structuring", "Student Engagement"]
    },
    {
      id: "proj-aipulse",
      title: "AI Pulse Community",
      category: "Leadership · AI Awareness",
      tags: ["ai", "lead"],
      summary: "University AI community focused on workshops, expert sessions, competitions, and student engagement.",
      role: "Former General Secretary driving internal coordination and communication.",
      outcome: "Built organisational experience leading technical peer initiatives.",
      steps: ["Workshops", "Expert Sessions", "Competitions", "Hackathons"]
    },
    {
      id: "proj-sem1",
      title: "BBA Semester 1 Casework",
      category: "Business · Marketing · Finance",
      tags: ["res"],
      summary: "Applied case studies in brand positioning, real-world economics, and business finance fundamentals.",
      role: "Student and collaborative team member across presentations and analysis.",
      outcome: "Connected theoretical frameworks to competitive positioning and financial planning.",
      steps: ["Brand Positioning", "Economic Analysis", "Business Finance", "Presentations"]
    }
  ],

  /* Exact full web chart from original HTML: 26 mapped nodes (Tiers 1-3) + 5 personal interests (Tier 4) */
  skills: [
    // Tier 1: Primary (Outer ring - 12 skills)
    { name: "Leadership", tier: 1, note: "Former General Secretary of AI Pulse, Class Representative, former Dance Club Vice-President, Class Monitor." },
    { name: "Event management", tier: 1, note: "Global Week 2026 management team; Pitch Fest responsibilities." },
    { name: "Planning and execution", tier: 1, note: "Pitch Fest planning and scheduling; annual-day coordination." },
    { name: "Operational coordination", tier: 1, note: "Forms, documentation, communication and timing for Pitch Fest." },
    { name: "Taking ownership", tier: 1, note: "Handled my assigned Pitch Fest responsibilities." },
    { name: "Creative ideation", tier: 1, note: "Event concepts, promotional ideas and presentations." },
    { name: "Team coordination", tier: 1, note: "Dance Club, Global Week management team, Sports Club." },
    { name: "Communication", tier: 1, note: "Class Representative: student and faculty communication." },
    { name: "Documentation and administration", tier: 1, note: "Pitch Fest documentation; Sports Club records and Excel sheets." },
    { name: "Marketing and promotion", tier: 1, note: "Marketing contributions to Sports Club activities." },
    { name: "Problem-solving", tier: 1, note: "Applied through coursework, case studies and event coordination." },
    { name: "Adaptability and collaboration", tier: 1, note: "Group assignments, club teams and event teams." },

    // Tier 2: Secondary (Middle ring - 8 skills)
    { name: "Business and management", tier: 2, note: "BBA coursework and case studies." },
    { name: "Entrepreneurship", tier: 2, note: "Academic interest." },
    { name: "Economics", tier: 2, note: "First-semester coursework and real-world applications." },
    { name: "Finance", tier: 2, note: "First-semester coursework in basic business finance." },
    { name: "Marketing and consumer behaviour", tier: 2, note: "Brand positioning and repositioning case studies." },
    { name: "Business research", tier: 2, note: "Electric vehicle research paper." },
    { name: "Organisational behaviour", tier: 2, note: "Academic interest." },
    { name: "AI in business", tier: 2, note: "Academic exposure." },

    // Tier 3: Technical (Inner ring - 6 skills)
    { name: "Python", tier: 3, note: "Academic experience." },
    { name: "MySQL", tier: 3, note: "Academic experience." },
    { name: "Microsoft Excel", tier: 3, note: "Practical use in club records and coursework." },
    { name: "Orange Data Mining", tier: 3, note: "Academic exposure." },
    { name: "Information Practices", tier: 3, note: "Academic coursework." },
    { name: "AI exposure", tier: 3, note: "Academic exposure." },

    // Tier 4: Personal interests (Not mapped on constellation rings)
    { name: "Dance and performance", tier: 4, note: "" },
    { name: "K-pop dance", tier: 4, note: "" },
    { name: "Creative expression", tier: 4, note: "" },
    { name: "Visual storytelling", tier: 4, note: "" },
    { name: "Event concepts", tier: 4, note: "" }
  ],

  /* Exact 31 links from original HTML web chart */
  skillLinks: [
    ["Leadership", "Team coordination"],
    ["Leadership", "Taking ownership"],
    ["Leadership", "Event management"],
    ["Leadership", "Organisational behaviour"],
    ["Event management", "Planning and execution"],
    ["Event management", "Operational coordination"],
    ["Event management", "Documentation and administration"],
    ["Planning and execution", "Operational coordination"],
    ["Team coordination", "Adaptability and collaboration"],
    ["Communication", "Team coordination"],
    ["Communication", "Documentation and administration"],
    ["Creative ideation", "Marketing and promotion"],
    ["Creative ideation", "Problem-solving"],
    ["Creative ideation", "Event management"],
    ["Marketing and promotion", "Marketing and consumer behaviour"],
    ["Problem-solving", "Adaptability and collaboration"],
    ["Business and management", "Entrepreneurship"],
    ["Business and management", "Economics"],
    ["Business and management", "Finance"],
    ["Business and management", "Marketing and consumer behaviour"],
    ["Business research", "Economics"],
    ["Business research", "Microsoft Excel"],
    ["Business research", "Orange Data Mining"],
    ["Python", "MySQL"],
    ["Python", "Orange Data Mining"],
    ["Python", "AI exposure"],
    ["Information Practices", "Python"],
    ["Information Practices", "MySQL"],
    ["Microsoft Excel", "Information Practices"],
    ["AI exposure", "AI in business"],
    ["AI in business", "Business and management"]
  ],

  cvSections: [
    {
      id: "education",
      title: "Education",
      focus: ["balanced", "business", "leadership"],
      rows: [
        {
          label: "2026–2028",
          title: "Bachelor of Business Administration",
          org: "Universal AI University, Maharashtra",
          detail: "Focus: Marketing & Consumer Behaviour, Economics, Finance, Business Research, Organisational Behaviour, AI in Business.",
          tags: ["balanced", "business"]
        },
        {
          label: "Class XII",
          title: "CBSE — 97.6%",
          org: "St. John’s English Medium School, Tenali, AP",
          detail: "",
          tags: ["balanced", "business"]
        },
        {
          label: "Class X",
          title: "AP State Board — 95%",
          org: "St. John’s English Medium School, Tenali, AP",
          detail: "",
          tags: ["balanced"]
        }
      ]
    },
    {
      id: "leadership",
      title: "Leadership & Involvement",
      focus: ["balanced", "leadership"],
      rows: [
        {
          label: "Current",
          title: "Class Representative",
          org: "Universal AI University",
          detail: "Student–faculty liaison, representing class concerns and coordinating academic communication.",
          tags: ["leadership", "balanced"]
        },
        {
          label: "Current",
          title: "Member (Operations & Marketing)",
          org: "Sports Club, Universal AI University",
          detail: "Documentation, Excel record management, and marketing support (designation pending interviews).",
          tags: ["leadership", "business"]
        },
        {
          label: "Former",
          title: "General Secretary",
          org: "AI Pulse, Universal AI University",
          detail: "Coordinated community workshops, expert sessions, and organised the Smart India Hackathon.",
          tags: ["leadership", "business", "balanced"]
        },
        {
          label: "Former",
          title: "Vice-President",
          org: "School Dance Club, St. John’s, Tenali",
          detail: "Helped coordinate ~18 of 20 annual-day performances through team organisation and cue planning.",
          tags: ["leadership"]
        }
      ]
    },
    {
      id: "events",
      title: "Event Operations",
      focus: ["balanced", "leadership"],
      rows: [
        {
          label: "Global Week ’26",
          title: "Pitch Fest Coordination",
          org: "On behalf of SOM UG & SOLABS",
          detail: "Managed assigned tracks with the organising team: planning, registration forms, documentation, and final-day scheduling.",
          tags: ["leadership", "balanced"]
        },
        {
          label: "Global Week ’26",
          title: "Management Team Member",
          org: "SOM UG & SOLABS, Universal AI University",
          detail: "Collaborated on planning and multi-activity execution across the week-long campus festival.",
          tags: ["leadership"]
        }
      ]
    },
    {
      id: "research",
      title: "Research & Academic Exposure",
      focus: ["balanced", "business"],
      rows: [
        {
          label: "NGM Conference",
          title: "Electric Vehicles in India: Challenges & Opportunities",
          org: "Context of the India–Argentina Agreement",
          detail: "Structured academic research paper analysing industry barriers, growth drivers, and bilateral context.",
          tags: ["business", "balanced"]
        },
        {
          label: "BBA Sem 1",
          title: "Casework in Marketing, Economics & Finance",
          org: "Universal AI University",
          detail: "Brand positioning/repositioning cases, applied market analysis, and business finance fundamentals.",
          tags: ["business"]
        }
      ]
    },
    {
      id: "skills",
      title: "Capabilities & Tools",
      focus: ["balanced", "leadership", "business"],
      rows: [
        {
          label: "Core",
          title: "Leadership · Event Planning · Operational Coordination · Communication · Documentation · Creative Ideation",
          org: "",
          detail: "",
          tags: ["leadership", "balanced"]
        },
        {
          label: "Technical",
          title: "Python · MySQL · Microsoft Excel · Orange Data Mining · Information Practices · AI Exposure",
          org: "",
          detail: "",
          tags: ["business", "balanced"]
        },
        {
          label: "Target",
          title: "MUN — Under-Secretary-General, Delegate Affairs Head (Aspiring)",
          org: "",
          detail: "Combining delegate correspondence, participant experience, and structured operations.",
          tags: ["leadership"]
        }
      ]
    }
  ]
  };

  if (typeof root !== "undefined") {
    root.PORTFOLIO_DATA = PORTFOLIO_DATA;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PORTFOLIO_DATA;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : undefined));
