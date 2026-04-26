import type { CandidateInput, CandidateProfile } from "@/types";

// ── Skills universe (covers all Deccan AI JD requirements) ────────────────
const SKILLS = [
  // AI / ML
  "Python", "LLMs", "NLP", "RAG", "PyTorch", "TensorFlow", "MLOps",
  "LangChain", "LangGraph", "Prompt Engineering", "Computer Vision",
  "Recommendation Systems", "Statistics", "A/B Testing", "Fine-tuning",
  "Reinforcement Learning", "Agent Frameworks", "Benchmarking",
  // Backend / Infrastructure
  "FastAPI", "Django", "Node.js", "TypeScript", "Java", "Golang", "C++",
  "gRPC", "REST APIs", "GraphQL", "Microservices",
  // Testing / QA
  "Selenium", "Playwright", "Cypress", "TestNG", "PyTest", "JMeter",
  "Appium", "REST Assured", "Postman", "GitHub", "Bitbucket",
  // Data
  "SQL", "Postgres", "MongoDB", "Redis", "Elasticsearch", "Kafka",
  "Spark", "Airflow", "Data Engineering", "Vector DB",
  // Cloud / DevOps
  "Docker", "Kubernetes", "AWS", "GCP", "Azure", "CI/CD", "Terraform",
  // Design
  "Figma", "Design Systems", "Wireframing", "User Research", "Prototyping",
  "Interaction Design", "UX Writing", "Design Thinking",
  // PM / Ops / Strategy
  "Product Management", "Roadmapping", "OKR Management", "Agile", "JIRA",
  "Project Management", "Stakeholder Management", "Business Analysis",
  "Financial Modeling", "Market Research", "Strategic Planning",
  // Marketing / DevRel / Content
  "Content Strategy", "Technical Writing", "Storytelling", "Public Speaking",
  "Developer Advocacy", "Community Building", "Social Media Marketing",
  "Growth Marketing", "SEO", "Campaign Management", "Brand Strategy",
  "HubSpot", "Salesforce", "CRM", "GTM Strategy",
  // Communication / Soft skills (for non-tech roles)
  "Cross-functional Collaboration", "Executive Communication",
  "Stakeholder Management", "Change Management",
];

// ── Locations: 60% Hyderabad, 20% Mountain View, 20% split across 3 cities ─
const LOCATIONS = [
  "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad",
  "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad",
  "Hyderabad", "Hyderabad",                     // 12 × Hyderabad = 60%
  "Mountain View", "Mountain View", "Mountain View", "Mountain View", // 4 × MV = 20%
  "Bangalore", "Bangalore",                     // ~10%
  "Chennai",                                    // ~5%
  "Mumbai",                                     // ~5%
];

// ── Roles exactly matching Deccan AI open positions ───────────────────────
const ROLES = [
  "AI Backend Engineer",
  "AI Backend Engineer",
  "ML Researcher",
  "ML Researcher",
  "Automation Tester",
  "Automation Tester",
  "ML Engineer - Robotics",
  "Founding Engineer - ML Demand Generation",
  "Founding Engineer - Machine Learning",
  "Product Designer",
  "Technical Content Manager",
  "Program Manager",
  "Technical Trainer",
  "Revenue Operations Specialist",
  // Non-technical / business / communication roles
  "AI Marketer / DevRel",
  "BizOps Lead",
  "Marketing Manager",
  "Founder's Office",
];

const DEGREES = [
  "B.Tech in Computer Science",
  "B.E. in Information Technology",
  "M.Tech in AI and Data Science",
  "M.S. in Computer Science",
  "B.Tech in Electronics and Communication",
  "M.Tech in Machine Learning",
  "B.Tech in Information Technology",
  "MBA in Marketing and Strategy",
  "B.A. in Mass Communication",
  "MBA in Operations Management",
  "B.Com with MBA",
  "M.S. in Human-Computer Interaction",
];

