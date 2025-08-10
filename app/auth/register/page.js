'use client';

import MedicalAuthForms from '../../../components/auth/MedicalAuthForms';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      <MedicalAuthForms defaultTab="register" />
    </div>
  );
}
