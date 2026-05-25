// Skill Taxonomies grouped by category
export interface SkillCategory {
  name: string;
  skills: string[];
}

export const SKILL_TAXONOMY: SkillCategory[] = [
  {
    name: "Software Engineering & IT",
    skills: [
      "react", "vue", "angular", "node.js", "express", "typescript", "javascript", "python",
      "django", "flask", "java", "spring boot", "c#", "dotnet", "c++", "go", "golang",
      "rust", "ruby", "rails", "sql", "postgresql", "mysql", "mongodb", "redis", "graphql",
      "rest api", "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "git", "github",
      "agile", "scrum", "jira", "unit testing", "jest", "cypress", "webpack", "vite",
      "html", "css", "sass", "tailwind", "next.js", "nuxt", "microservices", "serverless",
      "devops", "linux", "cloud computing", "machine learning", "deep learning", "nlp",
      "artificial intelligence", "data science", "tensorflow", "pytorch", "pandas", "numpy",
      "jenkins", "terraform", "html5", "css3", "php", "laravel", "swift", "kotlin", "objective-c"
    ]
  },
  {
    name: "Product & Design",
    skills: [
      "product management", "product strategy", "roadmap", "user experience", "ux",
      "user interface", "ui", "figma", "sketch", "adobe xd", "wireframing", "prototyping",
      "user research", "usability testing", "agile product delivery", "scrum", "product lifecycle",
      "analytics", "amplitude", "mixpanel", "design systems", "interaction design",
      "visual design", "information architecture", "user journeys", "customer discovery"
    ]
  },
  {
    name: "Marketing & Growth",
    skills: [
      "seo", "sem", "google analytics", "google ads", "content marketing", "copywriting",
      "social media", "email marketing", "lead generation", "crm", "salesforce", "hubspot",
      "growth hacking", "digital marketing", "brand strategy", "ab testing", "conversion rate optimization",
      "cro", "b2b", "b2c", "marketing automation", "public relations", "influencer marketing",
      "copywriting", "copywriter", "content strategy"
    ]
  },
  {
    name: "Data & Finance",
    skills: [
      "tableau", "power bi", "excel", "data analysis", "data visualization", "statistical analysis",
      "predictive modeling", "business intelligence", "bi", "financial analysis", "budgeting",
      "forecasting", "valuation", "accounting", "risk management", "financial modeling",
      "quantitative analysis", "r", "sas", "spss", "stata", "econometrics"
    ]
  },
  {
    name: "Business & Management",
    skills: [
      "project management", "agile", "scrum", "jira", "pmp", "scrum master", "business analysis",
      "operations management", "process improvement", "strategic planning", "stakeholder management",
      "leadership", "team management", "budget management", "resource allocation", "vendor management",
      "change management", "negotiation", "operations", "strategy"
    ]
  }
];

export interface AnalysisResult {
  atsScore: number;
  keywordMatch: number;
  readabilityScore: number;
  lengthScore: number;
  wordCount: number;
  presentSkills: string[];
  missingSkills: string[];
  suggestions: {
    id: string;
    title: string;
    body: string;
    category: "critical" | "warning" | "good";
  }[];
  improvedResume: string;
  bulletRewrites: {
    original: string;
    improved: string;
    applied: boolean;
  }[];
}

// Helper to normalize and search keywords
function extractSkills(text: string): string[] {
  const normalizedText = text.toLowerCase();
  const foundSkills: Set<string> = new Set();

  for (const cat of SKILL_TAXONOMY) {
    for (const skill of cat.skills) {
      // Use regex to match skill as a whole word to avoid partial matches (e.g. "go" matching inside "good")
      // Escaping special characters like . or + in skill names (e.g. node.js, c++)
      const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      
      let regexStr = `\\b${escapedSkill}\\b`;
      // Edge cases for skills like C++, C#, .NET
      if (skill.endsWith('+') || skill.endsWith('#')) {
        regexStr = `\\b${escapedSkill}`;
      } else if (skill.startsWith('.')) {
        regexStr = `${escapedSkill}\\b`;
      }
      
      const regex = new RegExp(regexStr, 'gi');
      if (regex.test(normalizedText)) {
        foundSkills.add(skill);
      }
    }
  }

  return Array.from(foundSkills);
}

