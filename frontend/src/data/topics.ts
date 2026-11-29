import type { IconName } from '../components/Icon'

export type Topic = { name: string; icon: IconName }

export const topics: Topic[] = [
  { name: 'Forensics', icon: 'terminal' },
  { name: 'Web', icon: 'globe' },
  { name: 'Cryptography', icon: 'lock' },
  { name: 'Reverse Engineering', icon: 'binary' },
  { name: 'Networking', icon: 'network' },
  { name: 'Misc', icon: 'puzzle' },
  { name: 'OSINT', icon: 'search' },
  { name: 'Pwn', icon: 'cpu' },
  { name: 'Steganography', icon: 'image' },
  { name: 'Mobile', icon: 'phone' },
]
