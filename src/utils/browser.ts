export type BrowserType = 'Chrome' | 'Firefox' | 'Safari' | 'Edge' | 'Opera' | 'Other';

export function detectBrowser(): BrowserType {
  const ua = navigator.userAgent;
  
  if (ua.indexOf('Edg') > -1) {
    return 'Edge';
  } else if (ua.indexOf('OPR') > -1 || ua.indexOf('Opera') > -1) {
    return 'Opera';
  } else if (ua.indexOf('Chrome') > -1) {
    return 'Chrome';
  } else if (ua.indexOf('Safari') > -1) {
    return 'Safari';
  } else if (ua.indexOf('Firefox') > -1) {
    return 'Firefox';
  }
  
  return 'Other';
}
