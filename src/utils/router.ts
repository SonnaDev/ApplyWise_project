export type AppPath = 
  | 'home' 
  | 'resume-checker' 
  | 'ats-score-checker' 
  | 'resume-keyword-optimizer' 
  | 'job-match-analyzer' 
  | 'blog'
  | string;

export function getRouteFromHash(): { path: AppPath; subPath?: string } {
  const hash = window.location.hash || '#/home';
  const cleanHash = hash.replace(/^#\//, '');
  const segments = cleanHash.split('/');
  
  return {
    path: segments[0] || 'home',
    subPath: segments[1] // For programmatic SEO like resume-checker/software-engineer
  };
}

export function navigateToHash(path: string, subPath?: string) {
  let hashStr = `#/${path}`;
  if (subPath) {
    hashStr += `/${subPath}`;
  }
  window.location.hash = hashStr;
}

export function subscribeToHashChange(callback: (route: { path: AppPath; subPath?: string }) => void) {
  const handler = () => {
    callback(getRouteFromHash());
  };
  
  window.addEventListener('hashchange', handler);
  // Return cleanup function
  return () => {
    window.removeEventListener('hashchange', handler);
  };
}
