/* v383 : les ailes faites de plumes posées une à une (aigle, héron, chouette, grue, chocard, tichodrome, geai…) ont aussi un poignet (rendu/poignets.js) */
for (const m of [z2EagleL, z2EagleR, z2HeronL, z2HeronR, z2OwlL, z2OwlR, amAil, haChA, haTiA])
  if (!m.geometry.userData.marques) Poignets.donner(m.geometry, m === z2OwlL || m === z2OwlR ? 0.75 : 1);