const COLLEGES = [
  "IIT Madras", "IIT Bombay", "IIT Delhi", "BITS Pilani",
  "NIT Trichy", "NIT Surathkal", "VIT Vellore", "Anna University",
  "PSG College of Technology", "IIIT Hyderabad",
  "Manipal Institute of Technology", "SRM Institute of Science and Technology",
  "IIM Ahmedabad", "IIM Bangalore", "XLRI Jamshedpur",
  "Symbiosis Institute of Business Management", "SP Jain School of Global Management",
  "Narsee Monjee Institute of Management", "ISB Hyderabad",
];

const CERTIFICATIONS = [
  { name: "AWS Certified Machine Learning - Specialty", issuer: "Amazon Web Services" },
  { name: "TensorFlow Developer Certificate", issuer: "Google" },
  { name: "DeepLearning.AI NLP Specialization", issuer: "Coursera" },
  { name: "Generative AI with LLMs", issuer: "DeepLearning.AI" },
  { name: "Databricks Certified Data Engineer Associate", issuer: "Databricks" },
  { name: "Microsoft Azure AI Engineer Associate", issuer: "Microsoft" },
  { name: "Professional Machine Learning Engineer", issuer: "Google Cloud" },
  { name: "Docker Certified Associate", issuer: "Docker" },
  { name: "Certified Kubernetes Application Developer", issuer: "CNCF" },
  { name: "ISTQB Certified Tester", issuer: "ISTQB" },
];

const NAMES = [
  // Strong AI Backend candidates
  "Rahul Sharma", "Ananya Iyer", "Vikram Reddy", "Sneha Patel",
  // ML Researcher candidates
  "Arjun Gupta", "Priya Nair", "Karthik Verma", "Neha Khan",
  // Automation Tester candidates
  "Aman Mehta", "Divya Joshi", "Rohit Sharma", "Isha Iyer",
  // ML Robotics candidates
  "Nitin Reddy", "Meera Patel",
  // ML Demand Generation candidates
  "Sanjay Gupta", "Kavya Nair",
  // Founding ML Engineers
  "Harish Verma", "Pooja Khan", "Aditya Mehta", "Ritika Joshi",
  // Product Designers
  "Gaurav Sharma", "Shreya Iyer",
  // Technical Content
  "Manoj Reddy", "Nisha Patel",
  // Program Managers
  "Varun Gupta", "Aditi Nair",
  // Technical Trainers
  "Siddharth Verma", "Tanya Khan",
  // RevOps
  "Rakesh Mehta", "Sonal Joshi",
  // Mixed technical pool
  "Abhishek Sharma", "Lavanya Iyer", "Pranav Reddy", "Keerthi Patel",
  "Yash Gupta", "Swathi Nair", "Naveen Verma", "Ira Khan",
  "Akash Mehta", "Madhuri Joshi", "Dev Sharma", "Bhavna Iyer",
  "Hemant Reddy", "Ankita Patel", "Tarun Gupta", "Riya Nair",
  "Sai Verma", "Mansi Khan", "Deepak Mehta", "Namrata Joshi",
  "Kunal Sharma", "Suhani Iyer", "Nikhil Reddy", "Preethi Patel",
  "Ashwin Gupta", "Nandini Nair", "Tejas Verma", "Pallavi Khan",
  "Rohan Mehta", "Jyoti Joshi",
  // 50 additional candidates — broad role coverage + soft skills
  "Arun Krishnamurthy", "Divya Subramaniam", "Kiran Bhaskar", "Meghna Pillai",
  "Ravi Shankar", "Pooja Venkatesh", "Sriram Narayanan", "Lakshmi Rajan",
  "Aarav Kapoor", "Trisha Chatterjee", "Vivek Malhotra", "Sunita Desai",
  "Aryan Bose", "Nithya Krishnan", "Chirag Pandey", "Archana Menon",
  "Dhruv Agarwal", "Kavitha Sundaram", "Pranesh Rao", "Ritika Choudhary",
  "Suresh Babu", "Swapna Reddy", "Mohan Das", "Geeta Nambiar",
  "Harindra Singh", "Amisha Trivedi", "Gautam Chakraborty", "Preethi Sundar",
  "Siddhanth Rao", "Kaveri Nair",
  // US-based / Mountain View profiles
  "Alex Chen", "Priya Krishnamurthy", "Jordan Patel", "Anisha Rajan",
  "Marcus Williams", "Deepa Chandrasekaran", "Ryan Nair", "Shruti Bhat",
  "Nathan Gupta", "Aishwarya Krishnan",
  // Non-technical and business roles
  "Shreyas Venkataraman", "Meenakshi Iyengar", "Rohit Kulkarni", "Sonal Mehta",
  "Kartik Balakrishnan", "Divyanka Tripathi", "Neeraj Chandra", "Priyanka Rao",
  "Vishal Deshpande", "Ananya Krishnamurthy",
];

