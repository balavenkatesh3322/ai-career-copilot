import { CandidateProfile, JobPosting } from "./types";

export const DEFAULT_PROFILE: CandidateProfile = {
  name: "Alex Carter",
  title: "Senior Full Stack Engineer",
  summary: "Results-driven engineer with 5+ years of experience designing and scaling distributed web systems. Passionate about API design, UI polish, and performance optimization.",
  skills: [
    "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "Tailwind CSS",
    "Redis", "Docker", "RESTful APIs", "GraphQL", "Git", "Cloud Run"
  ],
  experiences: [
    {
      company: "TechScale Solutions",
      role: "Senior Software Engineer",
      duration: "June 2023 - Present",
      bullets: [
        "Architected and deployed a real-time analytics pipeline reducing query latency by 45% using Redis caching and Postgres indexing.",
        "Led a team of 4 engineers to migrate a legacy monolithic dashboard to a modern modular React + Vite architecture.",
        "Authored reusable Tailwind UI component libraries adopted by 3 separate internal product teams, streamlining design consistency."
      ]
    },
    {
      company: "InnoWeb Inc.",
      role: "Software Engineer II",
      duration: "Jan 2021 - May 2023",
      bullets: [
        "Implemented high-throughput server-side endpoints in Node.js, supporting 20k+ concurrent daily active clients.",
        "Integrated third-party OAuth flows and Stripe payments processing, achieving 99.9% billing transaction accuracy."
      ]
    }
  ],
  values: [
    "Open Source Culture",
    "Continuous Learning & Mentorship",
    "Product Polish & User Experience",
    "Remote-First Workspaces"
  ]
};

export const EXAMPLE_JOBS: JobPosting[] = [
  {
    id: "job-google",
    title: "Senior Software Engineer, Full Stack",
    company: "Google",
    description: "We are looking for a Senior Software Engineer to help build the future of Google Cloud. You will work on highly complex web applications using TypeScript, React, and high-performance server architectures.\n\nQualifications:\n- 5+ years of software development experience.\n- Experience with React, Node.js, and SQL databases.\n- Strong background in high-traffic APIs, database optimization, and modern UI engineering.",
    status: "Saved",
    dateAdded: "2026-07-07",
    notes: "Direct referral from Sarah. Really excited about this team!",
    score: {
      overallScore: 92,
      matchDetails: {
        skillsFit: 95,
        seniorityFit: 90,
        domainFit: 90
      },
      matchingSkills: ["TypeScript", "React", "Node.js", "Express", "PostgreSQL", "RESTful APIs"],
      missingSkills: ["Go (golang)", "C++"],
      seniorityMatch: "Perfect fit",
      explanation: "Alex is an outstanding fit for this Senior Full Stack position. His 5+ years of experience exactly match the target. His strong expertise in modular React, high-throughput APIs, and database indexing lines up perfectly with building high-performance Google Cloud interfaces. The slight gap in Go or C++ is easily bridged given his quick-learning record."
    },
    research: {
      companyName: "Google",
      summary: "Google's mission is to organize the world's information and make it universally accessible and useful. Google Cloud provides enterprise-grade infrastructure to build, scale, and secure modern systems.",
      values: [
        "Focus on the user and all else will follow",
        "It's best to do one thing really, really well",
        "Great just isn't good enough",
        "Democratizing access to technology"
      ],
      techStack: ["TypeScript", "React", "Go", "Java", "Kubernetes", "Spanner"],
      recentNews: [
        "Launched new AI-powered developer portals on Google Cloud, prioritizing real-time workspace integrations.",
        "Committed to open-source foundation models, releasing new Gemma weights to the developer community."
      ],
      alignmentPoints: [
        {
          point: "Open Source Engagement",
          justification: "Google's commitment to releasing Gemma and sponsoring open-source aligns perfectly with Alex's stated value of Open Source Culture."
        },
        {
          point: "User Experience Polish",
          justification: "Google's core value 'Focus on the user and all else will follow' maps cleanly onto Alex's core engineering principle of Product Polish & User Experience."
        }
      ],
      interviewQuestions: [
        "How do you approach managing state and performance when building modular components that must scale across thousands of enterprise users?",
        "Google values open-source cooperation. Can you share an experience where you contributed to or integrated an open-source tool to solve a proprietary issue?",
        "Google Cloud requires extreme availability. How do you design systems to fail gracefully while maintaining client-side visual feedback?"
      ],
      citations: ["https://about.google/", "https://cloud.google.com"]
    }
  },
  {
    id: "job-vercel",
    title: "Product Engineer",
    company: "Vercel",
    description: "Vercel is seeking an exceptional Product Engineer. You will join our core team to craft delightful developer experiences and refine Next.js capabilities.\n\nRequirements:\n- Obsession with speed, animation, and user interfaces.\n- High-fidelity React and Tailwind expertise.\n- Active developer in the open-source community.",
    status: "Saved",
    dateAdded: "2026-07-08",
    score: {
      overallScore: 96,
      matchDetails: {
        skillsFit: 98,
        seniorityFit: 95,
        domainFit: 95
      },
      matchingSkills: ["TypeScript", "React", "Node.js", "Tailwind CSS", "Git"],
      missingSkills: ["Next.js (deep routing APIs)"],
      seniorityMatch: "Excellent match",
      explanation: "Vercel is a natural home for Alex Carter. His stated passion for product polish and design consistency perfectly matches Vercel's mission. He has deep React + Tailwind expertise and has led the migration to Vite, demonstrating direct overlap with developer tooling and DX priorities."
    }
  }
];
