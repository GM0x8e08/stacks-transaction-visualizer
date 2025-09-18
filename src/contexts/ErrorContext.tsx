import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface ErrorState {
  errors: ErrorItem[];
  isGlobalError: boolean;
  globalError: ErrorItem | null;
}

export interface ErrorItem {
  id: string;
  message: string;
  severity: ErrorSeverity;
  timestamp: number;
  source: string;
  details?: string;
  stack?: string;
  retryable: boolean;
  dismissed: boolean;
}

export interface ErrorContextType {
  state: ErrorState;
  addError: (error: Omit<ErrorItem, 'id' | 'timestamp' | 'dismissed'>) => string;
  removeError: (id: string) => void;
  dismissError: (id: string) => void;
  clearAllErrors: () => void;
  setGlobalError: (error: Omit<ErrorItem, 'id' | 'timestamp' | 'dismissed'>) => void;
  clearGlobalError: () => void;
  retryError: (id: string, retryFn: () => void) => void;
}

type ErrorAction =
  | { type: 'ADD_ERROR'; payload: ErrorItem }
  | { type: 'REMOVE_ERROR'; payload: string }
  | { type: 'DISMISS_ERROR'; payload: string }
  | { type: 'CLEAR_ALL_ERRORS' }
  | { type: 'SET_GLOBAL_ERROR'; payload: ErrorItem }
  | { type: 'CLEAR_GLOBAL_ERROR' }
  | { type: 'RETRY_ERROR'; payload: string };

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

const generateErrorId = (): string => {
  return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const errorReducer = (state: ErrorState, action: ErrorAction): ErrorState => {
  switch (action.type) {
    case 'ADD_ERROR':
      return {
        ...state,
        errors: [...state.errors, action.payload],
      };
    case 'REMOVE_ERROR':
      return {
        ...state,
        errors: state.errors.filter(error => error.id !== action.payload),
      };
    case 'DISMISS_ERROR':
      return {
        ...state,
        errors: state.errors.map(error =>
          error.id === action.payload ? { ...error, dismissed: true } : error
        ),
      };
    case 'CLEAR_ALL_ERRORS':
      return {
        ...state,
        errors: [],
      };
    case 'SET_GLOBAL_ERROR':
      return {
        ...state,
        isGlobalError: true,
        globalError: action.payload,
      };
    case 'CLEAR_GLOBAL_ERROR':
      return {
        ...state,
        isGlobalError: false,
        globalError: null,
      };
    case 'RETRY_ERROR':
      return {
        ...state,
        errors: state.errors.filter(error => error.id !== action.payload),
      };
    default:
      return state;
  }
};

const initialState: ErrorState = {
  errors: [],
  isGlobalError: false,
  globalError: null,
};

interface ErrorProviderProps {
  children: ReactNode;
  maxErrors?: number;
}

export const ErrorProvider: React.FC<ErrorProviderProps> = ({ 
  children, 
  maxErrors = 10 
}) => {
  const [state, dispatch] = useReducer(errorReducer, initialState);

  const addError = useCallback((error: Omit<ErrorItem, 'id' | 'timestamp' | 'dismissed'>): string => {
    const errorId = generateErrorId();
    const errorItem: ErrorItem = {
      ...error,
      id: errorId,
      timestamp: Date.now(),
      dismissed: false,
    };

    // Limit the number of errors to prevent memory issues
    if (state.errors.length >= maxErrors) {
      // Remove the oldest error
      dispatch({ type: 'REMOVE_ERROR', payload: state.errors[0].id });
    }

    dispatch({ type: 'ADD_ERROR', payload: errorItem });

    // Auto-dismiss low severity errors after 5 seconds
    if (error.severity === 'low') {
      setTimeout(() => {
        dispatch({ type: 'DISMISS_ERROR', payload: errorId });
      }, 5000);
    }

    return errorId;
  }, [state.errors.length, maxErrors]);

  const removeError = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ERROR', payload: id });
  }, []);

  const dismissError = useCallback((id: string) => {
    dispatch({ type: 'DISMISS_ERROR', payload: id });
  }, []);

  const clearAllErrors = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL_ERRORS' });
  }, []);

  const setGlobalError = useCallback((error: Omit<ErrorItem, 'id' | 'timestamp' | 'dismissed'>) => {
    const errorId = generateErrorId();
    const errorItem: ErrorItem = {
      ...error,
      id: errorId,
      timestamp: Date.now(),
      dismissed: false,
    };
    dispatch({ type: 'SET_GLOBAL_ERROR', payload: errorItem });
  }, []);

  const clearGlobalError = useCallback(() => {
    dispatch({ type: 'CLEAR_GLOBAL_ERROR' });
  }, []);

  const retryError = useCallback((id: string, retryFn: () => void) => {
    dispatch({ type: 'RETRY_ERROR', payload: id });
    retryFn();
  }, []);

  const contextValue: ErrorContextType = {
    state,
    addError,
    removeError,
    dismissError,
    clearAllErrors,
    setGlobalError,
    clearGlobalError,
    retryError,
  };

  return (
    <ErrorContext.Provider value={contextValue}>
      {children}
    </ErrorContext.Provider>
  );
};

export const useError = (): ErrorContextType => {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
};

// Hook for adding errors with automatic source detection
export const useErrorHandler = () => {
  const { addError } = useError();

  const handleError = useCallback((
    error: Error | string,
    severity: ErrorSeverity = 'medium',
    source?: string,
    retryable: boolean = false
  ) => {
    const errorMessage = typeof error === 'string' ? error : error.message;
    const errorStack = typeof error === 'string' ? undefined : error.stack;
    // const errorName = typeof error === 'string' ? 'Error' : error.name;

    return addError({
      message: errorMessage,
      severity,
      source: source || 'Unknown',
      details: errorStack,
      retryable,
    });
  }, [addError]);

  return { handleError };
};

export default ErrorContext;
