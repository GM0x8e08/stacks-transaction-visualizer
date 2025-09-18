import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface ErrorReport {
  id: string;
  timestamp: number;
  error: {
    name: string;
    message: string;
    stack?: string;
  };
  context: {
    url: string;
    userAgent: string;
    viewport: {
      width: number;
      height: number;
    };
    sessionId: string;
    userId?: string;
  };
  severity: ErrorSeverity;
  source: string;
  metadata: {
    componentStack?: string;
    props?: Record<string, unknown>;
    state?: Record<string, unknown>;
    reduxState?: Record<string, unknown>;
    networkStatus?: 'online' | 'offline';
    memoryUsage?: number;
    performanceMetrics?: {
      loadTime: number;
      renderTime: number;
    };
  };
  tags: string[];
  fingerprint: string; // For grouping similar errors
}

export interface ErrorReporterConfig {
  enableReporting: boolean;
  enableConsoleLogging: boolean;
  enableLocalStorage: boolean;
  enableRemoteReporting: boolean;
  remoteEndpoint?: string;
  apiKey?: string;
  maxReports: number;
  reportRetentionDays: number;
  samplingRate: number; // 0-1, percentage of errors to report
  includeUserData: boolean;
  includePerformanceData: boolean;
  includeReduxState: boolean;
}

class ErrorReporter {
  private config: ErrorReporterConfig;
  private reports: ErrorReport[] = [];
  private sessionId: string;
  private userId?: string;

