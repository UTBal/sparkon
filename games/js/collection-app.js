import { initialize, whenReady, signIn, signOut, getAuth, initErrorMessage } from './auth.js';
import {
  loadOrCreateCollection, watchCollection, openPackPilot, guestStarter
} from './deck.js';
import { renderCardInstance } from './game-faces.js';
import { ensureUserProfile } from './room.js';

const $ = id => document.getElementById(id);
let cards = [];
let unsub = null;
let generation = 0;
const openPack = document.querySelector('.open-pack');

function updateAccountChip(user) {
  const chip = $('accountChip');
  if (!chip) return;
  if (user && !user.isAnonymous) {
    chip.textContent = user.displayName || user.email || 'Signed in';
    chip.title = user.email || user.displayName || '';
  } else {
    chip.textContent = 'Guest';
    chip.title = user?.isAnonymous ? 'Anonymous guest' : '';
  }
}

function render() {
  const prem = cards.filter(c => c.edition === 'premium').length;
  const hero = cards.filter(c => c.edition === 'hero').length;
  $('collectionCount').textContent = `${cards.length} cards · ${prem} Premium · ${hero} Hero`;
  const box = $('cards');
  box.replaceChildren();
  cards.slice().reverse().forEach(inst => box.append(renderCardInstance(inst)));
}

async function bindUser(user) {
  const current = ++generation;
  if (unsub) { unsub(); unsub = null; }
  // Never show a previous player's cards while a new account is loading.
  $('inspect').close();
  $('reveal').close();
  $('revealed').replaceChildren();
  $('inspectFace').replaceChildren();
  $('cards').replaceChildren();
  $('collectionCount').textContent = '';
  cards = [];
  updateAccountChip(user);
  openPack.disabled = true;
  $('authStatus').removeAttribute('data-status');
  if (!user || user.isAnonymous) {
    cards = guestStarter();
    $('authStatus').textContent = 'Your guest deck is temporary. Sign in to open packs and save cards.';
    render();
    return;
  }
  $('authStatus').textContent = 'Loading your collection…';
  function onError(err) {
    if (current !== generation) return;
    $('authStatus').dataset.status = 'negative';
    $('authStatus').textContent = 'Collection sync error: ' + err.message;
  }
  try {
    await ensureUserProfile(user);
    if (current !== generation) return;
    await loadOrCreateCollection(user.uid);
    if (current !== generation) return;
    const stop = await watchCollection(user.uid, (list) => {
      if (current !== generation) return;
      cards = list;
      $('authStatus').removeAttribute('data-status');
      $('authStatus').textContent = 'Your deck syncs across devices with Google sign-in.';
      render();
    }, onError);
    if (current !== generation) { stop?.(); return; }
    unsub = stop;
    openPack.disabled = false;
  } catch (error) {
    onError(error);
  }
}

$('btnSignIn').onclick = async () => {
  try { await signIn(); } catch (e) { $('authStatus').textContent = e.message || initErrorMessage(e); }
};
$('btnSignOut').onclick = () => signOut();

document.querySelectorAll('.open-pack').forEach(btn => {
  btn.onclick = async () => {
    const u = getAuth()?.currentUser;
    if (!u || u.isAnonymous) {
      $('authStatus').textContent = 'Sign in with Google to open packs into a saved collection.';
      return;
    }
    btn.disabled = true;
    const current = generation;
    try {
      const kind = btn.dataset.pack || 'mixed';
      const granted = await openPackPilot(u.uid, kind);
      if (current !== generation) return;
      $('revealTitle').textContent = 'Mixed pack opened';
      $('revealMsg').textContent = 'Five new cards have joined your deck. Every edition scores the same.';
      const box = $('revealed');
      box.replaceChildren();
      granted.forEach(g => box.append(renderCardInstance(g)));
      $('reveal').showModal();
    } catch (e) {
      if (current === generation) alert(e.message);
    } finally {
      if (current === generation) btn.disabled = false;
    }
  };
});

async function boot() {
  try {
    await initialize(user => {
      const signed = !!(user && !user.isAnonymous);
      $('btnSignIn').classList.toggle('hide', signed);
      $('btnSignOut').classList.toggle('hide', !signed);
      bindUser(user);
    });
    await whenReady();
  } catch (e) {
    $('authStatus').textContent = initErrorMessage(e);
    $('authStatus').dataset.status = 'negative';
    updateAccountChip(null);
    cards = guestStarter();
    render();
  }
}
boot();