// ── Skill archetypes based on actual Deccan AI JD requirements ────────────
const ROLE_SKILL_ARCHETYPES: Record<string, string[][]> = {
  "ai_backend": [
    ["Python", "LangChain", "LangGraph", "Golang", "Kubernetes", "Docker", "AWS", "Postgres", "MongoDB", "Vector DB", "REST APIs", "Microservices", "CI/CD", "Problem Solving"],
    ["Python", "Java", "LangChain", "LangGraph", "Docker", "Kubernetes", "GCP", "Postgres", "MongoDB", "REST APIs", "Microservices", "FastAPI", "SQL", "System Design"],
    ["Python", "Golang", "LangChain", "Kubernetes", "AWS", "Postgres", "MongoDB", "Vector DB", "Microservices", "REST APIs", "CI/CD", "Terraform", "Cross-functional Collaboration"],
    ["Python", "Java", "LangGraph", "LangChain", "Docker", "AWS", "Postgres", "Redis", "REST APIs", "GraphQL", "CI/CD", "SQL", "Elasticsearch", "Technical Communication"],
    ["Python", "LangChain", "LangGraph", "FastAPI", "Kubernetes", "Docker", "GCP", "Postgres", "Vector DB", "REST APIs", "MongoDB", "CI/CD", "Problem Solving", "Agile"],
  ],
  "ml_researcher": [
    ["Python", "PyTorch", "NLP", "LLMs", "Computer Vision", "Statistics", "Reinforcement Learning", "Agent Frameworks", "Benchmarking", "Fine-tuning", "TensorFlow", "Research Writing"],
    ["Python", "PyTorch", "NLP", "LLMs", "Fine-tuning", "Benchmarking", "Agent Frameworks", "Statistics", "A/B Testing", "Recommendation Systems", "TensorFlow", "Cross-functional Collaboration"],
    ["Python", "TensorFlow", "NLP", "LLMs", "Computer Vision", "Reinforcement Learning", "PyTorch", "Statistics", "Fine-tuning", "Benchmarking", "RAG", "Technical Writing"],
    ["Python", "PyTorch", "LLMs", "RAG", "Agent Frameworks", "Benchmarking", "NLP", "Fine-tuning", "Statistics", "Research Writing", "Stakeholder Management", "Problem Solving"],
  ],
  "automation_tester": [
    ["Python", "Java", "Selenium", "Playwright", "TestNG", "PyTest", "CI/CD", "REST APIs", "GitHub", "JMeter", "Appium", "Docker", "AWS", "Debugging"],
    ["Python", "JavaScript", "Cypress", "Playwright", "PyTest", "CI/CD", "REST APIs", "Postman", "GitHub", "JMeter", "Docker", "Microservices", "Attention to Detail"],
    ["Java", "Python", "Selenium", "TestNG", "REST Assured", "JMeter", "Appium", "CI/CD", "Bitbucket", "Docker", "AWS", "Microservices", "Problem Solving"],
    ["Python", "Playwright", "Cypress", "PyTest", "REST APIs", "CI/CD", "GitHub", "Docker", "Postman", "Selenium", "Debugging", "Technical Documentation"],
  ],
  "ml_robotics": [
    ["Python", "C++", "PyTorch", "TensorFlow", "Computer Vision", "Reinforcement Learning", "ROS/ROS2", "SLAM", "Sensor Fusion", "Simulation", "Problem Solving"],
    ["Python", "C++", "PyTorch", "Computer Vision", "Reinforcement Learning", "Statistics", "Docker", "GPU Computing", "Simulation", "Deep Learning", "Research Writing"],
  ],
  "ml_demand_gen": [
    ["Python", "PyTorch", "LLMs", "Recommendation Systems", "SQL", "A/B Testing", "MLOps", "FastAPI", "AWS", "Docker", "Statistics", "Data Engineering", "Growth Mindset"],
    ["Python", "TensorFlow", "LLMs", "RAG", "Recommendation Systems", "A/B Testing", "SQL", "Spark", "AWS", "MLOps", "FastAPI", "Cross-functional Collaboration"],
  ],
  "founding_ml": [
    ["Python", "LLMs", "RAG", "LangChain", "LangGraph", "MLOps", "FastAPI", "AWS", "Docker", "Vector DB", "Fine-tuning", "PyTorch", "SQL", "System Design"],
    ["Python", "LLMs", "RAG", "LangChain", "PyTorch", "MLOps", "Docker", "GCP", "Vector DB", "FastAPI", "Fine-tuning", "Prompt Engineering", "Cross-functional Collaboration"],
    ["Python", "LLMs", "Fine-tuning", "LangChain", "LangGraph", "RAG", "PyTorch", "AWS", "Docker", "MLOps", "Vector DB", "Kubernetes", "Ownership Mindset"],
    ["Python", "LLMs", "RAG", "LangGraph", "FastAPI", "Postgres", "Docker", "AWS", "MLOps", "Fine-tuning", "Prompt Engineering", "SQL", "Agile"],
    ["Python", "LLMs", "LangChain", "RAG", "Vector DB", "PyTorch", "FastAPI", "AWS", "Docker", "Benchmarking", "Fine-tuning", "Agent Frameworks", "Problem Solving"],
  ],
  "product_designer": [
    ["Figma", "Design Systems", "Wireframing", "User Research", "Prototyping", "HTML/CSS", "User Flows", "Accessibility", "Design Thinking", "Communication", "Storytelling"],
    ["Figma", "Design Systems", "Wireframing", "Prototyping", "User Research", "User Flows", "Interaction Design", "Design Thinking", "Cross-functional Collaboration", "Stakeholder Management"],
    ["Figma", "Prototyping", "Design Systems", "User Research", "Wireframing", "UX Writing", "Accessibility", "HTML/CSS", "Design Thinking", "Communication", "Agile"],
  ],
  "technical_content": [
    ["Python", "SQL", "Project Management", "Assessment Design", "LMS Platforms", "Stakeholder Management", "Data Analysis", "Technical Writing", "Communication"],
    ["Python", "SQL", "Project Management", "Agile", "Stakeholder Management", "Assessment Design", "JIRA", "Data Analysis", "Technical Writing", "Attention to Detail"],
    ["Python", "SQL", "Technical Writing", "Assessment Design", "Stakeholder Management", "Project Management", "LMS Platforms", "Communication", "Data Analysis", "Change Management"],
  ],
  "program_manager": [
    ["Project Management", "Stakeholder Management", "Agile", "JIRA", "Risk Management", "Python", "SQL", "Data Analysis", "Communication", "Leadership"],
    ["Project Management", "Agile", "Stakeholder Management", "JIRA", "Risk Management", "Budgeting", "Python", "SQL", "Cross-functional Collaboration", "Executive Communication"],
    ["Project Management", "Stakeholder Management", "Risk Management", "Agile", "JIRA", "OKR Management", "SQL", "Communication", "Leadership", "Change Management"],
  ],
  "technical_trainer": [
    ["Python", "Java", "JavaScript", "SQL", "Testing", "Debugging", "CI/CD", "Code Review", "Technical Documentation", "Communication", "Teaching"],
    ["Python", "Java", "SQL", "JavaScript", "Testing", "Debugging", "GitHub", "Code Review", "LLMs", "Technical Documentation", "Stakeholder Management"],
    ["Python", "SQL", "JavaScript", "Testing", "Code Review", "Debugging", "Technical Writing", "Communication", "Agile", "Teaching", "Attention to Detail"],
  ],
  "revops": [
    ["SQL", "Python", "HubSpot", "Salesforce", "CRM", "GTM Strategy", "Data Analysis", "Excel", "Stakeholder Management", "Communication", "Agile"],
    ["SQL", "Python", "HubSpot", "Apollo", "CRM", "GTM Strategy", "Zapier", "Data Analysis", "Excel", "Cross-functional Collaboration", "Attention to Detail"],
    ["SQL", "HubSpot", "Salesforce", "CRM", "GTM Strategy", "Data Analysis", "Stakeholder Management", "Communication", "Excel", "Python", "Campaign Management"],
  ],
  "devrel": [
    ["Python", "JavaScript", "LangChain", "Content Strategy", "Technical Writing", "Developer Advocacy", "Community Building", "Social Media Marketing", "Storytelling", "Public Speaking", "SEO", "GitHub"],
    ["Python", "JavaScript", "Hugging Face", "Content Strategy", "Developer Advocacy", "Community Building", "Technical Writing", "Storytelling", "Campaign Management", "Social Media Marketing", "Brand Strategy", "Communication"],
    ["Python", "LangChain", "Content Strategy", "Storytelling", "Public Speaking", "Developer Advocacy", "Technical Writing", "Community Building", "SEO", "Brand Strategy", "Cross-functional Collaboration"],
  ],
  "bizops": [
    ["Strategic Planning", "OKR Management", "Financial Modeling", "Market Research", "Stakeholder Management", "Business Analysis", "Cross-functional Collaboration", "Executive Communication", "Notion", "JIRA", "Python", "SQL"],
    ["Strategic Planning", "Business Analysis", "OKR Management", "Market Research", "Stakeholder Management", "Financial Modeling", "Change Management", "Executive Communication", "Agile", "SQL", "Leadership"],
    ["Strategic Planning", "OKR Management", "Stakeholder Management", "Business Analysis", "Financial Modeling", "Executive Communication", "Cross-functional Collaboration", "Leadership", "Change Management", "Agile"],
  ],
  "marketing": [
    ["Growth Marketing", "Content Strategy", "Campaign Management", "SEO", "Social Media Marketing", "A/B Testing", "HubSpot", "CRM", "Brand Strategy", "Community Building", "Storytelling", "Data Analysis"],
    ["Growth Marketing", "Campaign Management", "Content Strategy", "SEO", "Social Media Marketing", "HubSpot", "A/B Testing", "Storytelling", "Brand Strategy", "GTM Strategy", "Stakeholder Management", "Communication"],
    ["Growth Marketing", "Content Strategy", "Campaign Management", "SEO", "Social Media Marketing", "Community Building", "Brand Strategy", "Storytelling", "A/B Testing", "HubSpot", "Cross-functional Collaboration"],
  ],
  "founders_office": [
    ["Strategic Planning", "Business Analysis", "OKR Management", "Stakeholder Management", "Market Research", "Financial Modeling", "Executive Communication", "Cross-functional Collaboration", "Change Management", "Python", "SQL"],
    ["Strategic Planning", "OKR Management", "Business Analysis", "Market Research", "Stakeholder Management", "Executive Communication", "Financial Modeling", "Agile", "JIRA", "Cross-functional Collaboration", "Leadership"],
    ["Strategic Planning", "OKR Management", "Business Analysis", "Stakeholder Management", "Market Research", "Executive Communication", "Leadership", "Change Management", "Financial Modeling", "Cross-functional Collaboration"],
  ],
  "default": [
    ["Python", "AWS", "Docker", "SQL", "REST APIs", "CI/CD", "Microservices", "Postgres", "TypeScript", "Node.js"],
  ],
};

