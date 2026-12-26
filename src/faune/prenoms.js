/* ---------- Les prénoms des corbeaux, des castors et des lapins ---------- */
const CROWN = [
  'Croassine',
  'Plume-Noire',
  'Bec-d’Or',
  'Grappille',
  'Noiraude',
  'Picorette',
  'Malandrin',
  'Charbonnette',
  'Gros-Bec',
  'Fripouille'
];
const BEAVN = ['Ronge-Bouleau', 'Queue-Plate', 'Dent-Dure', 'Copeline', 'Brindille', 'Grignotin'];
const RABN = [
  'Pompon',
  'Grignote',
  'Trottinette',
  'Câlin',
  'Moustache',
  'Noisette',
  'Gambette',
  'Flocon',
  'Pâquerette',
  'Carotte',
  'Frimousse',
  'Bouton'
];
const nameFor = (L, id) => L[id % L.length] + (id % (L.length * 2) >= L.length ? ' ' + ((Math.floor(id / L.length) % 9) + 2) : '');
