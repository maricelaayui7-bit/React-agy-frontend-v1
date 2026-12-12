import React, { useState } from 'react';
import { Server, Lock, Users, Receipt, UserCheck, CheckCircle2 } from 'lucide-react';
import { WizardStepper, type WizardStepItem } from './WizardStepper';
import { WizardStep1Health } from './WizardStep1Health';
import { WizardStep2Auth } from './WizardStep2Auth';
import { WizardStep3Customers } from './WizardStep3Customers';
import { WizardStep4Invoices } from './WizardStep4Invoices';
import { WizardStep4Users } from './WizardStep4Users';
import { WizardStep5Summary } from './WizardStep5Summary';

const STEPS: WizardStepItem[] = [
  { id: 1, title: 'Diagnóstico', subtitle: 'Conexión Spring Boot', icon: Server },
  { id: 2, title: 'Autenticación', subtitle: 'Cookies & Roles', icon: Lock },
  { id: 3, title: 'Clientes', subtitle: 'CRUD & Jakarta', icon: Users },
  { id: 4, title: 'Facturación', subtitle: 'Facturas & Ítems', icon: Receipt },
  { id: 5, title: 'Usuarios', subtitle: 'Gestión ADMIN', icon: UserCheck },
  { id: 6, title: 'Resumen', subtitle: 'Vistas Finales', icon: CheckCircle2 },
];

export const WizardApp: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-4xl transition-colors">
          Asistente de Integración Frontend
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 transition-colors">
          Guía paso a paso para construir, validar y explorar la aplicación React conectada con la API Spring Boot.
        </p>
      </div>

      <WizardStepper steps={STEPS} currentStep={currentStep} onSelectStep={setCurrentStep} />

      <div className="transition-all duration-300">
        {currentStep === 1 && <WizardStep1Health onNext={() => setCurrentStep(2)} />}
        {currentStep === 2 && (
          <WizardStep2Auth onNext={() => setCurrentStep(3)} onPrev={() => setCurrentStep(1)} />
        )}
        {currentStep === 3 && (
          <WizardStep3Customers onNext={() => setCurrentStep(4)} onPrev={() => setCurrentStep(2)} />
        )}
        {currentStep === 4 && (
          <WizardStep4Invoices onNext={() => setCurrentStep(5)} onPrev={() => setCurrentStep(3)} />
        )}
        {currentStep === 5 && (
          <WizardStep4Users onNext={() => setCurrentStep(6)} onPrev={() => setCurrentStep(4)} />
        )}
        {currentStep === 6 && (
          <WizardStep5Summary
            onPrev={() => setCurrentStep(5)}
            onRestart={() => setCurrentStep(1)}
          />
        )}
      </div>
    </div>
  );
};