  constructor(config: Partial<ErrorReporterConfig> = {}) {
    this.config = {
      enableReporting: true,
      enableConsoleLogging: process.env.NODE_ENV === 'development',
      enableLocalStorage: true,
      enableRemoteReporting: false,
      maxReports: 100,
      reportRetentionDays: 7,
      samplingRate: 1.0,
      includeUserData: false,
      includePerformanceData: true,
      includeReduxState: false,
      ...config,
    };
    this.sessionId = this.generateSessionId();
    this.loadFromLocalStorage();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateReportId(): string {
    return `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateFingerprint(error: Error, source: string): string {
    // Create a fingerprint for grouping similar errors
    const key = `${error.name}:${error.message}:${source}`;
    return btoa(key).substr(0, 16);
  }

  private loadFromLocalStorage(): void {
    if (!this.config.enableLocalStorage || typeof window === 'undefined') {
      return;
    }

    try {
      const stored = localStorage.getItem('errorReports');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.reports = parsed.filter((report: ErrorReport) => {
          const reportAge = Date.now() - report.timestamp;
          const maxAge = this.config.reportRetentionDays * 24 * 60 * 60 * 1000;
          return reportAge < maxAge;
        });
      }
    } catch (error) {
      console.warn('Failed to load error reports from localStorage:', error);
    }
  }

  private saveToLocalStorage(): void {
    if (!this.config.enableLocalStorage || typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.setItem('errorReports', JSON.stringify(this.reports));
    } catch (error) {
      console.warn('Failed to save error reports to localStorage:', error);
    }
  }

  private async sendToRemote(report: ErrorReport): Promise<void> {
    if (!this.config.enableRemoteReporting || !this.config.remoteEndpoint) {
      return;
    }

    try {
      const response = await fetch(this.config.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` }),
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`Remote reporting failed: ${response.status}`);
      }
    } catch (error) {
      console.warn('Failed to send error report to remote endpoint:', error);
    }
  }

  private cleanupOldReports(): void {
    const maxAge = this.config.reportRetentionDays * 24 * 60 * 60 * 1000;
    const cutoffTime = Date.now() - maxAge;
    
    this.reports = this.reports.filter(report => report.timestamp > cutoffTime);
    
    // Also limit by count
    if (this.reports.length > this.config.maxReports) {
      this.reports = this.reports
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, this.config.maxReports);
    }
  }

  private getPerformanceMetrics(): { loadTime: number; renderTime: number } {
    if (!this.config.includePerformanceData || typeof window === 'undefined') {
      return { loadTime: 0, renderTime: 0 };
    }

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const loadTime = navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0;
    
    // Estimate render time (this is a simplified approach)
    const renderTime = performance.now();

    return { loadTime, renderTime };
  }

  private getMemoryUsage(): number {
    if (typeof window === 'undefined' || !('memory' in performance)) {
      return 0;
    }

    const { memory } = performance as any;
    return memory ? memory.usedJSHeapSize : 0;
  }

  public report(
    error: Error,
    source: string,
    severity: ErrorSeverity = 'medium',
    metadata: Partial<ErrorReport['metadata']> = {}
  ): string {
    if (!this.config.enableReporting) {
      return '';
    }

    // Apply sampling rate
    if (Math.random() > this.config.samplingRate) {
      return '';
    }

    const reportId = this.generateReportId();
    const fingerprint = this.generateFingerprint(error, source);

    const report: ErrorReport = {
      id: reportId,
      timestamp: Date.now(),
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      context: {
        url: typeof window !== 'undefined' ? window.location.href : 'Unknown',
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Unknown',
        viewport: {
          width: typeof window !== 'undefined' ? window.innerWidth : 0,
          height: typeof window !== 'undefined' ? window.innerHeight : 0,
        },
        sessionId: this.sessionId,
        userId: this.userId,
      },
      severity,
      source,
      metadata: {
        ...metadata,
        networkStatus: typeof navigator !== 'undefined' ? (navigator.onLine ? 'online' : 'offline') : undefined,
        memoryUsage: this.getMemoryUsage(),
        performanceMetrics: this.getPerformanceMetrics(),
      },
      tags: this.generateTags(error, source, severity),
      fingerprint,
    };

    // Add to memory
    this.reports.push(report);

    // Console logging
    if (this.config.enableConsoleLogging) {
      console.group(`🚨 Error Report: ${reportId}`);
      console.error('Error:', error);
      console.log('Source:', source);
      console.log('Severity:', severity);
      console.log('Context:', report.context);
      console.log('Metadata:', report.metadata);
      console.log('Tags:', report.tags);
      console.log('Fingerprint:', report.fingerprint);
      console.groupEnd();
    }

    // Save to localStorage
    this.saveToLocalStorage();

    // Send to remote (async, don't wait)
    if (this.config.enableRemoteReporting) {
      this.sendToRemote(report).catch(() => {
        // Silent fail for remote reporting
      });
    }

    // Cleanup old reports
    this.cleanupOldReports();

    return reportId;
  }

  private generateTags(error: Error, source: string, severity: ErrorSeverity): string[] {
    const tags: string[] = [];

    // Error type tags
    if (error.name) tags.push(`error:${error.name}`);
    if (error.message.includes('network')) tags.push('category:network');
    if (error.message.includes('api')) tags.push('category:api');
    if (error.message.includes('validation')) tags.push('category:validation');
    if (error.message.includes('permission')) tags.push('category:permission');

    // Source tags
    tags.push(`source:${source}`);

    // Severity tags
    tags.push(`severity:${severity}`);

    // Environment tags
    tags.push(`env:${process.env.NODE_ENV || 'unknown'}`);

    // Browser tags
    if (typeof window !== 'undefined') {
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      tags.push(`device:${isMobile ? 'mobile' : 'desktop'}`);
    }

    return tags;
  }

  public getReports(filters?: {
    severity?: ErrorSeverity;
    source?: string;
    since?: number;
    limit?: number;
  }): ErrorReport[] {
    let filtered = this.reports;

    if (filters?.severity) {
      filtered = filtered.filter(report => report.severity === filters.severity);
    }

    if (filters?.source) {
      filtered = filtered.filter(report => report.source === filters.source);
    }

    if (filters?.since) {
      filtered = filtered.filter(report => report.timestamp >= filters.since!);
    }

    if (filters?.limit) {
      filtered = filtered.slice(0, filters.limit);
    }

    return filtered.sort((a, b) => b.timestamp - a.timestamp);
  }

  public getErrorStats(): {
    total: number;
    bySeverity: Record<ErrorSeverity, number>;
    bySource: Record<string, number>;
    byFingerprint: Record<string, number>;
    recent: number; // last 24 hours
  } {
    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);

    const bySeverity: Record<ErrorSeverity, number> = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    };

    const bySource: Record<string, number> = {};
    const byFingerprint: Record<string, number> = {};

    this.reports.forEach(report => {
      bySeverity[report.severity]++;
      bySource[report.source] = (bySource[report.source] || 0) + 1;
      byFingerprint[report.fingerprint] = (byFingerprint[report.fingerprint] || 0) + 1;
    });

    return {
      total: this.reports.length,
      bySeverity,
      bySource,
      byFingerprint,
      recent: this.reports.filter(r => r.timestamp >= oneDayAgo).length,
    };
  }

  public clearReports(): void {
    this.reports = [];
    if (this.config.enableLocalStorage && typeof window !== 'undefined') {
      localStorage.removeItem('errorReports');
    }
  }

  public exportReports(): string {
    return JSON.stringify(this.reports, null, 2);
  }

  public setUserId(userId: string): void {
    this.userId = userId;
  }

  public updateConfig(newConfig: Partial<ErrorReporterConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Create singleton instance
const errorReporter = new ErrorReporter({
  enableReporting: true,
  enableConsoleLogging: process.env.NODE_ENV === 'development',
  enableLocalStorage: true,
  enableRemoteReporting: false,
  maxReports: 50,
  reportRetentionDays: 3,
  samplingRate: 1.0,
  includeUserData: false,
  includePerformanceData: true,
  includeReduxState: false,
});

export default errorReporter;

// Convenience functions
export const reportError = (
  error: Error,
  source: string,
  severity?: ErrorSeverity,
  metadata?: Partial<ErrorReport['metadata']>
) => {
  return errorReporter.report(error, source, severity, metadata);
};

export const getErrorStats = () => {
  return errorReporter.getErrorStats();
};

export const exportErrorReports = () => {
  return errorReporter.exportReports();
};
