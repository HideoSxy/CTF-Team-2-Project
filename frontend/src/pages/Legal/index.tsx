import { LegalPage } from './LegalPage'
import { privacy } from '../../data/legal/privacy'
import { consent } from '../../data/legal/consent'
import { dissemination } from '../../data/legal/dissemination'
import { terms } from '../../data/legal/terms'

export function Privacy() {
  return <LegalPage doc={privacy} />
}

export function PersonalDataConsent() {
  return <LegalPage doc={consent} />
}

export function DisseminationConsent() {
  return <LegalPage doc={dissemination} />
}

export function Terms() {
  return <LegalPage doc={terms} />
}
