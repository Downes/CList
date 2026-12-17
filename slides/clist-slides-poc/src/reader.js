import { createSlidePresentation } from './presentation.js'

// Local navigation only. Never instantiate the editor, seed a slide or mutate Yjs.
export function createSlideReader(container, { document: doc, Y, catalogs, onError = () => {} }) {
  const targetDocument = container.ownerDocument
  const root = targetDocument.createElement('div'); root.className = 'clist-slides shared-slide-reader'
  const controls = targetDocument.createElement('nav'); controls.setAttribute('aria-label', 'Slides')
  const previous = targetDocument.createElement('button'), next = targetDocument.createElement('button')
  previous.className = next.className = 'btn btn-small btn-interior'
  previous.textContent = 'Previous'; next.textContent = 'Next'
  const position = targetDocument.createElement('span'), surface = targetDocument.createElement('div')
  position.setAttribute('aria-live', 'polite')
  controls.append(previous, position, next); root.append(controls, surface); container.append(root)
  let active = null, closed = false
  const model = createSlidePresentation({ getDocument: () => doc, Y, catalogs, status: text => onError(text) })
  function render() {
    if (closed) return
    try {
      const ids = model.slideIds()
      if (!ids.includes(active)) active = ids[0]
      const index = ids.indexOf(active)
      position.textContent = 'Slide ' + (index + 1) + ' of ' + ids.length
      previous.disabled = index <= 0; next.disabled = index >= ids.length - 1
      surface.replaceChildren(model.presenterSlide(active, targetDocument))
    } catch (error) {
      console.error('Could not render shared slides:', error)
      onError('The shared slides could not be displayed. Try opening the invitation again.')
    }
  }
  function move(offset) {
    if (closed) return
    const ids = model.slideIds(), index = ids.indexOf(active), id = ids[index + offset]
    if (id !== undefined) { active = id; render() }
  }
  previous.onclick = () => move(-1); next.onclick = () => move(1)
  doc.on('update', render); render()
  return { destroy() {
    if (closed) return
    closed = true; doc.off('update', render)
    previous.onclick = next.onclick = null; root.remove()
  } }
}
