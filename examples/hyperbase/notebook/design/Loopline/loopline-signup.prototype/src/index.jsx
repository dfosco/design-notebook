import { useFlowData } from '@dfosco/statefully/react'

import './prototype.css'
import Branding from './Branding'
import SignupForm from './SignupForm'

export default function StartupSignup() {
  const layoutDirection = useFlowData('branding.layoutDirection') ?? 'horizontal'
  const isVerticalLayout = layoutDirection === 'vertical'

  if (window.location.pathname.split('/').filter(Boolean).at(-1)==='form') return <main><SignupForm /></main>
  return (
    <main
      className={`grid min-h-screen grid-cols-1 ${
        isVerticalLayout ? 'lg:grid-rows-2' : 'lg:grid-cols-2'
      }`}
    >
      <Branding />
      <SignupForm />
    </main>
  )
}