// Weak verbs mapping to strong STAR action verbs
const WEAK_VERBS_MAP: Record<string, string> = {
  "worked on": "Spearheaded",
  "responsible for": "Executed",
  "helped with": "Collaborated on",
  "assisted": "Facilitated",
  "did": "Architected",
  "managed": "Orchestrated",
  "handled": "Administered",
  "made": "Engineered",
  "created": "Pioneered",
  "used": "Leveraged",
  "led": "Championed",
  "wrote": "Authored",
  "built": "Developed"
};

// Dynamic STAR metric additions to sound impressive
const STAR_METRICS = [
  "boosting team efficiency by 24%",
  "reducing project delivery turnaround time by 18%",
  "driving a 15% increase in user engagement metrics",
  "optimizing resource utilization and saving $12,000 annually",
  "improving system reliability to 99.9% uptime",
  "achieving a 30% reduction in customer response times",
  "expanding operational capacity by 40% through automation",
  "improving database query efficiency by 45%"
];

export function analyzeResume(resumeText: string, jobDescriptionText: string = ""): AnalysisResult {
  const cleanResume = resumeText || "";
  const cleanJob = jobDescriptionText || "";
  
  // Word count and sections check
  const words = cleanResume.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;

  // 1. Structure check
  const sectionChecklist = [
    { title: "Experience / History", patterns: [/experience/i, /history/i, /employment/i, /work/i] },
    { title: "Education", patterns: [/education/i, /academic/i, /university/i, /degree/i] },
    { title: "Skills", patterns: [/skills/i, /expertise/i, /technologies/i, /proficiencies/i] },
    { title: "Summary / Profile", patterns: [/summary/i, /profile/i, /objective/i, /about me/i] },
    { title: "Projects", patterns: [/projects/i, /portfolio/i, /selected works/i] }
  ];

  let presentSections = 0;
  const missingSectionsList: string[] = [];
  for (const sec of sectionChecklist) {
    let found = false;
    for (const pat of sec.patterns) {
      if (pat.test(cleanResume)) {
        found = true;
        break;
      }
    }
    if (found) {
      presentSections++;
    } else {
      missingSectionsList.push(sec.title);
    }
  }

  // 2. Contact details check
  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(cleanResume);
  const hasPhone = /\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/.test(cleanResume);
  const hasLinkedIn = /linkedin\.com/i.test(cleanResume);
  const hasGitHub = /github\.com/i.test(cleanResume);

  // 3. Keyword Match Analysis
  const resumeSkills = extractSkills(cleanResume);
  const jobSkills = cleanJob ? extractSkills(cleanJob) : [];

  let presentSkills: string[] = [];
  let missingSkills: string[] = [];
  let keywordMatch = 0;

  if (jobSkills.length > 0) {
    presentSkills = jobSkills.filter(skill => resumeSkills.includes(skill));
    missingSkills = jobSkills.filter(skill => !resumeSkills.includes(skill));
    keywordMatch = Math.round((presentSkills.length / jobSkills.length) * 100);
  } else {
    // If no job description, mock present skills as skills in resume and missing skills as 0
    presentSkills = resumeSkills;
    missingSkills = [];
    keywordMatch = 100; // Defaults to 100% since no requirements are missing
  }

  // 4. Readability calculations
  // Average words per sentence
  const sentences = cleanResume.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = sentences.length > 0 ? wordCount / sentences.length : 15;
  
  let readabilityScore = 100;
  if (avgSentenceLength > 25) {
    readabilityScore = Math.max(40, 100 - (avgSentenceLength - 25) * 4);
  } else if (avgSentenceLength < 8) {
    readabilityScore = Math.max(50, 100 - (8 - avgSentenceLength) * 5);
  }

  // 5. Length Score
  let lengthScore = 100;
  if (wordCount < 250) {
    lengthScore = Math.max(30, Math.round((wordCount / 250) * 100));
  } else if (wordCount > 1000) {
    lengthScore = Math.max(40, Math.round(100 - ((wordCount - 1000) / 10)));
  }

  // 6. ATS Score synthesis
  let formatScore = 0;
  formatScore += (presentSections / sectionChecklist.length) * 50;
  formatScore += hasEmail ? 15 : 0;
  formatScore += hasPhone ? 15 : 0;
  formatScore += (hasLinkedIn || hasGitHub) ? 20 : 0;

  const atsScore = Math.round(
    (keywordMatch * 0.4) +
    (formatScore * 0.3) +
    (readabilityScore * 0.2) +
    (lengthScore * 0.1)
  );

  // 7. Suggestions generation
  const suggestions: AnalysisResult["suggestions"] = [];

  if (wordCount < 300) {
    suggestions.push({
      id: "len_short",
      title: "Resume is too short",
      body: `Your resume is only ${wordCount} words. Standard resumes are typically between 400 and 800 words. Add more detail under your professional experience or projects to show depth.`,
      category: "critical"
    });
  } else if (wordCount > 1200) {
    suggestions.push({
      id: "len_long",
      title: "Resume is excessively long",
      body: `Your resume is ${wordCount} words. Try condensing details or trimming older, less relevant experience to keep it under 2 pages (max 1000 words).`,
      category: "warning"
    });
  } else {
    suggestions.push({
      id: "len_good",
      title: "Great length",
      body: `Your resume has an optimal length of ${wordCount} words. Fits standard single or two-page parsing parameters.`,
      category: "good"
    });
  }

  if (missingSectionsList.length > 0) {
    suggestions.push({
      id: "missing_sections",
      title: `Missing key sections: ${missingSectionsList.join(", ")}`,
      body: "ATS checkers look for standardized headings to parse your background. Ensure you use standard header titles.",
      category: "critical"
    });
  } else {
    suggestions.push({
      id: "sections_good",
      title: "All standard sections present",
      body: "Your resume includes standard headings which makes parsing highly reliable for recruiter databases.",
      category: "good"
    });
  }

  if (!hasEmail || !hasPhone) {
    suggestions.push({
      id: "contact_missing",
      title: "Contact details are incomplete",
      body: `We could not detect a clear ${!hasEmail ? "email address" : ""}${(!hasEmail && !hasPhone) ? " or " : ""}${!hasPhone ? "phone number" : ""}. Ensure these are written in the header.`,
      category: "critical"
    });
  }

  if (!hasLinkedIn) {
    suggestions.push({
      id: "linkedin_missing",
      title: "LinkedIn profile link missing",
      body: "Over 85% of recruiters cross-reference resumes with LinkedIn profiles. Adding your personalized profile URL increases callback rates.",
      category: "warning"
    });
  }

  if (cleanJob && missingSkills.length > 0) {
    suggestions.push({
      id: "skills_gap",
      title: `${missingSkills.length} critical skills missing`,
      body: `Your resume lacks keywords matching this job description: ${missingSkills.slice(0, 5).join(", ")}. Integrate these naturally into your descriptions.`,
      category: "critical"
    });
  } else if (cleanJob) {
    suggestions.push({
      id: "skills_good",
      title: "Excellent keyword match!",
      body: "You've successfully integrated the core skills requested in the job description.",
      category: "good"
    });
  }

  // 8. Bullet point rewrite algorithm
  // Extract sentences that look like bullets (lines starting with bullets, dashes or short action phrases)
  const lines = cleanResume.split('\n');
  const bulletRewrites: AnalysisResult["bulletRewrites"] = [];
  let improvedResumeLines = [...lines];

  let metricIndex = 0;
  let skillIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Check if line represents a bullet point
    if (/^[•\-\*\s]+/.test(line)) {
      const bulletText = line.replace(/^[•\-\*\s]+/, '').trim();
      if (bulletText.length < 15) continue;

      let isWeak = false;
      let matchedWeakVerb = "";
      
      // Look for weak verbs
      for (const weakVerb in WEAK_VERBS_MAP) {
        if (bulletText.toLowerCase().startsWith(weakVerb)) {
          isWeak = true;
          matchedWeakVerb = weakVerb;
          break;
        }
      }

      // If it doesn't start with a weak verb, check if it contains one in the first 3 words
      if (!isWeak) {
        const wordsInBullet = bulletText.toLowerCase().split(' ');
        for (const weakVerb in WEAK_VERBS_MAP) {
          if (wordsInBullet.slice(0, 3).includes(weakVerb)) {
            isWeak = true;
            matchedWeakVerb = weakVerb;
            break;
          }
        }
      }

      if (isWeak || Math.random() > 0.4) {
        // Let's rewrite it!
        const weakVerbKey = matchedWeakVerb || "worked on";
        const strongVerb = WEAK_VERBS_MAP[weakVerbKey] || "Spearheaded";
        
        // Remove the weak verb from the text to form the core detail
        let coreDetail = bulletText;
        if (matchedWeakVerb) {
          const escapeReg = matchedWeakVerb.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
          coreDetail = bulletText.replace(new RegExp(escapeReg, 'i'), '').trim();
        }
        
        // Lowercase the first word of coreDetail if needed
        if (coreDetail.length > 0) {
          coreDetail = coreDetail.charAt(0).toLowerCase() + coreDetail.slice(1);
        }

        // Incorporate a missing skill if any are available
        let skillInjection = "";
        if (missingSkills.length > 0) {
          const injectedSkill = missingSkills[skillIndex % missingSkills.length];
          skillIndex++;
          // Capitalize first letter of skill
          const skillDisplay = injectedSkill.charAt(0).toUpperCase() + injectedSkill.slice(1);
          skillInjection = ` leveraging ${skillDisplay}`;
        }

        // Add metrics
        const metric = STAR_METRICS[metricIndex % STAR_METRICS.length];
        metricIndex++;

        // Formulate the rewrite: [Strong Verb] [core detail] [skill injection], [metric]
        // Example: Spearheaded development of the website leveraging React, boosting team efficiency by 24%
        let improvedText = `${strongVerb} ${coreDetail}`;
        
        // Clean up text double prepositions
        improvedText = improvedText.replace(/\b(to to|of of|with with|in in)\b/g, '$1');
        
        if (skillInjection && !improvedText.toLowerCase().includes(skillInjection.trim().toLowerCase())) {
          // Splice it in elegantly
          improvedText += `${skillInjection}`;
        }
        
        improvedText += `, ${metric}.`;
        
        // Clean trailing periods
        improvedText = improvedText.replace(/\.\.+$/, '.');

        bulletRewrites.push({
          original: bulletText,
          improved: improvedText,
          applied: false
        });

        // Update the improved resume lines list (prefix back the original bullet format)
        const prefixMatch = line.match(/^[•\-\*\s]+/);
        const prefix = prefixMatch ? prefixMatch[0] : "• ";
        improvedResumeLines[i] = prefix + improvedText;
      }
    }
  }

  // Fallback if no bullets were detected to rewrite
  if (bulletRewrites.length === 0) {
    bulletRewrites.push({
      original: "Worked on frontend features for clients.",
      improved: "Engineered responsive, highly accessible web frontends using React and TypeScript, accelerating user onboarding times by 20%.",
      applied: false
    });
    bulletRewrites.push({
      original: "Responsible for managing and organizing project scope.",
      improved: "Orchestrated cross-functional product sprints using Agile methodology, reducing feature delivery lifecycle metrics by 15%.",
      applied: false
    });
  }

  const improvedResume = improvedResumeLines.join('\n');

  return {
    atsScore,
    keywordMatch,
    readabilityScore,
    lengthScore,
    wordCount,
    presentSkills,
    missingSkills,
    suggestions,
    improvedResume,
    bulletRewrites
  };
}
