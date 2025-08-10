'use client';

import MedicalAuthForms from '../../../components/auth/MedicalAuthForms';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      <MedicalAuthForms defaultTab="login" />
    </div>
  );
}
