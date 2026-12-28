/* ================= v284 : un carnet, pas un score =================
   On y lit ce qu'on a rencontré. Il ne compte plus ce qui manque. */
const cnRenc = () => {
  const n = BOOK.filter(b => contemplation.book[b[0]]).length;
  return n ? `${n} rencontre${n > 1 ? 's' : ''}` : '';
};
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#czbN:empty{display:none}#czbL .hk{font:italic calc(17px*var(--czt,1))/1.55 Fraunces,Georgia,serif;text-align:center;padding:14px 8px;border-bottom:1px solid rgba(60,60,80,.12)}#czbL .hk:last-child{border:0}</style>'
);
