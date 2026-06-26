#!/usr/bin/env node
// This script creates all the individual route re-export files
import { writeFileSync } from 'fs'

const routes = {
  'flashcards': "import { flashcardsRouter as r } from './_combined.js'; export default r",
  'habits':     "import { habitsRouter as r }     from './_combined.js'; export default r",
  'youtube':    "import { youtubeRouter as r }    from './_combined.js'; export default r",
  'kanban':     "import { kanbanRouter as r }     from './_combined.js'; export default r",
  'projects':   "import { projectsRouter as r }   from './_combined.js'; export default r",
  'friends':    "import { friendsRouter as r }    from './_social.js';   export default r",
  'messages':   "import { messagesRouter as r }   from './_social.js';   export default r",
  'goals':      "import { goalsRouter as r }      from './_social.js';   export default r",
  'study-rooms':"import { studyRoomsRouter as r } from './_social.js';   export default r",
}

Object.entries(routes).forEach(([name, content]) => {
  writeFileSync(`/home/claude/flowlearn/backend/src/routes/${name}.js`, content + '\n')
  console.log(`✅ ${name}.js`)
})
