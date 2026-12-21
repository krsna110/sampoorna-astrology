const shapes={
 arrow:'M4 12h16m-6-6 6 6-6 6',down:'M5 9l7 7 7-7',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 screen:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M8 21h8m-4-3v3M10 8l5 3-5 3Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
 language:'M2 5h12M8 2v3M4 8q2 5 7 8M12 5Q10 14 2 18M12 22l5-13 5 13m-8-5h6',
 calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h.1M7 17h2m3 0h2',
 chat:'M3 22l1.4-5A9.6 9.6 0 1 1 8 20.6L3 22Z M8 7q-2 1.5 0 5t6.5 4.5q2.5.3 3-2.5l-3-1.4-1.4 1.4q-2.4-1-3.5-3.4L11 9 9.6 6.8Z',
 check:'M4 13l5 5L20 6',award:'M18.5 9A6.5 6.5 0 1 1 5.5 9a6.5 6.5 0 1 1 13 0Zm-10 5.5L7 22l5-3 5 3-1.5-7.5M10 9l1.5 1.5 3-3',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5 8l4 .8M5 12l4 .8m6-4 4-.8m-4 4.8 4-.8',
 rotate:'M4 5v5h5M4 10a8.6 8.6 0 1 1 .5 6M11 9l5 3-5 3Z',
 lotus:'M12 19Q4 12 12 3q8 9 0 16ZM8.6 10Q6 8 2 8q0 11 10 11 10 0 10-11-4 0-6.6 2M2 17q3 6 10 2 7 4 10-2',
 star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z',
 mail:'M3 4h18v16H3zM3 5l9 8 9-8',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
export function icon(id){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[id]}"/></svg>`}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const mark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -32 64 64" fill="none" stroke="#ac6a24" aria-hidden="true">
${repeat(16,i=>`<g transform="rotate(${i*22.5})"><path d="M0-29 Q-10-14 0-10 Q10-14 0-29Z" stroke-width="1.3"/><path d="M0-30v14" /><circle cy="-30" r="1"/></g>`)}
<circle r="13" fill="#fff8e9"/><circle r="10.5" fill="#172b49" stroke-width="1.7"/><path d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9" fill="#ffdda2" stroke="none"/></svg>`;
const glyphs=['M0 10V-3Q-2-13-8-9Q-12-5-7 1M0-3Q2-13 8-9Q12-5 7 1','M-10-10Q0 0 10-10M7 3A7 7 0 1 1-7 3A7 7 0 1 1 7 3','M-9-10Q0-6 9-10M-9 10Q0 6 9 10M-5-8V8M5-8V8','M11-5Q0-12-9-5a4 4 0 1 0 3-1.5M-11 5Q0 12 9 5a4 4 0 1 0-3 1.5','M-3 4a4 4 0 1 0-4 4Q0 8-4-3Q-6-11 2-10Q9-9 6-2T4 6Q4 11 10 7','M-10-8Q-7-11-7-5V6M-7-5Q-2-13-2-5V6M-2-5Q3-13 3-5V6L8 10M3 0Q10-9 9 0Q8 7 0 10','M-11 7H11M-11 2H-4A6 6 0 1 1 4 2H11','M-10-7Q-7-11-7-4V6M-7-4Q-2-14-2-4V6M-2-4Q3-14 3-4V4Q3 10 11 5L8 4M11 5L10 9','M-9 9L9-9H0M9-9V0M-8-3L3 8','M-11-6Q-7-12-6-5L-4 6Q0-17 2-6L4 4Q11 10 11 2Q10-4 4 4L-2 10','M-11-1L-6-6-1-1 4-6 9-1M-11 6l5-5 5 5 5-5 5 5','M-7-10Q2 0-7 10M7-10Q-2 0 7 10M-10 0H10'];
export const wheel=`<svg class="wheel" viewBox="-310 -310 620 620" aria-hidden="true" fill="none" stroke="currentColor">
${[194,212,216,255,261,271,278].map(r=>`<circle r="${r}" stroke-width="${r===255?1.3:.7}"/>`).join('')}
<circle r="266" stroke-dasharray="1 5" stroke-width="2"/>
${repeat(144,i=>`<path transform="rotate(${i*2.5})" d="M0-261v${i%3?3:6}" />`)}
${repeat(12,i=>`<g transform="rotate(${i*30})"><path transform="rotate(15)" d="M0-278V-194"/><path transform="translate(0,-235)" d="${glyphs[i]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-290L4-278 0-266-4-278Z" fill="currentColor"/></g>`)}</svg>`;
export const constellation=`<svg class="sky" viewBox="0 0 1440 660" preserveAspectRatio="xMidYMid slice" fill="currentColor" aria-hidden="true">
<path d="M-10 90L60 190 15 332 96 430 -20 520 M1072 70L1232 92 1390 40 1340 163 1438 247M1295 530L1382 449 1465 470M610 561L682 502 718 593 811 562" fill="none" stroke="currentColor" stroke-width=".8" opacity=".47"/>
${[[60,190],[15,332],[96,430],[1232,92],[1390,40],[1340,163],[1382,449],[682,502],[718,593]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}
${repeat(175,i=>`<circle cx="${i*i*73%1439}" cy="${(i*283+79)%659}" r="${.4+i%4*.33}" opacity=".55"/>`)}
</svg>`;
export const chart=`<svg viewBox="-12 -12 324 324" role="img" aria-label="Illustrative kundli showing Surya and Budh together in one compartment" class="kundli">
<rect x="-8" y="-8" width="316" height="316" fill="#fffbef" stroke="#bf893e" rx="8"/>
<path d="M150 0L225 75 150 150 75 75Z" fill="#f8dda3"/>
<path d="M0 0H300V300H0ZM0 0L300 300M300 0L0 300M150 0L300 150 150 300 0 150Z" fill="none" stroke="#ab6b38" stroke-width="1.4"/>
<g font-family="Inter,sans-serif" text-anchor="middle" fill="#986335" font-size="11">
${[[150,116],[75,29],[24,79],[74,155],[24,228],[75,281],[150,227],[225,281],[276,228],[225,155],[276,79],[225,29]].map(([x,y],i)=>`<text x="${x}" y="${y}">${i+1}</text>`).join('')}
<g font-size="15" font-weight="700" fill="#172b49"><text x="150" y="66">Surya</text><text x="150" y="89">Budh</text></g></g>
<g transform="translate(150,150)"><circle r="15" stroke="#bc863d" fill="#142945"/><path fill="#ffe49e" d="M0-12Q1-1 12 0Q1 1 0 12Q-1 1-12 0Q-1-1 0-12"/></g></svg>`;
