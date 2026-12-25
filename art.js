const stars=(x,y,c)=>`<path fill="${c}" transform="translate(${x} ${y})" d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12"/>`
const hero=`<svg class="art" viewBox="0 0 650 360" preserveAspectRatio="xMaxYMax meet">
<circle cx="483" cy="160" r="97" fill="#ffda81"/>
<g fill="#fff" opacity=".85"><path id="cloud" d="M50 90q1-14 23-14a30 30 0 0 1 58-3q23-5 27 17Z"/><use href="#cloud" x="477" y="29"/><use href="#cloud" transform="translate(130 120) scale(.65)"/></g>
<path fill="#98d8cd" d="M100 360 323 216l40 15 88-49 42 19 90-56 67 29V360"/>
<path fill="#62beb0" d="M85 360Q320 190 443 238T650 191V360"/>
<path fill="#329d91" d="M215 360Q460 272 650 198V360"/>
<path fill="#8cd3a8" d="M0 360Q166 238 377 311T650 290V360"/>
<path fill="#086c63" d="M303 360Q527 252 650 260V360"/>
<path fill="#104f4e" d="M459 360Q611 295 650 307V360"/>
${[ [610,310,1.45],[550,315,.89],[505,311,.6],[254,306,.55],[224,302,.35],[640,325,.86]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" fill="#115954" d="M0 -100 -17 -53 -10 -55 -24 -25 -16 -28 -30 0H30L16 -28 24 -25 10 -55 17 -53Z"/>`).join('')}
<path d="M53 291C274 299 371 105 236 161S256 338 407 104" stroke="#168a7a" stroke-width="3" fill="none" stroke-dasharray="8 10" stroke-linecap="round"/>
<g transform="rotate(-8 420 100)"><path fill="#fff" d="M294 58 541 33 431 177 395 112Z"/><path fill="#48b8ab" d="M376 103 541 33 395 112 371 155Z"/><path fill="#127770" d="M371 155 395 112 409 136Z"/><path fill="#e7f9f6" d="M395 112 541 33 431 177Z"/></g>
${stars(277,69,'#ffb23c')+stars(565,48,'white')+stars(153,227,'white')}</svg>`
function pic(i){
const book=(y,c)=>`<g transform="translate(0 ${y})"><rect x="111" y="63" width="127" height="29" rx="11" fill="${c}"/><path d="M149 68H238Q232 78 238 87H149Q139 78 149 68" fill="#fffcf0"/><path stroke="#e8daca" d="M160 76H234M185 81H234"/></g>`
return `<svg class="pic" viewBox="0 0 350 155" style="background:${colors[i][0]}"><ellipse cx="177" cy="133" rx="84" ry="7" fill="${colors[i][1]}" opacity=".15"/>${stars(79,52,colors[i][1])+stars(266,87,'white')+stars(245,28,'#ffb832')}<circle cx="89" cy="106" r="5" fill="white"/><circle cx="274" cy="53" r="4" fill="${colors[i][1]}"/>
${[
book(39,'#157f71')+'<g transform="translate(355 0) scale(-1 1)">'+book(11,'#ffa533')+'</g><g transform="rotate(-9 115 70)">'+book(-16,'#30b49c')+'<path d="M188 58h14v27l-7-6-7 6" fill="#ff774f"/></g><path stroke="#ff8443" stroke-width="10" stroke-linecap="round" d="M145 32 216 21"/>',
`<g transform="rotate(-7 175 80)"><rect x="152" y="26" width="46" height="30" rx="8" stroke="#233f81" fill="none" stroke-width="9"/><rect x="105" y="43" width="140" height="86" rx="12" fill="#2856ad"/><path fill="#4987ec" d="M105 80V53Q105 42 117 42H233Q245 42 245 54V80Q175 108 105 80"/><rect x="162" y="80" width="26" height="22" rx="5" fill="#ffbf43"/><path stroke="#fff4cb" stroke-width="4" d="M168 91H182"/></g>`,
`<path d="M210 24A60 60 0 1 1 127 108M172 115V132M143 133H201" stroke="#6848aa" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="168" cy="65" r="49" fill="#8967de"/><g fill="#e1d4ff"><path d="M121 52Q129 23 162 17L174 26 151 43 157 56 145 64 138 58 134 72Z M150 73 165 64 185 77 169 104 161 102 160 91 149 85Z M198 27Q217 41 217 66L201 79 189 61 193 53 182 46Z"/></g><path d="M121 66C56 130 257 65 226 37" stroke="#ffa726" fill="none" stroke-width="5" stroke-linecap="round"/>`
][i]}</svg>`}