function getRoleFamily(role: string): string {
  const r = role.toLowerCase();
  if (r.includes("ai backend") || (r.includes("backend") && r.includes("ai"))) return "ai_backend";
  if (r.includes("ml researcher") || r.includes("researcher")) return "ml_researcher";
  if (r.includes("automation tester") || r.includes("tester")) return "automation_tester";
  if (r.includes("robotics")) return "ml_robotics";
  if (r.includes("demand generation") || r.includes("demand gen")) return "ml_demand_gen";
  if (r.includes("founding engineer") || r.includes("founding ml") || r.includes("founding engineer - machine")) return "founding_ml";
  if (r.includes("product designer") || r.includes("ux") || r.includes("designer")) return "product_designer";
  if (r.includes("technical content") || r.includes("content manager")) return "technical_content";
  if (r.includes("program manager") || r.includes("project manager")) return "program_manager";
  if (r.includes("technical trainer") || r.includes("trainer")) return "technical_trainer";
  if (r.includes("revenue operations") || r.includes("revops") || r.includes("rev ops")) return "revops";
  if (r.includes("devrel") || r.includes("dev rel") || r.includes("marketer") || r.includes("developer relation")) return "devrel";
  if (r.includes("bizops") || r.includes("biz ops") || r.includes("chief of staff") || r.includes("bizops lead")) return "bizops";
  if (r.includes("marketing manager") || r.includes("marketing")) return "marketing";
  if (r.includes("founder") || r.includes("founder's office") || r.includes("founders office")) return "founders_office";
  if (r.includes("ml") || r.includes("machine learning") || r.includes("ai/ml") || r.includes("research")) return "founding_ml";
  if (r.includes("backend") || r.includes("software engineer") || r.includes("platform")) return "ai_backend";
  if (r.includes("data engineer") || r.includes("data scientist")) return "ml_demand_gen";
  return "default";
}

