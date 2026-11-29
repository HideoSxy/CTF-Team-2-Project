import { Hero } from './Hero'
import { TerminalWindow } from './TerminalWindow'
import { WhatIsCtf } from './WhatIsCtf'
import { FirstFlag } from './FirstFlag'
import { Creators } from './Creators'

export function Landing() {
  return (
    <>
      <Hero />
      <section className="px-6 pb-24">
        <TerminalWindow />
      </section>
      <WhatIsCtf />
      <FirstFlag />
      <Creators />
    </>
  )
}
