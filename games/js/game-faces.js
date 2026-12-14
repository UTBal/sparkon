import { CONCEPTS } from './collection.mjs';

// Rendering reads the instance's edition. It never grants or changes ownership.
export function renderCardInstance(instance, {compact = false} = {}) {
  const id = instance.conceptId;
  const concept = CONCEPTS.find(entry => entry.id === id);
  const face = document.createElement('span');
  face.className = 'game-face';
  if (!concept) {
    face.textContent = 'Card unavailable';
    return face;
  }
  const edition = ['premium','hero'].includes(instance.edition) ? instance.edition : 'original';
  const name = edition[0].toUpperCase() + edition.slice(1);
  face.dataset.edition = edition;
  face.dataset.conceptId = id;
  const image = new Image(630,880);
  image.draggable = false;
  image.alt = compact ? '' : concept.name + ' · ' + name;
  image.addEventListener('error', () => {
    const fallback = document.createElement('span');
    fallback.className = 'face-fallback';
    fallback.textContent = concept.name + ' · ' + concept.formula;
    image.replaceWith(fallback);
  }, {once:true});
  image.src = '/spark08/faces/' + id + '-' + edition + '.webp';
  face.append(image);
  if (compact) return face;

  const item = document.createElement('figure');
  item.className = 'deck-item';
  const caption = document.createElement('figcaption');
  const title = document.createElement('strong');
  title.textContent = concept.name;
  const sub = document.createElement('span');
  sub.textContent = name;
  caption.append(title, sub);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'inspect-face';
  button.setAttribute('aria-label', 'Read ' + concept.name + ' · ' + name);
  button.setAttribute('aria-haspopup','dialog');
  button.append(face);
  button.addEventListener('click', () => {
    document.getElementById('inspectTitle').textContent = concept.name + ' · ' + name;
    document.getElementById('inspectFormula').textContent = concept.formula;
    document.getElementById('inspectRule').textContent = concept.rule;
    document.getElementById('inspectFace').replaceChildren(renderCardInstance(instance, {compact:true}));
    document.getElementById('inspect').showModal();
  });
  item.append(button, caption);
  return item;
}

// A delegated foil highlight also works for hands and packs added after load.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active;
function reset() {
  if (!active) return;
  active.classList.remove('lit');
  active = null;
}
function tilt(e) {
  if (reduced.matches) return;
  const face = e.target.closest('.game-face');
  if (face !== active) reset();
  if (!face) return;
  const rect = face.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  face.style.setProperty('--gx', x*100 + '%');
  face.style.setProperty('--gy', y*100 + '%');
  face.style.setProperty('--grx', (0.5-y)*12 + 'deg');
  face.style.setProperty('--gry', (x-0.5)*12 + 'deg');
  face.classList.add('lit');
  active = face;
}
document.addEventListener('pointerdown', tilt, {passive:true});
document.addEventListener('pointermove', tilt, {passive:true});
document.addEventListener('pointerout', e => { if (active && !active.contains(e.relatedTarget)) reset(); });
document.addEventListener('pointercancel', reset);
document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') reset(); });
window.addEventListener('blur', reset);
reduced.addEventListener('change', reset);