function pickSkills(index: number, role?: string): string[] {
  const family = role ? getRoleFamily(role) : "default";
  const archetypes = ROLE_SKILL_ARCHETYPES[family] ?? ROLE_SKILL_ARCHETYPES["default"];
  const base = archetypes[index % archetypes.length];
  const extras = SKILLS.filter((s) => !base.includes(s));
  const extra = extras[(index * 7 + 3) % extras.length];
  return index % 3 === 0 ? [...base, extra] : base;
}

function pickCertifications(index: number): CandidateProfile["certifications"] {
  const first = CERTIFICATIONS[index % CERTIFICATIONS.length];
  const second = CERTIFICATIONS[(index + 3) % CERTIFICATIONS.length];
  return [first, second].map((cert, certIndex) => ({
    ...cert,
    year: 2018 + ((index + certIndex * 2) % 8),
  }));
}

// Role-specific work highlights based on Deccan AI JD responsibilities
const ROLE_HIGHLIGHTS: Record<string, [string, string]> = {
  "AI Backend Engineer": [
    "Designed and deployed AI-native backend systems with LangChain and LangGraph for agentic workflows at scale.",
    "Owned end-to-end API infrastructure using Kubernetes, handling 100K+ daily requests with 99.9% uptime.",
  ],
  "ML Researcher": [
    "Designed novel evaluation benchmarks for LLM capabilities across reasoning, coding, and multimodal domains.",
    "Published research on agent evaluation frameworks and presented findings at NeurIPS and ICLR workshops.",
  ],
  "Automation Tester": [
    "Built end-to-end automation frameworks using Selenium and Playwright integrated into CI/CD pipelines.",
    "Validated AI output quality through automated LLM regression testing and hallucination detection pipelines.",
  ],
  "ML Engineer - Robotics": [
    "Developed perception and motion planning models using PyTorch and ROS2 for autonomous systems.",
    "Built reinforcement learning pipelines achieving 40% improvement in navigation accuracy in simulation.",
  ],
  "Founding Engineer - ML Demand Generation": [
    "Built ML models for lead scoring and campaign optimization, driving 35% improvement in conversion rates.",
    "Designed recommendation pipelines using LLMs for personalized outreach at scale across 50K+ prospects.",
  ],
  "Founding Engineer - Machine Learning": [
    "Architected production RAG pipelines with LangChain and Vector DB, reducing hallucination by 60%.",
    "Led MLOps infrastructure setup enabling weekly model deployments with full observability and rollback.",
  ],
  "Product Designer": [
    "Designed end-to-end UX for data annotation platform used by 1M+ global experts across 40+ countries.",
    "Built scalable design systems in Figma ensuring consistency across Databench, Expert Network, and RL Gym.",
  ],
  "Technical Content Manager": [
    "Led assessment design for 20+ technical programs, mapping skills to learning outcomes for 5000+ learners.",
    "Managed SME network of 80+ domain experts on LinkedIn for high-quality content review and validation.",
  ],
  "Program Manager": [
    "Managed 15+ cross-functional AI annotation projects simultaneously with 100% on-time delivery.",
    "Built operational frameworks reducing project cycle time by 30% across global delivery teams.",
  ],
  "Technical Trainer": [
    "Trained 200+ data annotators in Python, SQL, and AI evaluation techniques with 95% quality pass rate.",
    "Designed QA benchmarking methodology adopted across all annotation pipelines for model performance.",
  ],
  "Revenue Operations Specialist": [
    "Built end-to-end RevOps infrastructure in HubSpot and Apollo, improving lead-to-close rate by 45%.",
    "Designed GTM dashboards and reporting frameworks enabling data-driven decisions across sales funnel.",
  ],
  "AI Marketer / DevRel": [
    "Grew developer community from 0 to 8K members through technical content, demos, and LangChain tutorials.",
    "Produced 50+ AI demos and case studies showcasing model capabilities, driving 3x inbound pipeline growth.",
  ],
  "BizOps Lead": [
    "Operated as strategic right-hand to CEO — led fundraising prep, OKR planning, and cross-functional alignment.",
    "Built operational frameworks reducing decision-to-execution time by 40% across a 80-person org.",
  ],
  "Marketing Manager": [
    "Led growth marketing campaigns across social media, Reddit, and Discord attracting 20K+ freelance contributors.",
    "Managed brand reputation and community strategy resulting in 4.6-star Glassdoor rating and 60% referral hire rate.",
  ],
  "Founder's Office": [
    "Drove 3 strategic initiatives — new market entry, Series A prep, and enterprise partnership — as founder's chief advisor.",
    "Built OKR tracking framework across 5 departments, improving quarterly goal attainment from 60% to 88%.",
  ],
};

