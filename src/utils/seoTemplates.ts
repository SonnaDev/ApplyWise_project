export interface SeoTemplate {
  id: string;
  title: string;
  industry: string;
  seoKeywords: string[];
  targetKeywords: string[];
  defaultResume: string;
  defaultJobDescription: string;
  metaTitle: string;
  metaDescription: string;
  prefilledAtsScore: number;
}

export const SEO_TEMPLATES: SeoTemplate[] = [
  {
    id: "software-engineer",
    title: "Software Engineer",
    industry: "Technology",
    seoKeywords: ["Resume for software engineer ATS score", "AI resume review for software developer", "ATS resume checker software engineer"],
    targetKeywords: ["React", "TypeScript", "Node.js", "Docker", "Kubernetes", "AWS", "CI/CD", "Jest", "SQL"],
    metaTitle: "AI Resume Checker for Software Engineers - Optimize Your ATS Score",
    metaDescription: "Scan and improve your software engineering resume for ATS screening. Find missing skills like React, AWS, Docker, and get AI-rewritten bullets.",
    prefilledAtsScore: 54,
    defaultResume: `John Doe
johndoe@email.com | (123) 456-7890 | linkedin.com/in/johndoe | github.com/johndoe

SUMMARY
Experienced programmer seeking a challenging role as a Software Engineer. Skilled in writing code and working with databases.

EXPERIENCE
Software Developer | TechCorp Inc. | 2024 - Present
- Worked on the front-end of our primary website.
- Helped with database management and setup.
- Responsible for fixing bugs and troubleshooting issues in JavaScript.
- Built some web services for internal teams.

Junior Programmer | CodeLabs LLC | 2022 - 2024
- Assisted in building web pages.
- Used Git for version control.
- Wrote unit tests for some parts of the codebase.

EDUCATION
Bachelor of Science in Computer Science | State University | 2018 - 2022
`,
    defaultJobDescription: `Role: Software Engineer

Requirements:
- 3+ years of experience building modern web applications.
- Strong proficiency in React, TypeScript, and Node.js.
- Experience containerizing services with Docker and deploying to AWS.
- Familiarity with CI/CD pipelines, Kubernetes, and Jest unit testing.
- Competency in SQL database management and API design.
- Proactive team member who can collaborate across functions.
`
  },
  {
    id: "marketing-manager",
    title: "Marketing Manager",
    industry: "Marketing",
    seoKeywords: ["Resume checker for marketing jobs", "Marketing manager resume keyword optimizer", "AdSense resume reviewer marketing"],
    targetKeywords: ["SEO", "Google Analytics", "Content Marketing", "Copywriting", "CRM", "Salesforce", "AB Testing", "CRO"],
    metaTitle: "AI Marketing Resume Analyzer - Top Marketing Resume Optimizer",
    metaDescription: "Ensure your marketing manager resume passes the applicant tracking systems. Detect gaps in SEO, CRM, CRO, and analytics skills.",
    prefilledAtsScore: 61,
    defaultResume: `Jane Smith
janesmith@email.com | (987) 654-3210 | linkedin.com/in/janesmith

PROFESSIONAL SUMMARY
Dynamic marketer with a passion for driving campaign success. Experienced in managing social media accounts, email campaigns, and online marketing channels.

EXPERIENCE
Marketing Specialist | GrowthBrand Co. | 2023 - Present
- Managed social media accounts and created content calendars.
- Handled email marketing campaigns to drive leads.
- Helped with the coordination of brand strategy initiatives.
- Used online advertising platforms to reach audiences.

Marketing Coordinator | AdVentures Agency | 2021 - 2023
- Wrote copy for blog posts and social media posts.
- Assisted in tracking website visitor counts.
- Helped organize corporate events and webinars.

EDUCATION
Bachelor of Business Administration in Marketing | Business School | 2017 - 2021
`,
    defaultJobDescription: `Position: Marketing Manager

Key Responsibilities:
- Oversee comprehensive digital marketing strategy across search (SEO), content, and social channels.
- Track and report on web traffic metrics using Google Analytics.
- Create high-converting marketing campaigns, utilizing copywriting and email marketing workflows.
- Manage customer relations database using CRM tools like Salesforce.
- Run AB testing campaigns to optimize Conversion Rate Optimization (CRO) metrics.
- Budget and forecast monthly marketing spend.
`
  },
  {
    id: "product-designer",
    title: "Product Designer",
    industry: "Design",
    seoKeywords: ["UX designer portfolio resume scanner", "Product designer ATS check figma", "Resume review for UI UX designer"],
    targetKeywords: ["Figma", "User Research", "Wireframing", "Prototyping", "Design Systems", "Usability Testing", "UX", "UI"],
    metaTitle: "AI UX/UI Product Design Resume Reviewer - Land More Design Interviews",
    metaDescription: "Scan your design resume for crucial ATS terms like Figma, prototyping, wireframing, and design systems. Optimize today.",
    prefilledAtsScore: 48,
    defaultResume: `Alex Rivera
alexrivera@email.com | alexrivera.design | github.com/alexrivera

SUMMARY
Creative UI UX designer with 2+ years of experience making beautiful digital mockups.

EXPERIENCE
Graphic Designer & UI Intern | PixelPerfect Studio | 2023 - Present
- Made screens and interfaces for websites and mobile applications.
- Used design tools to draft layouts.
- Helped with client meetings and design presentations.
- Worked on building basic wireframes for client signoff.

Freelance Designer | Self-Employed | 2022 - 2023
- Designed logos, landing pages, and business cards for clients.
- Helped small businesses set up their digital presence.

EDUCATION
Associate Degree in Interactive Design | Art Institute | 2020 - 2022
`,
    defaultJobDescription: `Role: Product Designer (UX/UI)

We are looking for a designer to craft elegant products.
Requirements:
- Strong portfolio illustrating your process across User Research, Wireframing, and Prototyping.
- Expertise in Figma, Sketch, and Adobe design suites.
- Practical experience building and maintaining shared Design Systems.
- Ability to run Usability Testing sessions and translate feedback into UI iterations.
- Collaborative mindset working close with engineering.
`
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    industry: "Data & Tech",
    seoKeywords: ["AI resume review for data analyst", "Data analyst SQL resume keyword scanner", "ATS check tableau power bi"],
    targetKeywords: ["SQL", "Python", "Tableau", "Power BI", "Excel", "Data Analysis", "Data Visualization", "Predictive Modeling"],
    metaTitle: "Data Analyst ATS Resume Audit - Optimize Your Technical Skills",
    metaDescription: "Analyze your data analysis resume against top data science keywords. Check SQL, Python, Tableau, and Excel matches.",
    prefilledAtsScore: 58,
    defaultResume: `Robert Chen
robertchen@email.com | (555) 019-2834 | linkedin.com/in/robertchen

SUMMARY
Analytical thinker with experience processing large numbers and making reports. Skilled in spreadsheet management.

EXPERIENCE
Data Assistant | Analytics Group | 2024 - Present
- Managed spreadsheets and updated report tables weekly.
- Used SQL to extract numbers from internal databases.
- Helped build visual dashboards for sales figures.
- Checked data inputs for accuracy and consistency.

Junior Analyst | RetailMetric Inc. | 2022 - 2024
- Responsible for compiling sales performance files.
- Assisted teams with data queries.
- Made slide decks with charts for executive summaries.

EDUCATION
Bachelor of Science in Statistics | University of Analytics | 2018 - 2022
`,
    defaultJobDescription: `Title: Data Analyst

Requirements:
- Query databases using advanced SQL script techniques.
- Preprocess and inspect data using Python (Pandas/NumPy) or R.
- Build interactive visualizations and executive dashboards in Tableau or Power BI.
- Perform advanced Excel data analysis (vlookups, pivot tables, macros).
- Deliver data-driven insights through Data Visualization.
- Experience with predictive modeling or statistical forecasting is a plus.
`
  },
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    industry: "Finance",
    seoKeywords: ["Resume check financial modeling", "Corporate finance resume optimizer ATS", "Financial analyst career resume scan"],
    targetKeywords: ["Financial Modeling", "Excel", "Forecasting", "Budgeting", "Valuation", "Financial Analysis", "Accounting"],
    metaTitle: "Financial Analyst Resume Optimization Tool - AI Powered ATS Review",
    metaDescription: "Upload your finance resume to verify compatibility with corporate ATS algorithms. Scan for budgeting, modeling, and valuation terms.",
    prefilledAtsScore: 52,
    defaultResume: `Sarah Jenkins
sarahjenkins@email.com | (415) 888-9999 | linkedin.com/in/sarahj

SUMMARY
Finance graduate with a solid foundation in finance concepts and spreadsheet calculations.

EXPERIENCE
Financial Intern | Apex Wealth | 2024 - Present
- Helped create reports explaining monthly budgeting variances.
- Used Excel to build basic revenue forecasts.
- Assisted advisors in looking over company financial files.
- Responsible for entry of invoice data into general ledgers.

Administrative Assistant | Sterling Trust | 2022 - 2024
- Managed paperwork and schedules.
- Assisted with bookkeeping tasks.

EDUCATION
Bachelor of Science in Finance | State Business Academy | 2020 - 2024
`,
    defaultJobDescription: `Role: Financial Analyst

Responsibilities:
- Conduct thorough Financial Analysis on company operations and investment options.
- Create complex Financial Modeling spreadsheets to support budgeting and forecasting.
- Perform asset valuation audits and cost structure reviews.
- Coordinate accounting tasks and ensure reconciliation with general ledgers.
- Assist management with strategic planning and annual budget preparation.
`
  }
];
