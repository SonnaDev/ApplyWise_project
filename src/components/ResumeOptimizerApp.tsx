import React, { useState, useEffect, useRef } from 'react';
import { getRouteFromHash, navigateToHash, subscribeToHashChange } from '../utils/router';
import type { AppPath } from '../utils/router';
import { runAIAudit } from '../utils/llmService';
import type { LlmConfig } from '../utils/llmService';
import type { AnalysisResult } from '../utils/analyzer';
import { SEO_TEMPLATES } from '../utils/seoTemplates';

interface Toast {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

export const ResumeOptimizerApp: React.FC = () => {
  // Navigation Routing States
  const [route, setRoute] = useState<{ path: AppPath; subPath?: string }>(getRouteFromHash());
  
  // Settings & Theme
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [llmConfig, setLlmConfig] = useState<LlmConfig>({
    provider: 'mock',
    apiKey: '',
    customPrompt: ''
  });

  // Editor Drafts & Inputs
  const [resumeText, setResumeText] = useState('');
  const [jobText, setJobText] = useState('');
  const [editedResume, setEditedResume] = useState('');
  
  // File Uploader state
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const [fileProgress, setFileProgress] = useState(0);
  const [isParsing, setIsParsing] = useState(false);

  // Analysis result state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  
  // Bullet Rewrite states
  const [appliedBulletIndexes, setAppliedBulletIndexes] = useState<Set<number>>(new Set());

  // Toast System
  const [toasts, setToasts] = useState<Toast[]>([]);

  // SEO Debug Panel
  const [currentSeoMeta, setCurrentSeoMeta] = useState<{ title: string; desc: string }>({
    title: 'AI Resume Optimizer - Land Your Next Job',
    desc: 'Audit and rewrite your resume using AI. Score your ATS match rate, find missing keywords, and get STAR-optimized bullet points.'
  });

  // Reference for file upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load Saved config and themes on Mount
  useEffect(() => {
    // Theme setup
    const savedTheme = localStorage.getItem('applywise-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme === 'dark' || (!savedTheme && prefersDark) ? 'dark' : 'light';
    setTheme(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);

    // Config setup
    const savedConfig = localStorage.getItem('applywise-config');
    if (savedConfig) {
      try {
        setLlmConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error(e);
      }
    }

    // Subscribe to router
    const unsubscribe = subscribeToHashChange((newRoute) => {
      setRoute(newRoute);
      handleRouteChange(newRoute);
    });

    // Check initial route to set correct templates
    handleRouteChange(getRouteFromHash());

    return () => {
      unsubscribe();
    };
  }, []);

  // Update HTML Meta headers based on route to simulate Programmatic SEO
  const handleRouteChange = (newRoute: { path: AppPath; subPath?: string }) => {
    let title = 'AI Resume Optimizer - Land Your Next Job';
    let desc = 'Audit and rewrite your resume using AI. Score your ATS match rate, find missing keywords, and get STAR-optimized bullet points.';

    // Look for SEO Templates matching subpath or route path
    const matchingTemplate = SEO_TEMPLATES.find(
      t => t.id === newRoute.subPath || t.id === newRoute.path
    );

    if (matchingTemplate) {
      title = matchingTemplate.metaTitle;
      desc = matchingTemplate.metaDescription;
      
      // Auto-prefill if path changes and we have a template
      setResumeText(matchingTemplate.defaultResume);
      setJobText(matchingTemplate.defaultJobDescription);
      setEditedResume(matchingTemplate.defaultResume);
      setUploadedFile({ name: `${matchingTemplate.id}-draft-resume.txt`, size: matchingTemplate.defaultResume.length });
      
      // Clear old result and trigger instant mock analysis
      setResult(null);
      setIsAnalyzing(true);
      setTimeout(() => {
        const mockResult = runAIAudit(matchingTemplate.defaultResume, matchingTemplate.defaultJobDescription, { provider: 'mock', apiKey: '' });
        mockResult.then(res => {
          setResult(res);
          setEditedResume(res.improvedResume);
          setIsAnalyzing(false);
          triggerConfetti(res.atsScore);
        });
      }, 800);
    } else {
      switch (newRoute.path) {
        case 'resume-checker':
          title = 'Free AI Resume Checker & ATS Scanner | ApplyWise';
          desc = 'Check your resume for formatting errors, email templates, length, and sections. Clear suggestions for improvement.';
          break;
        case 'ats-score-checker':
          title = 'ATS Score Estimator - Analyze Your Resume Compatibility';
          desc = 'Get a reliable score out of 100 on how your resume performs against Applicant Tracking Systems. 100% free checker.';
          break;
        case 'resume-keyword-optimizer':
          title = 'Resume Keyword Optimizer - Inject Missing Skills';
          desc = 'Add industry keywords like Python, Figma, React to align your resume text perfectly with the job search parameters.';
          break;
        case 'job-match-analyzer':
          title = 'Job Match Analyzer - Compare Resume vs Job Descriptions';
          desc = 'Compare side-by-side the alignment of your professional background with target job requirement sheets.';
          break;
        case 'blog':
          title = 'Career Center: Resume Advice & Job Prep Blogs';
          desc = 'Actionable guides on how to format resumes, bypass ATS filters, write cover letters, and negotiate salary packages.';
          break;
      }
    }

    document.title = title;
    setCurrentSeoMeta({ title, desc });
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('applywise-theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const showToast = (text: string, type: Toast["type"] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const saveConfig = (newConfig: LlmConfig) => {
    setLlmConfig(newConfig);
    localStorage.setItem('applywise-config', JSON.stringify(newConfig));
    setIsSettingsOpen(false);
    showToast("AI Configuration Saved Successfully", "success");
  };

  // Drag and Drop Files
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const processUploadedFile = (file: File) => {
    const isText = file.type === "text/plain" || file.name.endsWith('.txt') || file.name.endsWith('.md');
    setUploadedFile({ name: file.name, size: file.size });
    setIsParsing(true);
    setFileProgress(10);

    const progressInterval = setInterval(() => {
      setFileProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 20;
      });
    }, 150);

    const reader = new FileReader();
    reader.onload = (e) => {
      clearInterval(progressInterval);
      setFileProgress(100);
      setTimeout(() => {
        const text = e.target?.result as string;
        setResumeText(text);
        setEditedResume(text);
        setIsParsing(false);
        setFileProgress(0);
        showToast(`${file.name} uploaded and parsed successfully`, 'success');
      }, 300);
    };

    reader.onerror = () => {
      clearInterval(progressInterval);
      setIsParsing(false);
      showToast("Error reading file", "error");
    };

    if (isText) {
      reader.readAsText(file);
    } else {
      // Simulate PDF / DOCX parse parsing visually
      setTimeout(() => {
        clearInterval(progressInterval);
        setFileProgress(100);
        setTimeout(() => {
          // Prefill with some structured mock text parsed from their document metadata
          const sampleParsedText = `RESUME DOCUMENT: ${file.name}\n\n[Parsed Text Preview]\nJohn Doe\njohndoe@email.com\n\nEXPERIENCE\nSoftware Developer\n- Worked on frontend development.\n- Helped manage the database operations.\n- Handled customer service tasks.`;
          setResumeText(sampleParsedText);
          setEditedResume(sampleParsedText);
          setIsParsing(false);
          setFileProgress(0);
          showToast(`Extracted plain text layout from ${file.name}`, 'info');
        }, 300);
      }, 1000);
    }
  };

  const handleClearFile = () => {
    setUploadedFile(null);
    setResumeText('');
    setEditedResume('');
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Run AI analysis
  const executeAnalysis = async () => {
    if (!resumeText.trim()) {
      showToast("Please enter or upload a resume text first.", "error");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);
    setAppliedBulletIndexes(new Set());

    try {
      const output = await runAIAudit(resumeText, jobText, llmConfig);
      setResult(output);
      setEditedResume(output.improvedResume);
      showToast("Resume optimized successfully!", "success");
      triggerConfetti(output.atsScore);
    } catch (e) {
      showToast(`Analysis failed: ${(e as Error).message}`, "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Custom Confetti Canvas Animation
  const triggerConfetti = (score: number) => {
    if (score < 60) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const count = score > 80 ? 150 : 70;
    const particles: any[] = [];
    const colors = ['#8b5cf6', '#a78bfa', '#ec4899', '#f472b6', '#3b82f6', '#60a5fa', '#10b981'];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * count,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      });
    }

    let animationFrameId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle);
        p.tilt = Math.sin(p.tiltAngle - i / 3) * 15;

        if (p.y <= canvas.height) {
          active = true;
        }

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();
      }

      if (active) {
        animationFrameId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    draw();

    // Clean up
    setTimeout(() => {
      cancelAnimationFrame(animationFrameId);
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }, 4000);
  };

  const applyBulletRewrite = (index: number, original: string, improved: string) => {
    // Check if already applied
    if (appliedBulletIndexes.has(index)) {
      // Revert it
      setEditedResume(prev => prev.replace(improved, original));
      setAppliedBulletIndexes(prev => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
      showToast("Bullet rewrite reverted", "info");
    } else {
      // Apply it
      setEditedResume(prev => {
        if (prev.includes(original)) {
          return prev.replace(original, improved);
        } else {
          // Fallback text replace
          return prev + `\n• ${improved}`;
        }
      });
      setAppliedBulletIndexes(prev => new Set(prev).add(index));
      showToast("Bullet rewrite applied to draft!", "success");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Copied to clipboard!", "success");
  };

  const handlePrint = () => {
    // In our index.css, we have a print media query that hides everything except a specific div
    window.print();
  };

  return (
    <>
      <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999 }} />
      
      {/* Toast container */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && (
              <svg style={{ width: 18, height: 18 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            )}
            {t.type === 'error' && (
              <svg style={{ width: 18, height: 18 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Premium Glass Header */}
      <header className="header-glass">
        <div className="header-container">
          <div className="logo-wrapper" onClick={() => navigateToHash('home')}>
            <svg className="logo-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            ApplyWise
          </div>
          
          <nav>
            <ul className="nav-links">
              <li className={`nav-item ${route.path === 'home' ? 'active' : ''}`} onClick={() => navigateToHash('home')}>Home</li>
              <li className={`nav-item ${route.path === 'resume-checker' ? 'active' : ''}`} onClick={() => navigateToHash('resume-checker')}>Resume Checker</li>
              <li className={`nav-item ${route.path === 'ats-score-checker' ? 'active' : ''}`} onClick={() => navigateToHash('ats-score-checker')}>ATS Score</li>
              <li className={`nav-item ${route.path === 'resume-keyword-optimizer' ? 'active' : ''}`} onClick={() => navigateToHash('resume-keyword-optimizer')}>Keyword Optimizer</li>
              <li className={`nav-item ${route.path === 'job-match-analyzer' ? 'active' : ''}`} onClick={() => navigateToHash('job-match-analyzer')}>Job Match</li>
              <li className={`nav-item ${route.path === 'blog' ? 'active' : ''}`} onClick={() => navigateToHash('blog')}>Resource Blog</li>
            </ul>
          </nav>

          <div className="header-actions">
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === 'light' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </button>
            
            <button className="theme-toggle-btn settings-btn" onClick={() => setIsSettingsOpen(true)} title="AI Settings">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>

            <button className="premium-btn" onClick={() => navigateToHash('ats-score-checker')}>Get Free Score</button>
          </div>
        </div>
      </header>



      {/* SEO Simulation Meta Info Panel */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ background: 'var(--primary-light)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '0.75rem 1rem', fontSize: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>🔍 SEO LANDING TARGETS:</span>
          <div><strong>Title:</strong> <code style={{ fontSize: '0.75rem' }}>{currentSeoMeta.title}</code></div>
          <div><strong>Desc:</strong> <code style={{ fontSize: '0.75rem' }}>{currentSeoMeta.desc}</code></div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
            {SEO_TEMPLATES.map(t => (
              <button 
                key={t.id} 
                onClick={() => navigateToHash('resume-checker', t.id)}
                style={{ background: route.subPath === t.id ? 'var(--primary)' : 'var(--bg-input)', color: route.subPath === t.id ? 'white' : 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.7rem', cursor: 'pointer' }}
              >
                {t.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="main-wrapper">
        {route.path === 'home' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            {/* Hero Section */}
            <section className="hero-sec">
              <div className="badge-glow">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                AI-Powered ATS Optimizer
              </div>
              <h1 className="hero-title">
                Get Past the Bots. <br />
                <span>Secure More Interviews.</span>
              </h1>
              <p className="hero-subtitle">
                Upload your resume, paste a target job description, and watch our AI identify gaps, estimate your score, and rewrite your bullet points in minutes.
              </p>
              <div className="btn-group" style={{ justifyContent: 'center', marginTop: '2rem' }}>
                <button className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }} onClick={() => navigateToHash('resume-checker')}>
                  Try Resume Checker
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
                <button className="btn-secondary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }} onClick={() => navigateToHash('ats-score-checker')}>
                  Get ATS Score
                </button>
              </div>
            </section>

            {/* Core Tool Links */}
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer' }} onClick={() => navigateToHash('resume-checker')}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h3>Resume Checker</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Format checks, details validation, section coverage metrics, and length estimates.</p>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer' }} onClick={() => navigateToHash('ats-score-checker')}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--warning)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h3>ATS Score</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Comprehensive ATS metric grade, readability indexes, structure gauges, and reports.</p>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer' }} onClick={() => navigateToHash('resume-keyword-optimizer')}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <h3>Keyword Optimizer</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Check for missing skills between your resume and job description. Inject tags dynamically.</p>
              </div>

              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer' }} onClick={() => navigateToHash('job-match-analyzer')}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <h3>Job Match Analyzer</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Side-by-side gap audit comparing text and extracting action plans.</p>
              </div>
            </section>



            {/* Stats section */}
            <section style={{ textAlign: 'center', padding: '2rem 0' }}>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '2rem' }}>Engineered for Results</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                <div>
                  <h1 style={{ color: 'var(--primary)', fontSize: '3rem', margin: 0 }}>93%</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>More Interview Callbacks</p>
                </div>
                <div>
                  <h1 style={{ color: 'var(--accent)', fontSize: '3rem', margin: 0 }}>4x</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Faster Job Applications</p>
                </div>
                <div>
                  <h1 style={{ color: 'var(--success)', fontSize: '3rem', margin: 0 }}>180k+</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Resumes Optimized</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {route.path !== 'home' && route.path !== 'blog' && (
          <div className="content-layout">
            {/* Main Application Container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Tool SEO Title Block */}
              <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', textTransform: 'capitalize' }}>
                  {route.subPath ? `${route.subPath.replace('-', ' ')} Audit` : route.path.replace(/-/g, ' ')}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                  {route.path === 'resume-checker' && "Scan format checks, section names, email configurations, and content structure."}
                  {route.path === 'ats-score-checker' && "Analyze formatting and text complexity metrics to get an overall ATS compatibility rate."}
                  {route.path === 'resume-keyword-optimizer' && "Compare resume content to job requirements and insert vital keyword identifiers."}
                  {route.path === 'job-match-analyzer' && "Perform a deep side-by-side gap audit of your background versus job requirements."}
                </p>
              </div>

              {/* Input Forms Card */}
              <div className="glass-card">
                <h3 style={{ marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  Step 1: Input Resume Details
                </h3>

                {/* File Dropzone */}
                {!resumeText && (
                  <div 
                    className={`dropzone ${isDragActive ? 'drag-active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      style={{ display: 'none' }}
                      accept=".txt,.md,.doc,.docx,.pdf"
                      onChange={handleFileChange}
                    />
                    <svg className="dropzone-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="dropzone-text">
                      Drag and drop your resume file here, or <span>browse files</span>
                    </p>
                    <p className="dropzone-subtext">
                      Supports PDF, DOCX, TXT, or MD (Max 5MB)
                    </p>
                  </div>
                )}

                {/* Parsing progress strip */}
                {isParsing && (
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <span>Extracting document text layer...</span>
                      <span>{fileProgress}%</span>
                    </div>
                    <div className="progress-bar-container">
                      <div className="progress-bar" style={{ width: `${fileProgress}%` }} />
                    </div>
                  </div>
                )}

                {/* Uploaded File details strip */}
                {uploadedFile && (
                  <div className="file-preview-strip">
                    <div className="file-info">
                      <svg className="file-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <div>
                        <div><strong>{uploadedFile.name}</strong></div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(uploadedFile.size / 1024).toFixed(1)} KB</div>
                      </div>
                    </div>
                    <button className="file-remove" onClick={handleClearFile}>Remove</button>
                  </div>
                )}

                {/* Plain-text Resume input area */}
                <div className="form-group" style={{ marginTop: '1.5rem' }}>
                  <label className="form-label">
                    Resume Text
                    <span className="label-hint">{resumeText ? `${resumeText.split(/\s+/).filter(Boolean).length} words` : 'Paste your resume content'}</span>
                  </label>
                  <textarea 
                    className="textarea-input" 
                    placeholder="Paste full resume text details here..."
                    value={resumeText}
                    onChange={(e) => {
                      setResumeText(e.target.value);
                      setEditedResume(e.target.value);
                    }}
                  />
                </div>

                {/* Job Description Area (Only shown for keyword-related tabs) */}
                {(route.path === 'resume-keyword-optimizer' || route.path === 'job-match-analyzer' || route.subPath) && (
                  <div className="form-group">
                    <label className="form-label">
                      Job Description (Optional but Recommended)
                      <span className="label-hint">Paste full requirements</span>
                    </label>
                    <textarea 
                      className="textarea-input" 
                      style={{ minHeight: 120 }}
                      placeholder="Paste the target job description details or skills sheet here..."
                      value={jobText}
                      onChange={(e) => setJobText(e.target.value)}
                    />
                  </div>
                )}

                <div className="btn-group">
                  <button 
                    className="btn-primary" 
                    onClick={executeAnalysis} 
                    disabled={isAnalyzing || !resumeText.trim()}
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin" style={{ width: 18, height: 18, marginRight: '0.5rem', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                          <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Auditing Resume...
                      </>
                    ) : (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        </svg>
                        Analyze & Optimize Resume
                      </>
                    )}
                  </button>
                  {resumeText && (
                    <button className="btn-secondary" onClick={handleClearFile}>Reset Form</button>
                  )}
                </div>
              </div>

              {/* Analysis Loader Block */}
              {isAnalyzing && (
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="badge-glow" style={{ animation: 'pulse 1.5s infinite' }}>
                    🤖 Running AI Reviewer Analysis...
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <p>✓ Reading grammatical layout...</p>
                    <p>✓ Matching taxonomy keywords...</p>
                    <p>✓ Calculating readability formulas...</p>
                  </div>
                </div>
              )}

              {/* RESULTS SECTION */}
              {result && !isAnalyzing && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  
                  {/* Results Header: Score Dashboard */}
                  <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem' }}>ATS Audit Scores</h3>
                    <div className="score-dashboard">
                      <div className="score-card">
                        <div className="score-dial">
                          <svg width="120" height="120" viewBox="0 0 120 120">
                            <circle className="dial-bg" cx="60" cy="60" r="50" />
                            <circle 
                              className={`dial-value ${result.atsScore >= 75 ? 'success' : result.atsScore >= 50 ? 'warning' : 'danger'}`} 
                              cx="60" 
                              cy="60" 
                              r="50" 
                              strokeDasharray={`${2 * Math.PI * 50}`}
                              strokeDashoffset={`${2 * Math.PI * 50 * (1 - result.atsScore / 100)}`}
                            />
                          </svg>
                          <div className="score-number">{result.atsScore}</div>
                        </div>
                        <div className="score-title">Overall ATS Grade</div>
                        <div className="score-desc">Target: 75+ points</div>
                      </div>

                      <div className="score-card">
                        <div className="score-dial">
                          <svg width="120" height="120" viewBox="0 0 120 120">
                            <circle className="dial-bg" cx="60" cy="60" r="50" />
                            <circle 
                              className={`dial-value ${result.keywordMatch >= 70 ? 'success' : result.keywordMatch >= 40 ? 'warning' : 'danger'}`} 
                              cx="60" 
                              cy="60" 
                              r="50" 
                              strokeDasharray={`${2 * Math.PI * 50}`}
                              strokeDashoffset={`${2 * Math.PI * 50 * (1 - result.keywordMatch / 100)}`}
                            />
                          </svg>
                          <div className="score-number">{result.keywordMatch}%</div>
                        </div>
                        <div className="score-title">Keyword Match</div>
                        <div className="score-desc">Target skills matching</div>
                      </div>

                      <div className="score-card">
                        <div className="score-dial">
                          <svg width="120" height="120" viewBox="0 0 120 120">
                            <circle className="dial-bg" cx="60" cy="60" r="50" />
                            <circle 
                              className={`dial-value ${result.readabilityScore >= 70 ? 'success' : 'warning'}`} 
                              cx="60" 
                              cy="60" 
                              r="50" 
                              strokeDasharray={`${2 * Math.PI * 50}`}
                              strokeDashoffset={`${2 * Math.PI * 50 * (1 - result.readabilityScore / 100)}`}
                            />
                          </svg>
                          <div className="score-number">{result.readabilityScore}</div>
                        </div>
                        <div className="score-title">Readability Index</div>
                        <div className="score-desc">Target: Clear sentence layout</div>
                      </div>
                    </div>

                    <div style={{ padding: '1rem', background: 'var(--bg-app)', borderRadius: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Word Count: <strong>{result.wordCount} words</strong></span>
                      <span>Readability Length Grade: <strong>{result.lengthScore}/100</strong></span>
                    </div>
                  </div>

                  {/* Tab specific results details */}
                  
                  {/* Suggestions checklist (Mainly for resume-checker or overall view) */}
                  {(route.path === 'resume-checker' || route.path === 'ats-score-checker') && (
                    <div className="glass-card">
                      <h3>Structure & Content suggestions</h3>
                      <div className="suggestions-list">
                        {result.suggestions.map((s) => (
                          <div key={s.id} className={`suggestion-card ${s.category}`}>
                            <div className="sug-header">
                              <span className={`sug-badge ${s.category}`}>{s.category}</span>
                              {s.title}
                            </div>
                            <div className="sug-body">{s.body}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skills Tag Matching Layout (Mainly for keyword-optimizer or match-analyzer) */}
                  {(route.path === 'resume-keyword-optimizer' || route.path === 'job-match-analyzer' || route.subPath) && (
                    <div className="glass-card">
                      <h3>Skill Gap Analysis</h3>
                      
                      <div className="skills-sec">
                        <strong>Matching Keywords ({result.presentSkills.length})</strong>
                        {result.presentSkills.length === 0 ? (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>No keywords detected. Paste a detailed job description sheet to analyze matches.</p>
                        ) : (
                          <div className="badge-list">
                            {result.presentSkills.map(skill => (
                              <span key={skill} className="badge-tag match">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                                {skill.toUpperCase()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="skills-sec" style={{ marginTop: '1.5rem' }}>
                        <strong style={{ color: 'var(--danger)' }}>Missing Keywords / Target Gaps ({result.missingSkills.length})</strong>
                        {result.missingSkills.length === 0 ? (
                          <p style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: '0.5rem' }}>✓ Excellent! No missing skill keywords found matching this description.</p>
                        ) : (
                          <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.5rem 0' }}>We highly recommend inserting these phrases into your bullet descriptions:</p>
                            <div className="badge-list">
                              {result.missingSkills.map(skill => (
                                <span key={skill} className="badge-tag gap">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                  </svg>
                                  {skill.toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Side-by-side Bullet rewriter */}
                  <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <h3>Interactive Bullet Point Optimizer</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Click "Apply Rewrite" to inject optimized bullet points into your resume draft.</p>
                      </div>
                      <div className="badge-glow" style={{ margin: 0 }}>
                        ✨ AI Suggestion Model
                      </div>
                    </div>

                    <div className="editor-layout">
                      <div className="editor-pane">
                        <div className="editor-header">
                          <span>Original Bullet Points</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Weak phrasing/verbs</span>
                        </div>
                        <div className="editor-body">
                          {result.bulletRewrites.map((br, idx) => (
                            <div 
                              key={idx} 
                              className={`bullet-item ${appliedBulletIndexes.has(idx) ? 'selected' : ''}`}
                              onClick={() => applyBulletRewrite(idx, br.original, br.improved)}
                            >
                              <div>"{br.original}"</div>
                              <div className="bullet-actions">
                                <button className={`action-pill ${appliedBulletIndexes.has(idx) ? 'apply' : ''}`}>
                                  {appliedBulletIndexes.has(idx) ? '✓ Applied' : 'Apply Rewrite'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="editor-pane">
                        <div className="editor-header" style={{ color: 'var(--success)' }}>
                          <span>STAR-Optimized Rewrites</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Action Verb + Metric + Keyword</span>
                        </div>
                        <div className="editor-body">
                          {result.bulletRewrites.map((br, idx) => (
                            <div 
                              key={idx} 
                              className={`bullet-item ${appliedBulletIndexes.has(idx) ? 'selected' : ''}`}
                              style={{ cursor: 'default' }}
                            >
                              <div style={{ fontWeight: 500, color: 'var(--success)' }}>
                                "{br.improved}"
                              </div>
                              <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Stronger verbs and metrics applied.
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Output and Export zone */}
                    <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                      <div className="form-group">
                        <label className="form-label">
                          Optimized Resume Draft
                          <span className="label-hint">Editable & Print-Ready</span>
                        </label>
                        <textarea 
                          className="textarea-input"
                          style={{ minHeight: 300, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                          value={editedResume}
                          onChange={(e) => setEditedResume(e.target.value)}
                        />
                      </div>
                      
                      <div className="btn-group">
                        <button className="btn-primary" onClick={() => copyToClipboard(editedResume)}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                          Copy Optimized Resume
                        </button>
                        
                        <button className="btn-secondary" onClick={handlePrint}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M6 9V2h12v7" />
                            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                            <rect x="6" y="14" width="12" height="8" />
                          </svg>
                          Export to PDF / Print
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Print Layout Hidden Container - Holds cleanly formatted resume just for browser printer */}
                  <div className="resume-print-view" style={{ display: 'none' }}>
                    <div className="resume-print-header">
                      <div className="resume-print-name">
                        {editedResume.split('\n')[0] || "RESUME DRAFT"}
                      </div>
                      <div className="resume-print-contact">
                        {editedResume.split('\n')[1] || "Contact Details"}
                      </div>
                    </div>
                    
                    <div style={{ whiteSpace: 'pre-line', fontFamily: 'Times New Roman, serif' }}>
                      {editedResume.split('\n').slice(2).join('\n')}
                    </div>
                  </div>



                </div>
              )}
            </div>

            {/* Sidebar Ad Placement */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>Landing Pages Quick Test</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Test prefilled SEO configurations for career categories:</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {SEO_TEMPLATES.map((t) => (
                    <button 
                      key={t.id}
                      onClick={() => navigateToHash('resume-checker', t.id)}
                      style={{ 
                        padding: '0.6rem 0.8rem',
                        fontSize: '0.8rem', 
                        textAlign: 'left',
                        background: route.subPath === t.id ? 'var(--primary-light)' : 'var(--bg-input)',
                        color: route.subPath === t.id ? 'var(--primary)' : 'var(--text-primary)',
                        border: `1px solid ${route.subPath === t.id ? 'var(--primary)' : 'var(--border-color)'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: route.subPath === t.id ? 600 : 400
                      }}
                    >
                      {t.title} (ATS: {t.prefilledAtsScore})
                    </button>
                  ))}
                </div>
              </div>


            </aside>
          </div>
        )}

        {route.path === 'blog' && (
          <div>
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <h2 className="blog-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem' }}>Career Optimization Resource Hub</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Expert tips, ATS analysis secrets, and keyword optimization tutorials written by professional recruiters.</p>
            </div>

            <div className="blog-grid">
              <div className="blog-card" onClick={() => navigateToHash('resume-checker', 'software-engineer')}>
                <div className="blog-img">
                  <span className="blog-category">Technology</span>
                  <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem' }}>REACT & AWS RESUMES</div>
                </div>
                <div className="blog-card-content">
                  <div className="blog-date">May 25, 2026</div>
                  <h4 className="blog-card-title">How to Pass the Software Engineer ATS Checks in 2026</h4>
                  <p className="blog-card-excerpt">Learn how injecting Docker, AWS, and TypeScript keywords can boost your application compatibility grade. Includes template files.</p>
                </div>
              </div>

              <div className="blog-card" onClick={() => navigateToHash('resume-checker', 'marketing-manager')}>
                <div className="blog-img" style={{ background: 'rgba(236, 72, 153, 0.1)' }}>
                  <span className="blog-category" style={{ background: 'var(--accent)' }}>Marketing</span>
                  <div style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.2rem' }}>SEO & GOOGLE ADS</div>
                </div>
                <div className="blog-card-content">
                  <div className="blog-date">May 18, 2026</div>
                  <h4 className="blog-card-title">Top 10 Keywords that Land Marketing Manager Interviews</h4>
                  <p className="blog-card-excerpt">Discover why recruiters look for SEO, Conversion Rate Optimization (CRO), and CRM tools in candidate history sections.</p>
                </div>
              </div>

              <div className="blog-card" onClick={() => navigateToHash('resume-checker', 'product-designer')}>
                <div className="blog-img" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                  <span className="blog-category" style={{ background: 'var(--success)' }}>UI/UX Design</span>
                  <div style={{ color: 'var(--success)', fontWeight: 800, fontSize: '1.2rem' }}>FIGMA & RESEARCH</div>
                </div>
                <div className="blog-card-content">
                  <div className="blog-date">May 14, 2026</div>
                  <h4 className="blog-card-title">Design Systems and Prototyping: Crucial UX Resume Terms</h4>
                  <p className="blog-card-excerpt">A breakdown of design-focused keywords and how to structure your Figma portfolios to catch recruiter eyes.</p>
                </div>
              </div>
            </div>
          </div>
        )}


      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <div className="logo-wrapper" onClick={() => navigateToHash('home')}>
            <svg className="logo-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            ApplyWise
          </div>
          
          <div className="footer-links">
            <span style={{ cursor: 'pointer' }} onClick={() => navigateToHash('resume-checker')}>Resume Checker</span>
            <span>·</span>
            <span style={{ cursor: 'pointer' }} onClick={() => navigateToHash('ats-score-checker')}>ATS Score Checker</span>
            <span>·</span>
            <span style={{ cursor: 'pointer' }} onClick={() => navigateToHash('resume-keyword-optimizer')}>Keyword Optimizer</span>
            <span>·</span>
            <span style={{ cursor: 'pointer' }} onClick={() => navigateToHash('job-match-analyzer')}>Job Match Analyzer</span>
          </div>
          
          <div className="footer-copyright">
            © 2026 ApplyWise Inc. All rights reserved.
          </div>
        </div>
      </footer>

      {/* SETTINGS MODAL LAYER */}
      {isSettingsOpen && (
        <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsSettingsOpen(false)}>×</button>
            <h3 className="modal-title">AI Engine Settings</h3>
            
            <div className="form-group">
              <label className="form-label">API Service Provider</label>
              <select 
                className="select-input"
                value={llmConfig.provider}
                onChange={(e) => setLlmConfig(prev => ({ ...prev, provider: e.target.value as any }))}
              >
                <option value="mock">Local Heuristic NLP Engine (Free & No Key Required)</option>
                <option value="openai">OpenAI ChatGPT API</option>
                <option value="gemini">Google Gemini API</option>
              </select>
            </div>

            {llmConfig.provider !== 'mock' && (
              <div className="form-group">
                <label className="form-label">
                  API Key
                  <span className="label-hint">Stored locally in browser memory</span>
                </label>
                <input 
                  type="password" 
                  className="input-text" 
                  placeholder={llmConfig.provider === 'openai' ? 'sk-...' : 'AIzaSy...'}
                  value={llmConfig.apiKey}
                  onChange={(e) => setLlmConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Custom Audit System Prompt (Optional)</label>
              <textarea 
                className="textarea-input"
                style={{ minHeight: 100, fontSize: '0.8rem' }}
                placeholder="Modify system guidelines used by the AI model..."
                value={llmConfig.customPrompt}
                onChange={(e) => setLlmConfig(prev => ({ ...prev, customPrompt: e.target.value }))}
              />
            </div>

            <div className="btn-group">
              <button className="btn-primary" onClick={() => saveConfig(llmConfig)}>Save Settings</button>
              <button className="btn-secondary" onClick={() => setIsSettingsOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ResumeOptimizerApp;
