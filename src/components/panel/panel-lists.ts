function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function renumber(list: HTMLElement): void {
  const name = list.dataset['list'] ?? ''
  const dotted = new RegExp(`^${escapeRegExp(name)}\\.(?:\\d+|__i__)\\.`)
  const dashed = new RegExp(`^${escapeRegExp(name.replaceAll('.', '-'))}-(?:\\d+|__i__)-`)
  list.querySelectorAll<HTMLElement>(':scope > ol > [data-item]').forEach((item, index) => {
    for (const element of item.querySelectorAll<HTMLElement>('[name], [id], [for], [aria-describedby]')) {
      const named = element.getAttribute('name')
      if (named) element.setAttribute('name', named.replace(dotted, `${name}.${index}.`))
      for (const attribute of ['id', 'for', 'aria-describedby']) {
        const value = element.getAttribute(attribute)
        if (value) element.setAttribute(attribute, value.replace(dashed, `${name.replaceAll('.', '-')}-${index}-`))
      }
    }
  })
  const max = Number(list.dataset['max'] ?? Number.POSITIVE_INFINITY)
  const add = list.querySelector<HTMLButtonElement>(':scope > [data-add]')
  if (add) add.disabled = list.querySelectorAll(':scope > ol > [data-item]').length >= max
}

function announce(message: string): void {
  const status = document.querySelector('[data-panel-status]')
  if (status) status.textContent = message
}

function onClick(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLButtonElement)) return
  const list = target.closest<HTMLElement>('[data-list]')
  if (!list) return
  const items = list.querySelector<HTMLOListElement>(':scope > ol')
  const item = target.closest<HTMLLIElement>('[data-item]')
  if (target.dataset['add'] !== undefined && items) {
    const template = list.querySelector<HTMLTemplateElement>(':scope > template')
    if (template) items.append(template.content.cloneNode(true))
    announce('Elemento aggiunto in fondo alla lista.')
  } else if (target.dataset['remove'] !== undefined && item) {
    item.remove()
    announce('Elemento tolto.')
  } else if (target.dataset['move'] && item && items) {
    const sibling = target.dataset['move'] === '-1' ? item.previousElementSibling : item.nextElementSibling
    if (!sibling) return
    if (target.dataset['move'] === '-1') items.insertBefore(item, sibling)
    else items.insertBefore(sibling, item)
    target.focus()
    announce(target.dataset['move'] === '-1' ? 'Elemento spostato su.' : 'Elemento spostato giù.')
  }
  renumber(list)
}

document.addEventListener('click', onClick)
for (const list of document.querySelectorAll<HTMLElement>('[data-list]')) renumber(list)
