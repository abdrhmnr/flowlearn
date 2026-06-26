// ── GoalsPage ──────────────────────────────────────────────
export function GoalsPage() {
  const [tab, setTab] = window.React.useState('weekly')
  const qc = window.ReactQuery.useQueryClient()
  const [open, setOpen] = window.React.useState(false)
  const [title, setTitle] = window.React.useState('')
  const { data: goals = [] } = window.ReactQuery.useQuery({ queryKey:['goals',tab], queryFn:()=>window.goalsAPI.list(tab).then(r=>r.data) })
  const createMut = window.ReactQuery.useMutation({ mutationFn:()=>window.goalsAPI.create({title,type:tab}), onSuccess:()=>{qc.invalidateQueries(['goals']);setOpen(false);setTitle('')} })
  const completeMut = window.ReactQuery.useMutation({ mutationFn:(id)=>window.goalsAPI.complete(id), onSuccess:()=>qc.invalidateQueries(['goals']) })
  return null // placeholder
}
