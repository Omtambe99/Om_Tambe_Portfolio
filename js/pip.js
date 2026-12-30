;(() => {
  const widget = document.querySelector('#pip')
  const find = selector => widget.querySelector(selector)
  const launch = find('.pip-launch')
  const panel = find('#pip-chat')
  const feed = find('.pip-feed')
  const form = find('form')
  const input = find('input')
  let pending

  function add(parent,tag,style,text) {
    const el = document.createElement(tag)
    el.className = style
    el.textContent = text
    parent.append(el)
    return el
  }
  function toggle(open) {
    panel.hidden = !open
    launch.hidden = open
    launch.setAttribute('aria-expanded', String(open))
    if (open) input.focus({preventScroll:true})
    else launch.focus({preventScroll:true})
  }
  function reset() {
    pending?.abort()
    pending = null
    form.querySelector('button').disabled = false
    feed.replaceChildren()
    input.value = ''
    add(feed,'p','pip-reply','Hi, I’m Pip! Ask me about Om’s work or anything else.')
    const chips = add(feed,'div','pip-options','')
    for (const question of ['What projects has Om built?', 'How does RAG work?', 'What are Om’s skills?']) {
      add(chips,'button','',question).onclick = () => ask(question)
    }
  }
  async function ask(question) {
    question = question.trim()
    if (!question || pending) return
    const request = new AbortController()
    pending = request
    form.querySelector('button').disabled = true
    input.value = ''
    find('.pip-options')?.remove()
    add(feed,'p','pip-question',question)
    const reply = add(feed,'div','pip-reply','Thinking…')
    feed.scrollTop = feed.scrollHeight
    const timer = setTimeout(() => request.abort(), 14500)
    let result
    try {
      if (location.protocol === 'file:' || (location.port === '8173' && ['localhost','127.0.0.1'].includes(location.hostname))) throw Error()
      const response = await fetch('api/chat', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question}), signal:request.signal
      })
      if (!response.ok) throw Error()
      result = await response.json()
      if (!result.answer || !Array.isArray(result.sources)) throw Error()
    } catch {
      const {matches, personal} = omResume.search(question)
      result = omResume.localAnswer(matches, personal)
    } finally {
      clearTimeout(timer)
    }
    if (pending !== request) return
    pending = null
    form.querySelector('button').disabled = false
    reply.replaceChildren()
    const label = result.mode === 'gemini'
      ? (result.sources.length ? 'Gemini · Résumé' : 'Gemini')
      : (result.mode === 'local' ? 'Local résumé search' : 'Offline')
    add(reply,'span','pip-mode',label)
    add(reply,'div','',result.answer)
    for (const source of result.sources) {
      if (!document.getElementById(source.id)) continue
      const link = add(reply,'a','',source.title + ' ↗')
      link.href = '#' + source.id
      link.onclick = () => toggle(false)
    }
    feed.scrollTop = reply.offsetTop - 10
  }
  launch.onclick = () => toggle(true)
  find('.pip-close').onclick = () => toggle(false)
  find('.pip-clear').onclick = () => { reset(); input.focus() }
  form.onsubmit = event => { event.preventDefault(); ask(input.value) }
  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape' && !document.querySelector('dialog[open]')) toggle(false)
  })
  reset()
  widget.hidden = false
})()