function buildRoleHistory(index: number, totalExperience: number, role: string): CandidateProfile["rolesWorkedAs"] {
  const recentRole = role;
  const priorRoles: Record<string, string> = {
    "AI Backend Engineer": "Senior Software Engineer",
    "ML Researcher": "Research Scientist",
    "Automation Tester": "QA Engineer",
    "ML Engineer - Robotics": "ML Engineer",
    "Founding Engineer - ML Demand Generation": "Data Scientist",
    "Founding Engineer - Machine Learning": "ML Engineer",
    "Product Designer": "UI/UX Designer",
    "Technical Content Manager": "Content Strategist",
    "Program Manager": "Associate Project Manager",
    "Technical Trainer": "Senior Developer",
    "Revenue Operations Specialist": "Sales Operations Analyst",
    "AI Marketer / DevRel": "Technical Content Writer",
    "BizOps Lead": "Strategy Consultant",
    "Marketing Manager": "Growth Marketing Specialist",
    "Founder's Office": "Management Consultant",
  };
  const priorRole = priorRoles[role] ?? "Software Engineer";
  const yearsInRecentRole = Math.max(1, Math.ceil(totalExperience * 0.55));
  const yearsInPriorRole = Math.max(1, totalExperience - yearsInRecentRole);
  const [h1, h2] = ROLE_HIGHLIGHTS[role] ?? [
    "Delivered production-grade AI systems with full ownership from design to deployment.",
    "Collaborated across ML, product, and engineering teams to ship AI-native features.",
  ];

  return [
    { role: priorRole, years: yearsInPriorRole, highlights: ["Built foundational engineering skills in a high-growth startup environment.", "Contributed to core platform features shipped to enterprise clients."] },
    { role: recentRole, years: yearsInRecentRole, highlights: [h1, h2] },
  ];
}

