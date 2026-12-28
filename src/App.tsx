import WaitlistLanding from '@/components/WaitlistLanding'
import PrivacyPage from '@/pages/PrivacyPage'
import TermsPage from '@/pages/TermsPage'
import './styles.css'

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'

  if (pathname === '/privacy') return <PrivacyPage />
  if (pathname === '/terms') return <TermsPage />

  return <WaitlistLanding />
}
