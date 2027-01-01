const shapes={
  shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3.5-3.5L21 18l-3.5 3.5M3 18h2c2.2 0 3.7-1.5 5-3.5M14 9.5C15.5 7 16.7 6 19 6h2l-3.5-3.5M21 6l-3.5 3.5"/>',
  prevLine:'<path d="M4 7h10M4 12h7M4 17h9M15 12h6m-3-3-3 3 3 3" stroke-width="2"/>',
  nextLine:'<path d="M4 7h10M4 12h7M4 17h9M15 12h6m-3-3 3 3-3 3" stroke-width="2"/>',
  top:'<path d="M4 4h16M12 21V8m-6 6 6-6 6 6"/>',
  disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M6 12a6 6 0 0 1 6-6m0 12a6 6 0 0 0 6-6"/>',
  queue:'<path d="M3 6h18M3 12h10M3 18h8"/><path d="M16 11l6 4-6 4Z" fill="currentColor"/>',
  theater:'<rect x="1.5" y="4.5" width="21" height="15" rx="2.5"/><path d="M3 8h18M3 16h18"/>',
  shrink:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="M15 5v14M18 9h1M18 12h1"/>',
  full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
  unfull:'<path d="M8 4v5H3m18 0h-5V4M3 15h5v5m8 0v-5h5"/>',
  effects:'<path d="M2 7q5-5 10 0t10 0M2 12q5-5 10 0t10 0M2 17q5-5 10 0t10 0"/>',
  library:'<path d="M4 4v16M9 4v16M14 5l5 15"/>',
  help:'<circle cx="12" cy="12" r="9.25"/><path d="M9 9a3 3 0 1 1 4.2 2.7c-1.1.5-1.2 1.1-1.2 2M12 17h.01"/>',
  play:'<path stroke="none" fill="currentColor" d="M6.4 4.5c0-1.35 1.42-1.9 2.55-1.27l12 7.5a1.5 1.5 0 0 1 0 2.54l-12 7.5C7.82 21.4 6.4 20.85 6.4 19.5Z"/>',
  pause:'<rect x="5" y="4" width="5" height="16" rx="1.3" stroke="none" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.3" stroke="none" fill="currentColor"/>',
  prev:'<path d="M5 5v14" stroke-width="3"/><path d="M19 5 8.5 12 19 19Z" fill="currentColor" stroke-width="2.8"/>',
  back:'<path d="m7 2-4 4 4 4M3.5 6H13a8 8 0 1 1-8 10"/><path stroke-width="1.5" d="M15 10h-4v3h2a2 2 0 1 1-1.9 2.8"/>',
  repeat:'<path d="m16 2 3.5 3.5L16 9M19.5 5.5H7a4 4 0 0 0-4 4V12m5 10-3.5-3.5L8 15m-3.5 3.5H17a4 4 0 0 0 4-4V12"/>',
  lyrics:'<path d="M3 5h17M3 10h10M3 15h6M3 20h4m12-2V9l3 1"/><ellipse cx="16.25" cy="18.3" rx="2.75" ry="2.3"/>',
  edit:'<path d="m15 5 4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z"/>',
  heart:'<path d="M20.8 5.6a5.6 5.6 0 0 0-7.9 0l-.9 1-1-1a5.6 5.6 0 0 0-7.9 7.9l8.1 7.1a1.2 1.2 0 0 0 1.6 0l8-7.1a5.6 5.6 0 0 0 0-7.9Z"/>',
  more:'<path stroke-width="3.6" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  shift:'<path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  keyboard:'<rect x="1.8" y="5" width="20.4" height="14" rx="2.5"/><path d="M5 9h.1M8.5 9h.1M12 9h.1M15.5 9h.1M19 9h.1M5 12.2h.1M8.5 12.2h.1M12 12.2h.1M15.5 12.2h.1M19 12.2h.1M8.5 15.6h7"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  upload:'<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  x:'<path d="M5 5l14 14M5 19 19 5"/>',
  pin:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 6V2M18.5 8.5l2-2M12 14l3-3"/>',
  undo:'<path d="M3 10h11a6 6 0 1 1 0 12M9 4l-6 6 6 6"/>',
  music:'<path d="M8 18V5l13-2v13M8 9l13-2"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  translate:'<path d="M2 5h12M8 2v3M12 5c-1 6-6 11-10 12m3-9 5 6m1 7 5-12 5 12m-8-4h6"/>',
  locate:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  trash:'<path d="M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
}
shapes.next='<g transform="translate(24 0) scale(-1 1)">'+shapes.prev+'</g>'
shapes.forward='<path d="m17 2 4 4-4 4m3.5-4H11a8 8 0 1 0 8 10"/><path stroke-width="1.5" d="M13 10H9v3h2a2 2 0 1 1-1.9 2.8"/>'
export function icon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true">'+shapes[name]+'</svg>'
}
export function drawIcons(){document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))}