function fallbackSkills(index: number): string[] {
  return pickSkills(index, ROLES[index % ROLES.length]).slice(0, 6);
}

export function loadCandidates(): CandidateProfile[] {
  return NAMES.map((name, index) => {
    const currentRole = ROLES[index % ROLES.length];
    const skills = pickSkills(index, currentRole);
    const experience = 2 + (index % 9);
    const location = LOCATIONS[index % LOCATIONS.length];
    const passoutYear = 2012 + (index % 11);
    const certifications = pickCertifications(index);
    const rolesWorkedAs = buildRoleHistory(index, experience, currentRole);

    const profileSummary = `${name} is a ${currentRole} based in ${location} with ${experience} years of experience. Strong in ${skills.slice(0, 5).join(", ")} with a track record of delivering AI-native systems in high-growth startup environments.`;

    return {
      id: `cand-${String(index + 1).padStart(3, "0")}`,
      name,
      education: {
        college: COLLEGES[index % COLLEGES.length],
        degree: DEGREES[index % DEGREES.length],
        passoutYear,
      },
      skills,
      certifications,
      experience,
      rolesWorkedAs,
      currentRole,
      location,
      profileSummary,
      resumeText: `${profileSummary} Certified in ${certifications.map((c) => c.name).join("; ")}. ${DEGREES[index % DEGREES.length]} from ${COLLEGES[index % COLLEGES.length]} (${passoutYear}).`,
    };
  });
}

