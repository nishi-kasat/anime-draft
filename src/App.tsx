import { InfoModal } from './components/ui'
import AnimeSelect from './screens/AnimeSelect'
import CategorySelect from './screens/CategorySelect'
import ClashReveal from './screens/ClashReveal'
import Codex from './screens/Codex'
import Draft from './screens/Draft'
import Help from './screens/Help'
import ModeSelect from './screens/ModeSelect'
import Result from './screens/Result'
import { useGame } from './store'

/** Screen router / state machine: home → anime → roles → draft → clash → result. */
export default function App() {
  const screen = useGame((s) => s.screen)
  const hasDraft = useGame((s) => !!s.draft)
  const view = (() => {
    switch (screen) {
      case 'anime': return <AnimeSelect />
      case 'roles': return <CategorySelect />
      case 'draft': return hasDraft ? <Draft /> : <ModeSelect />
      case 'clash': return hasDraft ? <ClashReveal /> : <ModeSelect />
      case 'result': return hasDraft ? <Result /> : <ModeSelect />
      case 'codex': return <Codex />
      case 'help': return <Help />
      default: return <ModeSelect />
    }
  })()
  return <>{view}<InfoModal /></>
}
