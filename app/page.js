'use client';

import Link from 'next/link';
import { FaStethoscope, FaHeartbeat, FaUserMd, FaGraduationCap, FaArrowRight } from 'react-icons/fa';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100 to-emerald-200">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-emerald-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="bg-emerald-100 rounded-full p-2 mr-3">
                <FaStethoscope className="text-emerald-600 text-xl" />
              </div>
              <span className="text-xl font-bold text-gray-900">Bedside Clinical Lectures</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/auth/simple"
                className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
              >
                Quick Access
              </Link>
              <Link 
                href="/auth/simple"
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            {/* Main Icon */}
            <div className="mb-8">
              <div className="bg-emerald-100 rounded-full w-32 h-32 flex items-center justify-center mx-auto shadow-lg">
                <FaStethoscope className="text-emerald-600 text-6xl" />
              </div>
            </div>

            {/* Main Title */}
            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Bedside Clinical
              <span className="block text-emerald-600">Lectures</span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Advance your medical expertise with evidence-based clinical training, 
              expert-led workshops, and hands-on learning experiences designed for healthcare professionals.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link 
                href="/auth/simple"
                className="group bg-emerald-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center"
              >
                Start Learning
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                href="/auth/simple"
                className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-50 transition-all duration-200 shadow-lg hover:shadow-xl border-2 border-emerald-200 hover:border-emerald-300"
              >
                Quick Access
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500">
              <div className="flex items-center">
                <FaUserMd className="text-emerald-500 mr-2" />
                <span>Medical Professionals</span>
              </div>
              <div className="flex items-center">
                <FaGraduationCap className="text-emerald-500 mr-2" />
                <span>Evidence-Based</span>
              </div>
              <div className="flex items-center">
                <FaHeartbeat className="text-emerald-500 mr-2" />
                <span>Clinical Excellence</span>
              </div>
            </div>
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute inset-0 -z-10 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-emerald-600/20"></div>
          <div className="absolute top-20 left-10 w-32 h-32 bg-emerald-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-emerald-400 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Bedside Clinical Lectures?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive medical education designed to enhance your clinical skills and patient care expertise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-emerald-200 hover:shadow-xl transition-shadow">
              <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <FaUserMd className="text-emerald-600 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Expert-Led Training</h3>
              <p className="text-gray-600">
                Learn from experienced medical professionals and specialists in your field with proven clinical expertise.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-emerald-200 hover:shadow-xl transition-shadow">
              <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <FaGraduationCap className="text-emerald-600 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Evidence-Based Content</h3>
              <p className="text-gray-600">
                Access the latest clinical guidelines, research findings, and evidence-based practices in medicine.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-emerald-200 hover:shadow-xl transition-shadow">
              <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                <FaHeartbeat className="text-emerald-600 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Practical Skills</h3>
              <p className="text-gray-600">
                Develop hands-on clinical skills through interactive workshops and real-world case studies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-3xl p-12 shadow-2xl">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Transform Your Medical Practice?
            </h2>
            <p className="text-emerald-100 text-lg mb-8">
              Join thousands of healthcare professionals who have enhanced their clinical skills and patient care outcomes.
            </p>
            <Link 
              href="/auth/simple"
              className="inline-flex items-center bg-white text-emerald-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-50 transition-all duration-200 shadow-lg"
            >
              Start Your Journey Today
              <FaArrowRight className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-emerald-600 rounded-full p-3">
                <FaStethoscope className="text-white text-2xl" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-4">Bedside Clinical Lectures</h3>
            <p className="text-gray-400 mb-6">
              Advancing medical education through evidence-based clinical training
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-400">
              <span>© 2024 Bedside Clinical Lectures</span>
              <span>•</span>
              <span>Privacy Policy</span>
              <span>•</span>
              <span>Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
