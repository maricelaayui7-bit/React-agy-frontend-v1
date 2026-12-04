import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface WizardStepItem {
  id: number;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

interface WizardStepperProps {
  steps: WizardStepItem[];
  currentStep: number;
  onSelectStep: (stepId: number) => void;
}

export const WizardStepper: React.FC<WizardStepperProps> = ({
  steps,
  currentStep,
  onSelectStep,
}) => {
  const activeStep = steps.find((step) => step.id === currentStep);
  const progressPercent =
    steps.length > 1 ? ((currentStep - 1) / (steps.length - 1)) * 100 : 0;

  return (
    <nav aria-label="Pasos del asistente" className="mb-8">
      <div className="flex items-center justify-between relative px-2 sm:px-4">
        <div
          className="absolute top-5 sm:top-6 left-6 right-6 h-0.5 bg-slate-200 dark:bg-slate-800 -z-10 transition-colors"
          aria-hidden="true"
        >
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-500 transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {steps.map((step) => {
          const Icon = step.icon;
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep(step.id)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Paso ${step.id}: ${step.title}`}
              className="group flex flex-col items-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-slate-950 cursor-pointer"
            >
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-transform transition-colors shadow-xs ${
                  isCurrent
                    ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950/70 scale-105'
                    : isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 group-hover:border-indigo-300 dark:group-hover:border-indigo-700'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="mt-2 text-center hidden md:block">
                <p
                  className={`text-xs font-semibold ${
                    isCurrent
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : isCompleted
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">{step.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {activeStep && (
        <div className="mt-3 text-center md:hidden">
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Paso {activeStep.id} de {steps.length}: {activeStep.title}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{activeStep.subtitle}</p>
        </div>
      )}
    </nav>
  );
};