export function normalizeCandidateInput(input: CandidateInput, index: number): CandidateProfile {
  const experience = input.experience ?? 2 + (index % 9);
  const currentRole = input.currentRole ?? ROLES[index % ROLES.length];
  const location = input.location ?? LOCATIONS[index % LOCATIONS.length];
  const skills = input.skills?.length ? input.skills : fallbackSkills(index);
  const passoutYear = input.education?.passoutYear ?? 2012 + (index % 11);
  const certifications = input.certifications?.length ? input.certifications : pickCertifications(index);
  const rolesWorkedAs = input.rolesWorkedAs?.length ? input.rolesWorkedAs : buildRoleHistory(index, experience, currentRole);
  const degree = input.education?.degree ?? DEGREES[index % DEGREES.length];
  const college = input.education?.college ?? COLLEGES[index % COLLEGES.length];

  const profileSummary = input.profileSummary ?? `${input.name} is a ${currentRole} based in ${location} with ${experience} years of experience. Strong in ${skills.slice(0, 5).join(", ")}.`;

  return {
    id: `custom-${String(index + 1).padStart(3, "0")}`,
    name: input.name,
    education: { college, degree, passoutYear },
    skills,
    certifications,
    experience,
    rolesWorkedAs,
    currentRole,
    location,
    profileSummary,
    resumeText: input.resumeText ?? `${profileSummary} Certified in ${certifications.map((c) => c.name).join("; ")}.`,
  };
}

export function resolveCandidatePool(candidates?: CandidateInput[]): CandidateProfile[] {
  if (!candidates?.length) return [...loadCandidates(), ...getUploadedCandidates()];
  return candidates.map((c, i) => normalizeCandidateInput(c, i));
}

// ── Uploaded candidate global store ──────────────────────────────────────
const g = global as typeof globalThis & { _uploadedCandidates?: CandidateProfile[] };
if (!g._uploadedCandidates) g._uploadedCandidates = [];
const uploadedCandidates = g._uploadedCandidates;

export function addUploadedCandidate(input: CandidateInput): CandidateProfile {
  const index = uploadedCandidates.length;
  const profile = normalizeCandidateInput({ ...input, resumeText: input.resumeText ?? input.profileSummary }, index);
  profile.id = `upload-${Date.now()}-${index}`;
  uploadedCandidates.push(profile);
  return profile;
}

export function getUploadedCandidates(): CandidateProfile[] { return [...uploadedCandidates]; }
export function getUploadedCandidateCount(): number { return uploadedCandidates.length; }
