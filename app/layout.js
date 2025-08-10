import './globals.css'
import { AuthProvider } from '../components/auth/AuthProvider'

export const metadata = {
  title: 'Bedside Clinical Lectures',
  description: 'Medical education platform for healthcare professionals',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
