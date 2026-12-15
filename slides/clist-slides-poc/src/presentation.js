import { prepareSlideCatalogs, validateShapeDefinition, validateThemeDefinition } from './catalogs.js'
import { slideFonts as fontFamilies } from './text-format.js'
import { renderPresenterText } from './presenter.js'

// Shared by editor previews/exports and the read-only invitation reader.
// Resolve the current document at each entry: editor snapshot loads replace it.
export function createSlidePresentation({ getDocument, Y, catalogs, status = () => {} }) {
const { shapes: shapeCatalog, themes: themeCatalog } = prepareSlideCatalogs(catalogs)
const fallbackShape = prepareSlideCatalogs().shapes.values().next().value
const embeddedShapes = new WeakMap(), SW = 1280, SH = 720
let doc, objects, pages, backgrounds, design
function refresh() {
  doc = getDocument()
  objects = doc.getMap('slide-objects'); pages = doc.getMap('slide-pages')
  backgrounds = doc.getMap('slide-backgrounds'); design = doc.getMap('slide-design')
}
function currentTheme() {
  const saved = design.get('theme')
  if (saved) { try { return validateThemeDefinition(saved) } catch (error) { /* Invalid incoming themes use safe defaults. */ } }
  return themeCatalog.values().next().value
}
function boxStyle(box) {
  const theme = currentTheme()
  const colour = (key, fallback) => /^#[0-9a-f]{6}$/i.test(box.get(key) || '') ? box.get(key) : fallback
  const width = Number(box.get('borderWidth'))
  return {
    fill: box.get('fillEnabled') === true,
    fillColour: colour('fillColour', box.get('kind') === 'shape' ? theme.fillColour : theme.background),
    border: box.get('borderEnabled') === true,
    borderColour: colour('borderColour', theme.borderColour),
    width: Number.isFinite(width) && width >= 1 && width <= 20 ? width : 2,
  }
}
function textStyle(box) {
  const theme = currentTheme()
  const size = Number(box.get('fontSize'))
  const colour = box.get('textColour')
  const align = box.get('textAlign')
  return {
    size: Number.isFinite(size) && size >= 8 && size <= 200 ? size : theme.fontSize,
    colour: typeof colour === 'string' && /^#[0-9a-f]{6}$/i.test(colour) ? colour : theme.textColour,
    align: ['left', 'center', 'right', 'justify'].includes(align) ? align : 'left',
    family: Object.prototype.hasOwnProperty.call(fontFamilies, box.get('fontFamily')) ? box.get('fontFamily') : theme.fontFamily,
  }
}
function objectLayer(box) {
  const value = box.get('layer')
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}
function orderedObjectIds(slideId = 'first') {
  return [...objects.keys()].filter(id => {
    const box = objects.get(id)
    return box instanceof Y.Map && (box.get('slide') || 'first') === slideId
  }).sort((a, b) => objectLayer(objects.get(a)) - objectLayer(objects.get(b)) || a.localeCompare(b))
}
function imageCrop(box) {
  const percent = key => {
    const value = box.get(key)
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 50
  }
  return { fit: box.get('imageFit') === 'cover' ? 'cover' : 'contain', x: percent('cropX'), y: percent('cropY') }
}
function cropImageSize(box, image) {
  const savedWidth = Number(box.get('cropImageWidth')), savedHeight = Number(box.get('cropImageHeight'))
  if (savedWidth > 0 && savedHeight > 0) return { width: savedWidth, height: savedHeight }
  const ratio = image?.naturalWidth > 0 ? image.naturalWidth / image.naturalHeight : Number(box.get('imageRatio')) || imageAspectRatio(box)
  const width = Math.max(box.get('width'), box.get('height') * ratio)
  return { width, height: width / ratio }
}
function styleImage(image, box, canvasImage = false) {
  const crop = imageCrop(box)
  image.style.objectFit = 'contain'
  image.style.objectPosition = crop.x + '% ' + crop.y + '%'
  if (crop.fit === 'cover') {
    image.style.objectFit = 'fill'
    const size = cropImageSize(box, image)
    image.style.position = 'absolute'
    image.style.width = canvasImage ? (size.width / 12.8) + 'cqw' : (100 * size.width / box.get('width')) + '%'
    image.style.height = canvasImage ? (size.height / 12.8) + 'cqw' : (100 * size.height / box.get('height')) + '%'
    image.style.left = canvasImage ? ((box.get('width') - size.width) * crop.x / 1280) + 'cqw' : ((box.get('width') - size.width) * crop.x / box.get('width')) + '%'
    image.style.top = canvasImage ? ((box.get('height') - size.height) * crop.y / 1280) + 'cqw' : ((box.get('height') - size.height) * crop.y / box.get('height')) + '%'
  } else {
    image.style.position = 'static'
    image.style.width = image.style.height = '100%'
    image.style.left = image.style.top = ''
  }
}
function shapeDefinition(box) {
  const embedded = box.get('shapeDefinition')
  if (embedded && typeof embedded === 'object') {
    if (!embeddedShapes.has(embedded)) {
      try { embeddedShapes.set(embedded, validateShapeDefinition(embedded)) }
      catch (error) {
        console.error('Invalid saved shape definition:', error)
        status('A saved shape definition is invalid; showing a fallback shape.', 'error')
        embeddedShapes.set(embedded, fallbackShape)
      }
    }
    return embeddedShapes.get(embedded)
  }
  return shapeCatalog.get(box.get('shapeType')) || fallbackShape
}
function drawShape(svg, box) {
  const ns = 'http://www.w3.org/2000/svg'
  const width = Math.max(1, Number(box.get('width')) || 1), height = Math.max(1, Number(box.get('height')) || 1)
  const appearance = boxStyle(box), definition = shapeDefinition(box)
  const stroke = appearance.border ? Math.min(appearance.width, width, height) : 0
  const [vx, vy, vw, vh] = definition.viewBox
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height)
  svg.setAttribute('preserveAspectRatio', 'none')
  const group = svg.ownerDocument.createElementNS(ns, 'g')
  group.setAttribute('transform', 'translate(' + stroke / 2 + ' ' + stroke / 2 + ') scale(' + Math.max(0.001, width - stroke) / vw + ' ' + Math.max(0.001, height - stroke) / vh + ') translate(' + -vx + ' ' + -vy + ')')
  for (const element of definition.elements) {
    const shape = svg.ownerDocument.createElementNS(ns, element.tag)
    for (const [key, value] of Object.entries(element.attributes)) shape.setAttribute(key, String(value))
    shape.setAttribute('fill', appearance.fill ? appearance.fillColour : 'none')
    shape.setAttribute('stroke', appearance.border ? appearance.borderColour : 'none')
    shape.setAttribute('vector-effect', 'non-scaling-stroke')
    shape.style.strokeWidth = (100 * stroke / width) + 'cqw'
    shape.setAttribute('stroke-linecap', 'round')
    shape.setAttribute('stroke-linejoin', 'round')
    group.append(shape)
  }
  svg.replaceChildren(group)
}
function slideBackground(id) {
  const colour = backgrounds.get(id)
  return typeof colour === 'string' && /^#[0-9a-f]{6}$/i.test(colour) ? colour : currentTheme().background
}
function slideIds() {
  return pages.size ? [...pages.keys()].sort((a, b) => (pages.get(a) - pages.get(b)) || a.localeCompare(b)) : ['first']
}
function safeImageSource(value) {
  return typeof value === 'string' && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(value) ? value : ''
}
function imageAspectRatio(box) {
  const ratio = Number(box.get('aspectRatio'))
  return Number.isFinite(ratio) && ratio > 0 ? ratio : Number(box.get('width')) / Number(box.get('height')) || 1
}
function presenterSlide(id, targetDocument) {
  const preview = targetDocument.createElement('div')
  preview.className = 'slide presenter-slide'
  preview.style.backgroundColor = slideBackground(id)
  preview.setAttribute('aria-label', 'Slide preview')
  for (const key of orderedObjectIds(id)) {
    const box = objects.get(key), node = targetDocument.createElement('div'), content = targetDocument.createElement('div')
    node.className = box.get('kind') === 'shape' ? 'slide-object shape-object' : box.get('kind') === 'image' ? 'slide-object image-object' : 'slide-object'
    node.style.left = (100 * box.get('x') / SW) + '%'
    node.style.top = (100 * box.get('y') / SH) + '%'
    node.style.width = (100 * box.get('width') / SW) + '%'
    node.style.height = (100 * box.get('height') / SH) + '%'
    node.style.transform = 'rotate(' + (Number(box.get('rotation')) || 0) + 'deg)'
    node.style.zIndex = String(orderedObjectIds(id).indexOf(key))
    if (box.get('kind') === 'image') {
      content.className = 'image-content'
      const image = targetDocument.createElement('img')
      image.src = safeImageSource(box.get('source'))
      image.alt = typeof box.get('alt') === 'string' ? box.get('alt') : ''
      styleImage(image, box, true)
      content.append(image)
    } else if (box.get('kind') === 'shape') {
      content.className = 'shape-content'
      const svg = targetDocument.createElementNS('http://www.w3.org/2000/svg', 'svg')
      drawShape(svg, box)
      content.append(svg)
    } else {
      content.className = 'text-content'
      const format = textStyle(box), appearance = boxStyle(box), text = targetDocument.createElement('div')
      node.style.setProperty('--slide-font-size', (format.size / 12.8) + 'cqw')
      node.style.fontFamily = fontFamilies[format.family]
      node.style.color = format.colour
      node.style.textAlign = format.align
      content.style.backgroundColor = appearance.fill ? appearance.fillColour : 'transparent'
      content.style.border = appearance.border ? (appearance.width / 12.8) + 'cqw solid ' + appearance.borderColour : 'none'
      text.className = 'tiptap'
      text.append(renderPresenterText(doc.getXmlFragment('slide-text-' + key), targetDocument))
      content.append(text)
    }
    node.append(content)
    preview.append(node)
  }
  return preview
}
return Object.fromEntries(Object.entries({currentTheme, boxStyle, textStyle, objectLayer, orderedObjectIds, imageCrop, cropImageSize, styleImage, shapeDefinition, drawShape, slideBackground, slideIds, safeImageSource, imageAspectRatio, presenterSlide}).map(([name, fn]) => [name, (...args) => { refresh(); return fn(...args) }]))
}
