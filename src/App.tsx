import { useEffect, useState } from 'react'
import { Exam } from './engine/Exam.tsx'
import { Home } from './engine/Home.tsx'
import { Learn } from './engine/Learn.tsx'
import { Mock } from './engine/Mock.tsx'
import { Recall } from './engine/Recall.tsx'
import { Sheet } from './engine/Sheet.tsx'
import type { CourseModule } from './engine/types.ts'
import { useStored } from './engine/useStored.ts'
import { loadModule, modules } from './modules/index.ts'

const VIEWS = [
  { id: 'learn', label: 'Learn' },
  { id: 'recall', label: 'Recall' },
  { id: 'exam', label: 'Exam' },
  { id: 'sheet', label: 'Cheat sheet' },
]

/** Address formats: #/  #/mock  #/m01/learn/places */
function readHash() {
  const [page, view, concept] = location.hash.replace(/^#\/?/, '').split('/')
  if (page === 'mock') return { page: 'mock' as const }
  const meta = modules.find((m) => m.id === page)
  if (!meta) return { page: 'home' as const }
  return { page: 'module' as const, meta, view: VIEWS.some((v) => v.id === view) ? view : 'learn', concept }
}

export function App() {
  const [route, setRoute] = useState(readHash)
  const [module, setModule] = useState<CourseModule | null>(null)
  const [failed, setFailed] = useState('')
  const [expert, setExpert] = useStored('expert', false)
  const wanted = route.page === 'module' ? route.meta.id : null
  const ready = wanted !== null && module?.id === wanted ? module : null

  useEffect(() => {
    const onHash = () => setRoute(readHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!wanted) return
    let current = true
    setFailed('')
    loadModule(wanted).then((m) => current && setModule(m), (e) => { console.error(e); if (current) setFailed(wanted) })
    return () => { current = false }
  }, [wanted])

  useEffect(() => {
    if (route.page === 'module' && !ready) return
    const target = route.page === 'module' && route.concept ? document.getElementById(route.concept) : null
    if (target) target.scrollIntoView()
    else scrollTo({ top: 0, behavior: 'instant' })
  }, [route, ready])

  return (
    <>
      <header className="top">
        <a className="brand" href="#/">AWS Cloud City</a>
        {route.page === 'module' ? (
          <>
            <select id="module-menu" aria-label="Module" value={route.meta.id} onChange={(e) => { location.hash = `#/${e.target.value}/${route.view}` }}>
              {modules.map((m) => <option key={m.id} value={m.id}>{m.number}. {m.title}</option>)}
            </select>
            <nav aria-label="Views">
              {VIEWS.map((v) => (
                <a key={v.id} href={`#/${route.meta.id}/${v.id}`} aria-current={v.id === route.view ? 'page' : undefined}>{v.label}</a>
              ))}
            </nav>
            {route.view === 'learn' && (
              <label className="switch">
                <input id="expert-notes" type="checkbox" checked={expert} onChange={(e) => setExpert(e.target.checked)} />
                <span>Expert notes</span>
              </label>
            )}
          </>
        ) : (
          <nav aria-label="Course">
            <a href="#/" aria-current={route.page === 'home' ? 'page' : undefined}>Modules</a>
            <a href="#/mock" aria-current={route.page === 'mock' ? 'page' : undefined}>Mock exam</a>
          </nav>
        )}
      </header>
      {route.page === 'home' && <main><Home /></main>}
      {route.page === 'mock' && <main><Mock /></main>}
      {route.page === 'module' && (ready ? (
        <main key={ready.id}>
          {route.view === 'learn' && <Learn module={ready} expert={expert} />}
          {route.view === 'recall' && <Recall module={ready} />}
          {route.view === 'exam' && <Exam module={ready} />}
          {route.view === 'sheet' && <Sheet module={ready} />}
        </main>
      ) : (
        <main className="band"><p role="status">{failed ? 'This module could not be loaded. Reload the page to try again.' : 'Loading the module.'}</p></main>
      ))}
    </>
  )
}
