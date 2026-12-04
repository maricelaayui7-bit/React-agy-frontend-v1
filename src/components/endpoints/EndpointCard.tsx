import React from 'react';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface EndpointItem {
  method: HttpMethod;
  path: string;
  description: React.ReactNode;
  codeSnippet?: string;
  accessLabel: string;
  accessVariant?: 'public' | 'auth' | 'admin';
  statusCodes: string;
}

const METHOD_BADGE_CLASSES: Record<HttpMethod, string> = {
  GET: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  POST: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300',
  PUT: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
  DELETE: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300',
};

const ACCESS_BADGE_CLASSES = {
  public: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  auth: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300',
  admin: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
};

export const EndpointCard: React.FC<EndpointItem> = ({
  method,
  path,
  description,
  codeSnippet,
  accessLabel,
  accessVariant = 'public',
  statusCodes,
}) => {
  return (
    <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
      <div className="flex items-start gap-3 min-w-0">
        <span
          className={`min-w-[60px] text-center px-2.5 py-1 rounded-md font-mono font-bold shrink-0 ${METHOD_BADGE_CLASSES[method]}`}
        >
          {method}
        </span>
        <div className="min-w-0">
          <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono break-all">
            {path}
          </code>
          <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{description}</p>
          {codeSnippet && (
            <div className="mt-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-200 dark:border-slate-700 overflow-x-auto">
              {codeSnippet}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <span className={`px-2.5 py-0.5 rounded-md font-medium ${ACCESS_BADGE_CLASSES[accessVariant]}`}>
          {accessLabel}
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
          {statusCodes}
        </span>
      </div>
    </div>
  );
};
