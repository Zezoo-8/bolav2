const lines = {
  home:['M3 11 12 3l9 8 M5 10v11h5v-7h4v7h5V10'],
  trophy:['M7 3h10v5c0 4-2 7-5 7S7 12 7 8z M7 5H3v2c0 3 2 5 5 5 M17 5h4v2c0 3-2 5-5 5 M12 15v4 M8 21h8 M10 19h4'],
  cards:['M8 5 5 4 2 18l3 1 M8 3h12v17H8z M14 7l3 4-3 4-3-4z'],
  history:['M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2'],
  book:['M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z M12 6v15'],
  people:['M8 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M2 20v-2a6 6 0 0 1 12 0v2 M15 4a3 3 0 1 1 0 6 M17 13a5 5 0 0 1 5 5v2'],
  player:['M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 7 0 0 1 16 0v2'],
  layers:['M2 7l10-5 10 5-10 5z M3 12l9 5 9-5 M3 17l9 5 9-5'],
  table:['M4 4h16v16H4z M8 2h8 M22 8v8 M8 22h8 M2 8v8'],
  sliders:['M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 4v6 M9 14v6'],
  play:['M7 3l13 9-13 9z'],
  eye:['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  list:['M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1'],
  check:['M4 12l5 5L20 6'],
  shuffle:['M3 6h3c4 0 7 12 11 12h4 M17 14l4 4-4 4 M3 18h3c3 0 4-4 6-7 M14 7c1-1 2-1 3-1h4 M17 2l4 4-4 4'],
  crown:['M2 6l5 5 5-7 5 7 5-5-3 12H5z M6 21h12'],
  edit:['M4 20l4-1 12-12-4-4L4 15z M13 6l4 4'],
  lock:['M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'],
  plus:['M12 4v16 M4 12h16'], minus:['M4 12h16'],
  save:['M4 3h14l3 3v15H3V3z M7 3v6h9V3 M7 21v-8h10v8'],
  calendar:['M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18'],
  flag:['M5 22V3c5-3 8 3 15 0v11c-7 3-10-3-15 0'],
  warning:['M12 3 2 20h20L12 3z M12 9v5 M12 17v.4'],
  back:['M5 12h14 M13 6l6 6-6 6'],
  chevron:['M15 5l-7 7 7 7'], down:['M6 9l6 6 6-6'],
  chart:['M3 20h19 M5 16v-5 M11 16V5 M17 16V8'],
  info:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 11v6 M12 7v.2'],
  close:['M5 5l14 14 M19 5 5 19'], cycle:['M3 9a9 9 0 0 1 16-4l2 3 M21 3v5h-5 M21 15a9 9 0 0 1-16 4l-2-3 M3 21v-5h5'],
  pen:['M3 21l4-1 13-13-3-3L4 17z M14 7l3 3'],
  clock:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2'],
  medal:['M8 3h8l-2 6h-4z M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12'],
  grid:['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  phone:['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 5h4 M11 19h2'],
  share:['M12 15V3 M8 7l4-4 4 4 M7 10H4v11h16V10h-3'],
  undo:['M9 14 4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  trash:['M3 6h18 M8 6V4h8v2 M6 6l1 14h10l1-14 M10 11v5 M14 11v5'],
  sparkle:['M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z M19 3v3 M17.5 4.5h3 M5 17v2.5 M3.75 18.25h2.5'],
  download:['M12 3v12 M7 10l5 5 5-5 M4 19h16'],
  copy:['M9 9h11v11H9z M5 15H4V4h11v1'],
  volume:['M11 5L6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 6a8.5 8.5 0 0 1 0 12'],
  palette:['M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a1 1 0 0 1 0-2h4a5 5 0 0 0 5-5c0-3.3-4-6-9-6z M7.5 10.5h.1 M10.5 7.5h.1 M14.5 7.5h.1 M17 10.5h.1'],
  archive:['M3 4h18v4H3z M5 8v12h14V8 M10 12h4'],
  globe:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20'],
  key:['M15 7a4 4 0 1 0-3.2 6.4L5 20v-3H3v-2l6.6-6.6A4 4 0 0 0 15 7z M16 6h.2'],
  camera:['M4 7h3l2-2h6l2 2h3v12H4z M12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],
  logout:['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9'],
  bot:['M12 3v3 M7 6h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z M9 12h.2 M15 12h.2 M9 16h6'],
  gear:['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z']
};
export const icon = (name,size=19) => '<canvas aria-hidden="true" class="icon" data-icon="'+name+'" data-size="'+size+'" style="width:'+size+'px;height:'+size+'px"></canvas>';
export function drawIcons(root=document){
  for(const el of root.querySelectorAll('canvas[data-icon]')){
    const name=el.dataset.icon, size=Number(el.dataset.size), dpr=Math.min(devicePixelRatio||1,3);
    el.width=Math.round(size*dpr);el.height=el.width;
    const c=el.getContext('2d');if(!c)continue;
    c.scale(el.width/24,el.height/24);c.lineWidth=1.6;c.lineCap='round';c.lineJoin='round';c.strokeStyle=getComputedStyle(el).color;
    for(const path of lines[name]||[])c.stroke(new Path2D(path));
  }
}
