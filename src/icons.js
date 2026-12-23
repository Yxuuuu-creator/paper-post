function icon(k,w=20){
 const paths={
 undo:'<path d="m9 5-6 6 6 6M4 11h10q7 0 7 8"/>',
 redo:'<path d="m15 5 6 6-6 6M20 11H10q-7 0-7 8"/>',
 eye:'<path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
 send:'<path d="m2 10 20-8-7.5 20-4-8L2 10Zm8.5 4L22 2"/>',
 check:'<path d="m5 12 5 5 9-10" stroke-width="2.8"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 upload:'<path d="m7 8 5-5 5 5m-5-5v13M4 14v5q0 2 2 2h12q2 0 2-2v-5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M3 10a9 9 0 1 1 1.6 8M3 4v6h6"/>',
 hand:'<path d="M7.6 12V5a1.6 1.6 0 0 1 3.2 0v5-6.6a1.6 1.6 0 0 1 3.2 0V10 5a1.6 1.6 0 0 1 3.2 0v6-3.7a1.6 1.6 0 0 1 3.2 0v6.3c0 5.3-2.7 8.4-7.5 8.4-3.5 0-5.1-1.1-7.2-4.2l-3.1-5c-1.5-2.4 1.2-4.2 3-2L7.6 13z"/>',
 card:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M6 4.5v15M13.6 10C11 7.4 8 11 13.6 15c5.6-4 2.6-7.6 0-5z"/>',
 envelope:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
 open:'<path d="M4 13V5q0-1 1-1h14q1 0 1 1v8l2.5 6q.4 1-1.2 1H2.7q-1.6 0-1.2-1zM4 13h4m8 0h4M12 15C4 10 9 6 12 9c3-3 8 1 0 6z"/>',
 pen:'<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5M4 15l5 5"/>',
 star:'<path d="M10.5 3.4q1.5-3.1 3 0l2.1 4.4 5 .7q3 .4.8 2.6l-3.6 3.4.8 5q.4 3-2.3 1.6L12 18.8l-4.3 2.3q-2.7 1.4-2.3-1.6l.8-5-3.6-3.4Q.4 8.9 3.4 8.5l5-.7z"/>',
 image:'<rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><circle cx="8.5" cy="9" r="2"/><path d="m3 18 6-5 4 3 4-5 4.5 5"/>',
 save:'<path d="M6 19a5 5 0 0 1-.3-10 6.5 6.5 0 0 1 12.6 0A5 5 0 0 1 18 19Z"/><path d="m9 13 2 2 4-4"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1.3 14q.1 1 1.1 1h9q1 0 1.2-1L19 6m-9 5v5m4-5v5"/>',
 music:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18.5" rx="3" ry="2.5"/><ellipse cx="18" cy="15.5" rx="3" ry="2.5"/>',
 mute:'<path d="M10 18V5l10-2v5M15 14l6 6m0-6-6 6"/><ellipse cx="7" cy="18.5" rx="3" ry="2.5"/>',
 down:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 share:'<path d="M12 3v12M7 8l5-5 5 5M7 11H4v10h16V11h-3"/>',
 replay:'<path d="M4 10a8 8 0 1 1 2 8M4 5v5h5"/><path d="M11 9v6l5-3z"/>',
 copy:'<rect x="7" y="7" width="14" height="14" rx="2"/><path d="M4 16Q2 16 2 14V4q0-2 2-2h10q2 0 2 2"/>'
 }
 return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'
}
function badge(k){
 const a={
 card:'<g transform="rotate(-10 20 20)"><rect x="5" y="6" width="30" height="28" rx="3" fill="#ffb8a8"/><rect x="9" y="6" width="27" height="28" rx="3" fill="#fff0d8"/><path d="M22 28C1 14 21 9 22 16c3-8 21-2 0 12" fill="#f56e63"/></g>',
 envelope:'<g transform="rotate(8 20 20)"><rect x="3" y="9" width="34" height="24" rx="3.6" fill="#fed791"/><path d="M5 31 18 19q2-2 4 0l13 12" fill="#ffe7af"/><path d="m4 11 14 12q2 1 4 0l14-12" fill="#fff0ca"/><circle cx="20" cy="22" r="4" fill="#f67e62"/></g>',
 pen:'<g transform="rotate(39 20 20)"><path d="M14 11V6q0-3 3-3h6q3 0 3 3v5z" fill="#f89694"/><path d="M14 11h12v17l-6 10-6-10z" fill="#ffe6b4"/><path d="M14 11h12v17H14z" fill="#f5bc4e"/><path d="M19 13v12m-2 8h6l-3 5z" fill="#695037"/></g><path d="m30 24 .8 3L34 28l-3.2.9L30 32l-1-3.1-3-.9 3-1z" fill="#ffbc37"/>',
 star:'<path d="M16 7q2-6 5-1l5 8 8 1q6 1 1 6l-6 5 1 8q0 4-4 2l-9-5-8 3q-4 1-3-3l3-9-5-7q-3-4 2-4l9 1Z" fill="#ffce59"/><path d="M14 19v2m8-1v2m-6 2q1 2 3 .3m12-18 1 3m3-7-1 3"/>',
 image:'<g transform="rotate(6 20 20)"><rect x="3" y="6" width="34" height="28" rx="4" fill="#b5dfed"/><circle cx="13" cy="15" r="4" fill="#ffdc72"/><path d="m4 27 9-6q2-1 4 1l4 2 6-8q1-1 3 0l7 8v6q0 4-4 4H7q-4 0-4-4z" fill="#96c499"/></g>'
 }
 return '<svg aria-hidden="true" width="35" height="35" viewBox="0 0 40 40" stroke="#624532" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">'+a[k]+'</svg>'
}
