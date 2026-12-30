import type { CourseModule, ModuleContent, ModuleParts } from '../engine/types.ts'
import { catalog } from './catalog.ts'

// Each module is a separate download, so one module never slows down or breaks another.
const parts = import.meta.glob<{ default: ModuleParts }>('./m*/index.ts')
const contents = import.meta.glob<ModuleContent>('./m*/content.ts')

/** Modules that exist. The catalog lists the full plan. */
export const modules = catalog.filter((m) => `./${m.id}/index.ts` in parts)

export async function loadModule(id: string): Promise<CourseModule> {
  const meta = modules.find((m) => m.id === id)
  if (!meta) throw new Error(`No module ${id}`)
  return { ...meta, ...(await parts[`./${id}/index.ts`]()).default }
}

/** Text only, without pictures. Used by the mock exam. */
export async function loadAllContent() {
  return Promise.all(modules.map(async (meta) => ({ meta, content: await contents[`./${meta.id}/content.ts`]() })))
}
