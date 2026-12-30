/** En français, « : », « ; », « ? » et « ! » tiennent au mot qui les précède, et les guillemets à ce qu'ils entourent : jamais seuls au début d'une ligne. */
const insecable = t => t.replace(/ (?=[:;?!»](?:\s|$|<))/g, '\u00a0').replace(/« /g, '«\u00a0');
