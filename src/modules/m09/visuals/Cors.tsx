import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { corsAllows } from '../logic.ts'

const PAGE = 'https://www.shop.com'
const RULES = [
  { value: 'none', label: 'No rule', on: 'files', list: [] as string[] },
  { value: 'wrongside', label: 'Rule on the page\'s bucket', on: 'page', list: [] as string[] },
  { value: 'http', label: 'http://www.shop.com', on: 'files', list: ['http://www.shop.com'] },
  { value: 'exact', label: 'https://www.shop.com', on: 'files', list: ['https://www.shop.com'] },
  { value: 'star', label: '* (everybody)', on: 'files', list: ['*'] },
]

/** The browser asks, the other side answers with or without a letter. */
export function Cors() {
  const [pick, setPick] = useState('none')
  const [tool, setTool] = useState<'browser' | 'curl'>('browser')
  const rule = RULES.find((r) => r.value === pick)!
  const letter = corsAllows(rule.list, PAGE)
  const ok = letter || tool === 'curl'
  const say = tool === 'curl'
    ? 'curl is not a browser. It never checks CORS, so this test tells you nothing about the page.'
    : ok
      ? pick === 'star' ? 'Any website may now use these files. Fine for public fonts, too open for much else.' : 'The letter names exactly this origin, so the page may read the file.'
      : pick === 'http' ? 'http and https are different origins. The letter is for somebody else.' : pick === 'wrongside' ? 'The bucket with the page cannot give permission for another bucket.' : 'The file arrived without a letter, so the browser hides it from the page.'
  return (
    <>
      <p className="try">A page on {PAGE} loads a font from the bucket shop-files. Write the right letter.</p>
      <Choice label="AllowedOrigins in the CORS rule" value={pick} onChange={setPick} options={RULES} />
      <Choice label="Who asks for the file" value={tool} onChange={setTool} options={[{ value: 'browser', label: 'The page in a browser' }, { value: 'curl', label: 'curl on the command line' }]} />
      <svg className="role-art" viewBox="0 0 600 236" role="img" aria-label={say}>
        <Glyph name={tool === 'browser' ? 'screen' : 'server'} x={30} y={56} size={110} />
        <text className="s-text" x="86" y="196">{tool === 'browser' ? 'Browser' : 'curl'}</text>
        <path className="s-arrow on" d="M160 78h260m-14-9l14 9-14 9" />
        <text className="s-text s-small" x="290" y="64">Origin: https://www.shop.com</text>
        <path className={`s-arrow${ok ? ' on' : ''}`} d="M420 142H160m14-9l-14 9 14 9" />
        {letter ? <Glyph name="mail" x={266} y={118} size={48} /> : <text className="s-text s-small" x="290" y="130">no letter</text>}
        <Glyph name="bucket" x={440} y={56} size={104} />
        <text className="s-text" x="492" y="196">shop-files</text>
        {!ok && <path d="M52 66l66 60m0-60l-66 60" stroke="#e2483a" strokeWidth="9" />}
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{ok ? 'The file is used. ' : 'Blocked by the browser. '}</b>{say}</p>
    </>
  )
}
