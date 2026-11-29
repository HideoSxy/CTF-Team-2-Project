// Приглушённые «обломки» CTF по краям первого экрана. Чисто декоративные, видны только на широких экранах.
const hexDump = [
  '00000000  7f 45 4c 46 02 01 01 00',
  '00000008  00 00 00 00 00 00 00 00',
  '00000010  03 00 3e 00 01 00 00 00',
  '00000018  40 10 00 00 00 00 00 00',
  '00000020  40 00 00 00 00 00 00 00',
  '00000028  e8 3a 00 00 00 00 00 00',
]

// Десятичные ASCII-коды: «flag{welcome}»
const asciiCodes = ['102 108 97 103 123', '119 101 108 99 111', '109 101 125']

const listing: { perms: string; name: string }[] = [
  { perms: 'drwxr-xr-x', name: 'forensics/' },
  { perms: 'drwxr-xr-x', name: 'crypto/' },
  { perms: 'drwxr-xr-x', name: 'web/' },
  { perms: 'drwxr-xr-x', name: 'reverse/' },
  { perms: '-rw-r--r--', name: 'README.md' },
  { perms: '-rw-r--r--', name: 'flag.txt' },
]

const base = 'pointer-events-none absolute select-none font-mono text-[15px] leading-7 max-2xl:hidden'
// Отступ от края: 140px на экране 1920px, на более узких – не меньше 2rem
const side = 'max(2rem, calc(50% - 820px))'

export function HeroDecor() {
  return (
    <div aria-hidden="true">
      <pre className={`${base} top-[34.4%] text-muted opacity-40`} style={{ left: side }}>
        {hexDump.join('\n')}
      </pre>
      <pre className={`${base} top-[67.7%] text-muted opacity-40`} style={{ left: side }}>
        {asciiCodes.join('\n')}
      </pre>
      <div className={`${base} top-[49%] text-muted`} style={{ right: side }}>
        {listing.map(({ perms, name }) => {
          const isFlag = name === 'flag.txt'
          return (
            <div key={name} className={`flex gap-[18px] ${isFlag ? 'font-medium text-accent-ink opacity-80' : 'opacity-40'}`}>
              <span>{perms}</span>
              <span>{name}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
