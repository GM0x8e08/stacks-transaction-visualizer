import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface ErrorLogEntry {
  id: string;
  timestamp: number;
  level: ErrorSeverity;
  message: string;
  source: string;
  stack?: string;
  details?: Record<string, unknown>;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId?: string;
}

export interface ErrorLoggerConfig {
  enableConsoleLogging: boolean;
  enableLocalStorage: boolean;
  enableRemoteLogging: boolean;
  maxLogEntries: number;
  logRetentionDays: number;
  remoteEndpoint?: string;
}

class ErrorLogger {
  private config: ErrorLoggerConfig;
  private logEntries: ErrorLogEntry[] = [];
  private sessionId: string;

  constructor(config: Partial<ErrorLoggerConfig> = {}) {
    this.config = {
      enableConsoleLogging: true,
      enableLocalStorage: true,
      enableRemoteLogging: false,
      maxLogEntries: 100,
      logRetentionDays: 7,
      ...config,
    };
    this.sessionId = this.generateSessionId();
    this.loadFromLocalStorage();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateLogId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadFromLocalStorage(): void {
    if (!this.config.enableLocalStorage || typeof window === 'undefined') {
      return;
    }

    try {
      const stored = localStorage.getItem('errorLogs');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.logEntries = parsed.filter((entry: ErrorLogEntry) => {
          const entryAge = Date.now() - entry.timestamp;
          const maxAge = this.config.logRetentionDays * 24 * 60 * 60 * 1000;
          return entryAge < maxAge;
        });
      }
    } catch (error) {
      console.warn('Failed to load error logs from localStorage:', error);
    }
  }

  private saveToLocalStorage(): void {
    if (!this.config.enableLocalStorage || typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.setItem('errorLogs', JSON.stringify(this.logEntries));
    } catch (error) {
      console.warn('Failed to save error logs to localStorage:', error);
    }
  }

  private async sendToRemote(entry: ErrorLogEntry): Promise<void> {
    if (!this.config.enableRemoteLogging || !this.config.remoteEndpoint) {
      return;
    }

    try {
      const response = await fetch(this.config.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      });

      if (!response.ok) {
        throw new Error(`Remote logging failed: ${response.status}`);
      }
    } catch (error) {
      console.warn('Failed to send error log to remote endpoint:', error);
    }
  }

  private cleanupOldLogs(): void {
    const maxAge = this.config.logRetentionDays * 24 * 60 * 60 * 1000;
    const cutoffTime = Date.now() - maxAge;
    
    this.logEntries = this.logEntries.filter(entry => entry.timestamp > cutoffTime);
    
    // Also limit by count
    if (this.logEntries.length > this.config.maxLogEntries) {
      this.logEntries = this.logEntries
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, this.config.maxLogEntries);
    }
  }

  private formatConsoleMessage(entry: ErrorLogEntry): string {
    const timestamp = new Date(entry.timestamp).toISOString();
    const level = entry.level.toUpperCase();
    return `[${timestamp}] ${level} [${entry.source}]: ${entry.message}`;
  }

  private getConsoleMethod(level: ErrorSeverity): keyof Console {
    switch (level) {
      case 'low':
        return 'warn';
      case 'medium':
        return 'error';
      case 'high':
        return 'error';
      case 'critical':
        return 'error';
      default:
        return 'log';
    }
  }

  public log(
    message: string,
    level: ErrorSeverity = 'medium',
    source: string = 'Unknown',
    details?: Record<string, unknown>,
    stack?: string
  ): string {
    const logId = this.generateLogId();
    const entry: ErrorLogEntry = {
      id: logId,
      timestamp: Date.now(),
      level,
      message,
      source,
      stack,
      details,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Unknown',
      url: typeof window !== 'undefined' ? window.location.href : 'Unknown',
      sessionId: this.sessionId,
    };

    // Add to memory
    this.logEntries.push(entry);

    // Console logging
    if (this.config.enableConsoleLogging) {
      const consoleMethod = this.getConsoleMethod(level);
      const formattedMessage = this.formatConsoleMessage(entry);
      
      if (consoleMethod === 'error' && stack) {
        console.error(formattedMessage, stack);
      } else {
        (console[consoleMethod] as (message: string) => void)(formattedMessage);
      }

      if (details && Object.keys(details).length > 0) {
        console.log('Details:', details);
      }
    }

    // Save to localStorage
    this.saveToLocalStorage();

    // Send to remote (async, don't wait)
    if (this.config.enableRemoteLogging) {
      this.sendToRemote(entry).catch(() => {
        // Silent fail for remote logging
      });
    }

    // Cleanup old logs
    this.cleanupOldLogs();

    return logId;
  }

  public logError(
    error: Error,
    source: string = 'Unknown',
    details?: Record<string, unknown>
  ): string {
    return this.log(
      error.message,
      'high',
      source,
      { ...details, name: error.name },
      error.stack
    );
  }

  public getLogs(level?: ErrorSeverity, source?: string): ErrorLogEntry[] {
    let filtered = this.logEntries;

    if (level) {
      filtered = filtered.filter(entry => entry.level === level);
    }

    if (source) {
      filtered = filtered.filter(entry => entry.source === source);
    }

    return filtered.sort((a, b) => b.timestamp - a.timestamp);
  }

  public clearLogs(): void {
    this.logEntries = [];
    if (this.config.enableLocalStorage && typeof window !== 'undefined') {
      localStorage.removeItem('errorLogs');
    }
  }

  public exportLogs(): string {
    return JSON.stringify(this.logEntries, null, 2);
  }

  public updateConfig(newConfig: Partial<ErrorLoggerConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Create singleton instance
const errorLogger = new ErrorLogger({
  enableConsoleLogging: process.env.NODE_ENV === 'development',
  enableLocalStorage: true,
  enableRemoteLogging: false,
  maxLogEntries: 50,
  logRetentionDays: 3,
});

export default errorLogger;

// Convenience functions
export const logError = (error: Error, source?: string, details?: Record<string, unknown>) => {
  return errorLogger.logError(error, source, details);
};

export const logWarning = (message: string, source?: string, details?: Record<string, unknown>) => {
  return errorLogger.log(message, 'low', source, details);
};

export const logInfo = (message: string, source?: string, details?: Record<string, unknown>) => {
  return errorLogger.log(message, 'medium', source, details);
};

export const logCritical = (message: string, source?: string, details?: Record<string, unknown>) => {
  return errorLogger.log(message, 'critical', source, details);
};
