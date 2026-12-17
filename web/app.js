{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const money = n => fmt.format(n).replace(/\s/g, ' ');
const m = n => Math.round(n) + ' m';
const svgI = d => `<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
const I = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  route: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  expand: svgI('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  follow: svgI('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  hide: svgI('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15h18M9 9.5l3 3 3-3"/>'),
  show: svgI('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15h18M9 12.5l3-3 3 3"/>'),
  logo: '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#0E6B43"/><path d="M17 36V13h8.5a7.5 7.5 0 0 1 0 15H17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="35" r="3.6" fill="#9BE22D"/></svg>'
};

const ICONS = {"amphora": "<path d=\"M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8\" /> <path d=\"M10 5H8a2 2 0 0 0 0 4h.68\" /> <path d=\"M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8\" /> <path d=\"M14 5h2a2 2 0 0 1 0 4h-.68\" /> <path d=\"M18 22H6\" /> <path d=\"M9 2h6\" />", "apple": "<path d=\"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z\" /> <path d=\"M10 2c1 .5 2 2 2 5\" />", "banana": "<path d=\"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5\" /> <path d=\"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11Z\" />", "bath": "<path d=\"M10 4 8 6\" /> <path d=\"M17 19v2\" /> <path d=\"M2 12h20\" /> <path d=\"M7 19v2\" /> <path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\" />", "bean": "<path d=\"M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z\" /> <path d=\"M5.341 10.62a4 4 0 1 0 5.279-5.28\" />", "beef": "<circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\" /> <path d=\"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z\" /> <path d=\"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\" />", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" /> <path d=\"m3.3 7 8.7 5 8.7-5\" /> <path d=\"M12 22V12\" />", "cake-slice": "<circle cx=\"9\" cy=\"7\" r=\"2\" /> <path d=\"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6\" /> <path d=\"M16 13H3\" /> <path d=\"M16 17H3\" />", "candy": "<path d=\"m9.5 7.5-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7Z\" /> <path d=\"M14 6.5v10\" /> <path d=\"M10 7.5v10\" /> <path d=\"m16 7 1-5 1.37.68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1\" /> <path d=\"m8 17-1 5-1.37-.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1\" />", "carrot": "<path d=\"M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46\" /> <path d=\"M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z\" /> <path d=\"M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z\" />", "cherry": "<path d=\"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\" /> <path d=\"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\" /> <path d=\"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12\" /> <path d=\"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z\" />", "citrus": "<path d=\"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z\" /> <path d=\"M19.65 15.66A8 8 0 0 1 8.35 4.34\" /> <path d=\"m14 10-5.5 5.5\" /> <path d=\"M14 17.85V10H6.15\" />", "coffee": "<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />", "cookie": "<path d=\"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5\" /> <path d=\"M8.5 8.5v.01\" /> <path d=\"M16 15.5v.01\" /> <path d=\"M12 12v.01\" /> <path d=\"M11 17v.01\" /> <path d=\"M7 14v.01\" />", "croissant": "<path d=\"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z\" /> <path d=\"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83\" /> <path d=\"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4\" /> <path d=\"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2\" /> <path d=\"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5\" />", "cup-soda": "<path d=\"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8\" /> <path d=\"M5 8h14\" /> <path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\" /> <path d=\"m12 8 1-6h2\" />", "donut": "<path d=\"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "droplet": "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />", "droplets": "<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\" /> <path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\" />", "drumstick": "<path d=\"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23\" /> <path d=\"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59\" />", "egg": "<path d=\"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z\" />", "fish": "<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\" /> <path d=\"M18 12v.5\" /> <path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\" /> <path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\" /> <path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\" /> <path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\" />", "glass-water": "<path d=\"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z\" /> <path d=\"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0\" />", "grape": "<path d=\"M22 5V2l-5.89 5.89\" /> <circle cx=\"16.6\" cy=\"15.89\" r=\"3\" /> <circle cx=\"8.11\" cy=\"7.4\" r=\"3\" /> <circle cx=\"12.35\" cy=\"11.65\" r=\"3\" /> <circle cx=\"13.91\" cy=\"5.85\" r=\"3\" /> <circle cx=\"18.15\" cy=\"10.09\" r=\"3\" /> <circle cx=\"6.56\" cy=\"13.2\" r=\"3\" /> <circle cx=\"10.8\" cy=\"17.44\" r=\"3\" /> <circle cx=\"5\" cy=\"19\" r=\"3\" />", "ham": "<path d=\"M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856\" /> <path d=\"M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288\" /> <path d=\"M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025\" /> <path d=\"m8.5 16.5-1-1\" />", "ice-cream-cone": "<path d=\"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11\" /> <path d=\"M17 7A5 5 0 0 0 7 7\" /> <path d=\"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4\" />", "leaf": "<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />", "milk": "<path d=\"M8 2h8\" /> <path d=\"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2\" /> <path d=\"M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0\" />", "nut": "<path d=\"M12 4V2\" /> <path d=\"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4\" /> <path d=\"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "popcorn": "<path d=\"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4\" /> <path d=\"M10 22 9 8\" /> <path d=\"m14 22 1-14\" /> <path d=\"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z\" />", "sandwich": "<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\" /> <path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\" /> <path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\" /> <path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\" /> <rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\" />", "snowflake": "<line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\" /> <path d=\"m20 16-4-4 4-4\" /> <path d=\"m4 8 4 4-4 4\" /> <path d=\"m16 4-4 4-4-4\" /> <path d=\"m8 20 4-4 4 4\" />", "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />", "spray-can": "<path d=\"M3 3h.01\" /> <path d=\"M7 5h.01\" /> <path d=\"M11 7h.01\" /> <path d=\"M3 7h.01\" /> <path d=\"M7 9h.01\" /> <path d=\"M3 11h.01\" /> <rect width=\"4\" height=\"4\" x=\"15\" y=\"5\" /> <path d=\"m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2\" /> <path d=\"m13 14 8-2\" /> <path d=\"m13 19 8-2\" />", "sprout": "<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />", "toilet": "<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\" /> <path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\" />", "wheat": "<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />"};
const DEPT = {
  frutas: ['#E2F1DA', '#2F7A3A'], carnes: ['#F8E3DF', '#A3402F'], lacteos: ['#E0ECF7', '#2F5F96'], panaderia: ['#F6ECD8', '#8A5A1C'],
  1: ['#F3EDDC', '#7A5A20'], 2: ['#FBE8DA', '#A4501E'], 3: ['#EFE5DC', '#6B4426'], 4: ['#FCF0D5', '#9A6500'],
  5: ['#DDF0F2', '#1F6E78'], 6: ['#E6EDF7', '#34598C'], 7: ['#F0E6F5', '#6E4290'], 8: ['#E2EFF8', '#2A6496']
};
const thumb = (p, size = '') => { const [b, c] = DEPT[p.seccion || p.pasillo]; return `<span class="th ${size}" style="--tb:${b};--tc:${c}" aria-hidden="true">${p.imagen ? `<img src="${esc(p.imagen)}" alt="">` : `<svg viewBox="0 0 24 24">${ICONS[p.icono] || ''}</svg>`}</span>`; };
let D, T, P = {}, list = [], qty = {}, done = new Set(), sortBy = 'aisle', R = null, s = -1, follow = true, sel = null;
const store = {
  get(){ try { const v = JSON.parse(localStorage.getItem('pincart-list') || '[]'); return Array.isArray(v) ? { list: v } : v; } catch(e){ return {}; } },
  set(){ try { localStorage.setItem('pincart-list', JSON.stringify({ list, qty, done: [...done] })); } catch(e){} }
};
const q = id => qty[id] || 1;

/* ---------- Física: resorte (damping ratio + response) ---------- */
function spring(from, to, { response = .4, damping = 1, velocity } = {}, onFrame, onDone){
  let x = from.slice(), v = velocity ? velocity.slice() : from.map(() => 0), id, last = performance.now();
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
  if (reduce.matches){ onFrame(to.slice()); onDone && onDone(); return () => {}; }
  const tick = now => {
    const dt = Math.min(.034, (now - last) / 1000) / 4; last = now;
    for (let n = 0; n < 4; n++) for (let i = 0; i < x.length; i++){ v[i] += (-k * (x[i] - to[i]) - c * v[i]) * dt; x[i] += v[i] * dt; }
    let rest = true;
    for (let i = 0; i < x.length; i++) if (Math.abs(v[i]) > .02 || Math.abs(x[i] - to[i]) > .02) rest = false;
    if (rest){ onFrame(to.slice()); onDone && onDone(); return; }
    onFrame(x); id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}
const rubber = (o, dim, c = .55) => (o * dim * c) / (dim + c * Math.abs(o));
const project = (v, d = .998) => (v / 1000) * d / (1 - d);

/* ---------- Grafo de pasillos ---------- */
function buildGraph(stops){
  const nodes = [], key = {}, adj = [];
  const node = (x, y) => { const k = x.toFixed(2) + ',' + y.toFixed(2); if (key[k] == null){ key[k] = nodes.length; nodes.push([x, y]); adj.push([]); } return key[k]; };
  const segs = [];
  for (const pl of T.corredores) for (let i = 0; i < pl.length - 1; i++) segs.push([pl[i], pl[i + 1], []]);
  stops.forEach((st, si) => {
    let best = null;
    segs.forEach(sg => {
      const [a, b] = sg, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, ((st.x - a[0]) * dx + (st.y - a[1]) * dy) / L));
      const px = a[0] + t * dx, py = a[1] + t * dy, d = Math.hypot(st.x - px, st.y - py);
      if (!best || d < best.d - 1e-9) best = { d, sg, t, px, py };
    });
    st.pick = [best.px, best.py]; best.sg[2].push({ t: best.t, si });
  });
  const link = (i, j) => { if (i === j) return; const w = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]); adj[i].push([j, w]); adj[j].push([i, w]); };
  segs.forEach(([a, b, ins]) => {
    ins.sort((p, r) => p.t - r.t);
    let prev = node(a[0], a[1]);
    ins.forEach(p => { const n = node(...stops[p.si].pick); stops[p.si].node = n; link(prev, n); prev = n; });
    link(prev, node(b[0], b[1]));
  });
  return { nodes, adj };
}
function dijkstra(G, src){
  const n = G.nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  dist[src] = 0;
  for (let it = 0; it < n; it++){
    let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break; done[u] = true;
    for (const [v, w] of G.adj[u]) if (dist[u] + w < dist[v]){ dist[v] = dist[u] + w; prev[v] = u; }
  }
  return { dist, prev };
}
const pathPts = (G, sp, t) => { const out = []; for (let v = t; v !== -1; v = sp.prev[v]) out.push(G.nodes[v]); return out.reverse(); };
const len = (r, M) => r.slice(1).reduce((a, v, i) => a + M[r[i]][v], 0);
function nearest(M, start, cands, end){
  const r = [start], left = new Set(cands);
  while (left.size){ const a = r[r.length - 1]; let b = null; for (const c of left) if (b === null || M[a][c] < M[a][b]) b = c; r.push(b); left.delete(b); }
  r.push(end); return r;
}
function twoOpt(r, M){
  let better = true;
  while (better){
    better = false;
    for (let i = 1; i < r.length - 2; i++) for (let j = i + 1; j < r.length - 1; j++){
      const d = M[r[i - 1]][r[j]] + M[r[i]][r[j + 1]] - M[r[i - 1]][r[i]] - M[r[j]][r[j + 1]];
      if (d < -1e-6){ r.splice(i, j - i + 1, ...r.slice(i, j + 1).reverse()); better = true; }
    }
  }
  return r;
}
/* Ruta: desde start, recorre ids (orden óptimo), luego tail (los que no encontró), y termina en cajas */
function plan(ids, start, tail = []){
  const stops = [{ x: start.x, y: start.y }, ...ids.map(id => ({ ...P[id] })), ...tail.map(id => ({ ...P[id], tail: true })), { x: T.cajas.x, y: T.cajas.y }];
  const G = buildGraph(stops), sps = stops.map(st => dijkstra(G, st.node));
  const M = stops.map((_, i) => stops.map(t => sps[i].dist[t.node]));
  const end = stops.length - 1, A = ids.map((_, i) => i + 1), B = tail.map((_, i) => ids.length + 1 + i);
  const nn1 = nearest(M, 0, A, end), nnLen = len(nn1, M);
  const r1 = twoOpt(nn1.slice(), M); r1.pop();
  const r2 = twoOpt(nearest(M, r1[r1.length - 1], B, end), M);
  const order = r1.concat(r2.slice(1));
  const legs = order.slice(1).map((v, i) => pathPts(G, sps[order[i]], stops[v].node));
  const u = T.metrosPorUnidad;
  const seq = order.slice(1, -1).map((si, k) => {
    const p = stops[si], leg = legs[k];
    let a = null; for (let j = leg.length - 2; j >= 0; j--) if (Math.hypot(leg[j][0] - p.pick[0], leg[j][1] - p.pick[1]) > .01){ a = leg[j]; break; }
    let dir = a ? [p.pick[0] - a[0], p.pick[1] - a[1]] : null;
    if (!dir){ const nx = legs[k + 1].find(z => Math.hypot(z[0] - p.pick[0], z[1] - p.pick[1]) > .01); dir = nx ? [nx[0] - p.pick[0], nx[1] - p.pick[1]] : [0, -1]; }
    const cross = dir[0] * (p.y - p.pick[1]) - dir[1] * (p.x - p.pick[0]);
    return { ...p, side: cross > 0 ? 'derecho' : 'izquierdo', legLen: M[order[k]][si] * u };
  });
  const naive = [...Array(ids.length + 1).keys(), end];
  return { seq, legs, total: len(order, M) * u, nn: nnLen * u, naive: len(naive, M) * u };
}
const keyOf = p => p.pasillo ? 'a' + p.pasillo : 's' + p.seccion;
function toSteps(pl){
  const steps = [];
  pl.seq.forEach((p, i) => {
    let st = steps[steps.length - 1];
    if (!st || st.key !== keyOf(p)){ st = { key: keyOf(p), items: [], path: [], len: 0 }; steps.push(st); }
    st.items.push({ ...p, st: 'pend' }); st.path = st.path.concat(pl.legs[i]); st.len += p.legLen;
  });
  return { steps, final: { path: pl.legs[pl.legs.length - 1], len: pl.legs.length ? lenPts(pl.legs[pl.legs.length - 1]) : 0 } };
}
const lenPts = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * T.metrosPorUnidad;

/* ---------- Dirección: pasillo + tramo ---------- */
const CODES = { frutas: 'FV', panaderia: 'PA', lacteos: 'LH', carnes: 'CA' };
const secOf = id => T.secciones.find(x => x.id === id);
function tramo(p){
  let f;
  if (p.pasillo){ const a = T.pasillos[p.pasillo - 1]; f = (a.y2 - p.y) / (a.y2 - a.y1); }
  else { const x = secOf(p.seccion); f = x.h > x.w ? (x.y + x.h - p.y) / x.h : (p.x - x.x) / x.w; }
  return 'ABCD'[Math.max(0, Math.min(3, Math.floor(f * 4)))];
}
const addr = p => p.pasillo ? `<span class="addr" title="Pasillo ${p.pasillo}, tramo ${tramo(p)}">${p.pasillo}<small>${tramo(p)}</small></span>` : `<span class="addr w" title="${esc(secOf(p.seccion).nombre)}, tramo ${tramo(p)}">${CODES[p.seccion]}<small>${tramo(p)}</small></span>`;
const addrSm = p => p.pasillo ? `<i class="addr sm">${p.pasillo}<small>${tramo(p)}</small></i>` : `<i class="addr sm w">${CODES[p.seccion]}<small>${tramo(p)}</small></i>`;
const addrText = p => (p.pasillo ? 'Pasillo ' + p.pasillo : secOf(p.seccion).nombre) + ', tramo ' + tramo(p);
function groups(items){
  const g = new Map();
  for (const p of items){ const k = keyOf(p); if (!g.has(k)) g.set(k, []); g.get(k).push(p); }
  const order = k => k[0] === 's' ? ['frutas', 'panaderia', 'lacteos', 'carnes'].indexOf(k.slice(1)) : 10 + +k.slice(1);
  return [...g.entries()].sort((a, b) => order(a[0]) - order(b[0]));
}
const ghead = (k, ps) => k[0] === 's' ? `<div class="gh" id="g-${k}"><b>${esc(secOf(k.slice(1)).nombre)}</b><span>Sección</span></div>` : `<div class="gh" id="g-${k}"><span>Pasillo ${k.slice(1)}</span><b>${esc(ps[0].categoria)}</b></div>`;

/* ---------- Mapa ---------- */
function mapSVG(){
  let o = `<rect class="floor" x="0" y="0" width="${T.ancho}" height="${T.alto}" rx="1.5"/>`;
  o += `<line class="door" x1="${T.entrada.puerta.x}" y1="${T.alto}" x2="${T.entrada.puerta.x + T.entrada.puerta.w}" y2="${T.alto}"/>`;
  for (const c of T.secciones){
    o += `<rect class="sec ${c.id}" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="1"/>`;
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, rot = c.h > c.w ? ` transform="rotate(-90 ${cx} ${cy})"` : '';
    o += `<text class="lbl" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central"${rot}>${esc(c.nombre)}</text>`;
  }
  for (const g of T.gondolas) o += `<rect class="gon" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx=".5"/>`;
  const sign = (a, y) => `<g><rect class="anum" x="${a.x - 2.6}" y="${y}" width="5.2" height="5" rx="1"/><text x="${a.x}" y="${y + 2.6}" text-anchor="middle" dominant-baseline="central">${a.numero}</text></g>`;
  for (const a of T.pasillos) o += sign(a, 17.8) + sign(a, a.y2 + 1.2);
  const z = T.cajas.zona, n = T.cajas.cantidad, w = 6, gap = (z.w - n * w) / (n - 1);
  for (let i = 0; i < n; i++) o += `<rect class="caja" x="${z.x + i * (w + gap)}" y="${z.y}" width="${w}" height="${z.h}" rx=".6"/>`;
  o += `<text class="lbl" x="${z.x + z.w / 2}" y="${z.y + z.h + 3.4}" text-anchor="middle">Cajas</text>`;
  o += `<text class="lbl" x="${T.entrada.puerta.x + T.entrada.puerta.w / 2}" y="${T.alto - 2.4}" text-anchor="middle">Entrada</text>`;
  return o;
}
const toD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
// top: píxeles de arriba tapados por botones flotantes; el encuadre los deja libres.
function MapView(el, top = 0){
  let vb = [-3, -3, 106, 146], stop = () => {};
  const fit = (x, y, w, h) => {
    const H = Math.max(1, el.clientHeight - top), ar = el.clientWidth / H;
    if (w / h > ar){ const nh = w / ar; y -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x -= (nw - w) / 2; w = nw; }
    const extra = top * h / H;
    return [x, y - extra, w, h + extra];
  };
  return {
    fit, all: () => fit(-3, -3, T.ancho + 6, T.alto + 6),
    around(pts, min = 58){
      if (!pts.length) return fit(-3, -3, T.ancho + 6, T.alto + 6);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const w = Math.max(min, x1 - x0 + 22), h = Math.max(min, y1 - y0 + 22);
      return fit((x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h);
    },
    draw(inner){ el.innerHTML = `<svg viewBox="${vb.map(n => n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" style="--k:${(vb[2] / Math.max(1, el.clientWidth)).toFixed(4)}">${mapSVG()}${inner}</svg>`; },
    move(t, instant){
      stop(); const svg = el.querySelector('svg'); if (!svg) return;
      const set = x => { vb = x; svg.setAttribute('viewBox', x.map(n => n.toFixed(2)).join(' ')); svg.style.setProperty('--k', (x[2] / Math.max(1, el.clientWidth)).toFixed(4)); };
      if (instant) return set(t);
      stop = spring(vb, t, { response: .55, damping: 1 }, set);
    },
    set(t){ stop(); vb = t; }
  };
}
const at = (x, y, z = 1) => `style="transform:translate(${x}px,${y}px) scale(calc(var(--k) * ${z}))"`;
const pin = (p, cls = '') => `<g class="pin mk ${cls}" data-id="${p.id}" ${at(p.x, p.y, cls === 'sel' ? 1.25 : 1)}><circle r="16" cy="-14" fill="transparent" style="cursor:pointer"/><path d="M0 0c-6-8-10-12.5-10-17.5a10 10 0 0 1 20 0c0 5-4 9.5-10 17.5z"/><circle cy="-17.5" r="4"/></g>`;
function heroMap(){
  const pl = plan(D.listas[0].productos, T.entrada);
  $('#heroMap').innerHTML = `<svg class="plano" viewBox="-2 -2 ${T.ancho + 4} ${T.alto + 4}">${mapSVG()}<path class="r-all" id="heroPath" d="${pl.legs.map(toD).join('')}"/></svg>`;
  const p = $('#heroPath'); p.style.setProperty('--len', p.getTotalLength());
}

/* ---------- Buscar ---------- */
function control(p){
  if (!list.includes(p.id)) return `<button class="add" data-add="${p.id}" aria-label="Agregar ${esc(p.nombre)}">${I.plus}</button>`;
  const n = q(p.id);
  return `<div class="qty"><button data-dec="${p.id}" aria-label="${n > 1 ? 'Quitar una unidad de' : 'Quitar'} ${esc(p.nombre)}">${I.minus}</button><output>${n}</output><button data-inc="${p.id}" aria-label="Agregar una unidad de ${esc(p.nombre)}">${I.plus}</button></div>`;
}
const priceOf = p => list.includes(p.id) && q(p.id) > 1 ? `${money(p.precio * q(p.id))} (${money(p.precio)} c/u)` : money(p.precio);
const srow = p => `<li class="row">${thumb(p)}<div class="t"><b>${esc(p.nombre)}</b><span>${addrSm(p)}${priceOf(p)}</span></div>${control(p)}</li>`;
function renderSearch(){
  const term = norm($('#q').value.trim());
  const items = D.productos.filter(p => !term || norm(p.nombre + ' ' + p.categoria + ' ' + (p.seccion ? secOf(p.seccion).nombre : '')).includes(term));
  $('#savedWrap').hidden = !!term;
  if (!items.length){ $('#cat').innerHTML = `<div class="empty"><b>No encontramos “${esc($('#q').value)}”</b>Pruebe con otra palabra o toque una de las sugerencias.</div>`; return; }
  $('#cat').innerHTML = (term ? `<div class="gh"><span>${items.length === 1 ? '1 resultado' : items.length + ' resultados'}</span></div>` : '') +
    groups(items).map(([k, ps]) => ghead(k, ps) + `<ul class="rows">${ps.map(srow).join('')}</ul>`).join('');
}

/* ---------- Mi lista ---------- */
function lrow(p){
  const d = done.has(p.id);
  return `<li class="row ${d ? 'done' : ''}"><button class="chk" data-chk="${p.id}" aria-pressed="${d}" aria-label="${d ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}">${d ? I.check : ''}</button>${thumb(p, 's')}<button class="t" data-show="${p.id}" aria-label="Ver ${esc(p.nombre)} en el mapa"><b>${esc(p.nombre)}${q(p.id) > 1 ? ' ×' + q(p.id) : ''}</b><span>${addrSm(p)}${money(p.precio * q(p.id))}</span></button>${control(p)}</li>`;
}
function renderList(){
  const items = list.map(id => P[id]);
  $('#listMeta').textContent = items.length ? `${items.length === 1 ? '1 producto' : items.length + ' productos'}${done.size ? ', ' + done.size + ' marcados' : ''}. Toque uno para verlo en el mapa.` : '';
  $('#sortAisle').setAttribute('aria-pressed', sortBy === 'aisle'); $('#sortAdded').setAttribute('aria-pressed', sortBy === 'added');
  $('#mine').innerHTML = !items.length
    ? `<div class="empty"><b>Su lista está vacía</b>Busque productos o cargue una lista guardada.<br><button class="btn" data-go="search">Buscar productos</button></div>`
    : sortBy === 'aisle' ? groups(items).map(([k, ps]) => ghead(k, ps) + `<ul class="rows">${ps.map(lrow).join('')}</ul>`).join('')
    : `<ul class="rows">${items.map(lrow).join('')}</ul>`;
}

/* ---------- Mapa de la lista ---------- */
let AM;
function renderMapTab(focus){
  const items = list.map(id => P[id]);
  $('#legend').textContent = items.length ? `${items.length === 1 ? '1 producto' : items.length + ' productos'} de su lista` : 'Su lista está vacía';
  AM.draw(items.filter(p => p.id !== sel).map(p => pin(p, done.has(p.id) ? 'done' : '')).join('') + (sel && P[sel] ? pin(P[sel], 'sel') : ''));
  const card = $('#pcard');
  if (sel && P[sel]){
    const p = P[sel];
    card.hidden = false;
    card.innerHTML = `${thumb(p, 'l')}<div class="t"><b>${esc(p.nombre)}${q(p.id) > 1 ? ' ×' + q(p.id) : ''}</b><span>${addrSm(p)}${addrText(p)}</span><span>${money(p.precio * q(p.id))}</span></div><button class="chk" data-chk="${p.id}" aria-label="${done.has(p.id) ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}" style="${done.has(p.id) ? 'background:var(--g);box-shadow:none' : ''}">${done.has(p.id) ? I.check : ''}</button>`;
  } else card.hidden = true;
  if (focus) AM.move(sel ? AM.around([[P[sel].x, P[sel].y]], 72) : AM.around(items.map(p => [p.x, p.y]), 80));
}

/* ---------- Pestañas ---------- */
let tabNow = 'search';
function tab(t, opts = {}){
  tabNow = t;
  for (const [id, pane] of [['search', '#pSearch'], ['list', '#pList'], ['map', '#pMap']]){
    $(pane).hidden = id !== t;
    $('#t' + id[0].toUpperCase() + id.slice(1)).setAttribute('aria-selected', id === t);
  }
  if (t === 'search') renderSearch();
  if (t === 'list') renderList();
  if (t === 'map'){ if (!opts.keepSel) sel = null; requestAnimationFrame(() => { AM.set(AM.all()); renderMapTab(true); }); }
}
const total = () => list.reduce((a, id) => a + P[id].precio * q(id), 0);
function sync(){
  store.set();
  $('#sum').textContent = money(total());
  $('#cnt').textContent = list.length === 1 ? '1 producto' : list.length + ' productos';
  $('#badge').hidden = !list.length; $('#badge').textContent = list.length;
  $('#build').disabled = !list.length;
  if (tabNow === 'search') renderSearch(); else if (tabNow === 'list') renderList(); else renderMapTab(false);
}
let toastT, undo = null;
function toast(msg, before){
  undo = before; $('#toastMsg').textContent = msg; $('#undo').hidden = !before; $('#toast').classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 4500);
}
const snap = () => ({ list: list.slice(), qty: { ...qty }, done: new Set(done) });
function onClick(e){
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.go) return tab(d.go);
  if (d.show){ sel = d.show; return tab('map', { keepSel: true }); }
  if (d.chk){ done.has(d.chk) ? done.delete(d.chk) : done.add(d.chk); return sync(); }
  if (d.add){ list.push(d.add); qty[d.add] = 1; }
  else if (d.inc) qty[d.inc] = q(d.inc) + 1;
  else if (d.dec){
    if (q(d.dec) > 1) qty[d.dec] = q(d.dec) - 1;
    else { const b = snap(); list = list.filter(x => x !== d.dec); delete qty[d.dec]; done.delete(d.dec); if (sel === d.dec) sel = null; toast(`Quitó ${P[d.dec].nombre}`, b); }
  } else return;
  sync();
}

/* ---------- Recorrido ---------- */
let RM;
const pend = st => st.items.filter(p => p.st === 'pend');
const remaining = () => R.steps.slice(Math.max(0, s)).reduce((a, st) => a + st.len, 0) + R.final.len;
const itemsAll = () => R.steps.flatMap(st => st.items);
const nameQ = p => esc(p.nombre) + (q(p.id) > 1 ? ` ×${q(p.id)}` : '');
const stopName = st => st.key[0] === 's' ? secOf(st.key.slice(1)).nombre : 'Pasillo ' + st.key.slice(1);
const stopSub = st => st.key[0] === 's' ? 'Sección' : st.items[0].categoria;
function say(t){ $('#say').textContent = t; }
function moveMap(){
  if (!R) return;
  const n = R.steps.length;
  if (!follow || s < 0) return RM.move(RM.all());
  RM.move(RM.around(s < n ? [...R.steps[s].path, ...R.steps[s].items.map(p => [p.x, p.y])] : R.final.path));
}
function drawRoute(){
  const started = s >= 0, n = R.steps.length;
  let o = '';
  R.steps.forEach((st, i) => {
    if (!started || i > s) o += `<path class="r-all" d="${toD(st.path)}"${started ? '' : ' style="opacity:.75"'}/>`;
    else if (i < s) o += `<path class="r-done" d="${toD(st.path)}"/>`;
  });
  const fin = toD(R.final.path);
  o += s === n ? `<path class="r-now" d="${fin}"/>` : `<path class="r-all" d="${fin}"${started ? '' : ' style="opacity:.75"'}/>`;
  if (started && s < n) o += `<path class="r-now" d="${toD(R.steps[s].path)}"/>`;
  R.steps.forEach((st, i) => st.items.forEach(p => {
    const cls = p.st === 'ok' ? 'done' : p.st === 'skip' ? 'skip' : started && i === s ? 'now' : '';
    if (cls === 'now') o += `<g class="mk" ${at(p.x, p.y)}><circle class="pulse" r="11"/></g>`;
    o += `<g class="stop mk ${cls}" ${at(p.x, p.y)}><circle r="11"/><text y="1">${i + 1}</text></g>`;
  }));
  if (started){ const a = s < n ? R.steps[s].path[0] : R.final.path[0]; if (a) o += `<g class="mk" ${at(a[0], a[1])}><circle class="you" r="8"/></g>`; }
  RM.draw(o);
}
function renderCard(){
  const c = $('#card'), n = R.steps.length, all = itemsAll();
  if (s < 0){
    const mins = Math.max(1, Math.round((R.total / .8 + all.length * 20) / 60)), saved = R.naive - R.total;
    c.innerHTML = `<div class="sum"><h2>Su ruta está lista</h2><p>${n === 1 ? '1 parada' : n + ' paradas'} de la entrada a las cajas. Los productos de un mismo pasillo van juntos.</p></div>
      <p class="facts">${all.length === 1 ? '1 producto' : all.length + ' productos'}<span>·</span>${m(R.total)}<span>·</span>unos ${mins} min</p>
      ${saved > 1 ? `<p class="gain">${I.route}<span>Esta ruta le ahorra <b>${m(saved)}</b> frente a recorrer la tienda en el orden de su lista.</span></p>` : ''}
      <div class="sum"><p>Total estimado <b>${money(total())}</b></p></div>
      <div class="acts"><button class="btn w" id="start">Empezar recorrido</button></div>`;
    say(`Su ruta está lista: ${all.length} productos en ${n} paradas, ${m(R.total)}.`);
  } else if (s < n){
    const st = R.steps[s], pn = pend(st).length;
    const main = pn === 0 ? 'Siguiente parada' : st.items.length === 1 || pn === 1 ? 'Ya lo tengo' : `Ya tengo los ${pn}`;
    const big = st.key[0] === 's' ? `<span class="addr w">${CODES[st.key.slice(1)]}</span>` : `<span class="addr">${st.key.slice(1)}</span>`;
    c.innerHTML = `<div class="meta"><span>Parada ${s + 1} de ${n}</span><span>Faltan ${m(remaining())}</span></div>
      <div class="bar"><i style="width:${(s / n) * 100}%"></i></div>
      <div class="stopH">${big}<div><p>Siguiente, a ${m(st.items[0].legLen)}</p><h2>${esc(stopName(st))}</h2><p>${esc(stopSub(st))}</p></div></div>
      ${R.notice ? `<p class="notice">${esc(R.notice)}</p>` : ''}
      <ul class="picks">${st.items.map((p, i) => `<li class="pick ${p.st === 'ok' ? 'done' : p.st}">
        <button class="chk" data-t="${i}" aria-pressed="${p.st === 'ok'}" aria-label="${p.st === 'ok' ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}" ${p.st === 'skip' ? 'disabled' : ''}>${p.st === 'ok' ? I.check : ''}</button>
        ${thumb(p, 's')}<div class="t"><b>${nameQ(p)}</b><span class="sd">${p.st === 'skip' ? 'No lo encontró' : (p.side === 'izquierdo' ? I.left : I.right) + `<span><strong>Tramo ${tramo(p)}</strong> · ${p.side === 'izquierdo' ? 'izquierda' : 'derecha'}</span>`}</span></div>
        ${p.st === 'pend' ? `<button class="nf" data-nf="${i}">No lo encontré</button>` : ''}
      </li>`).join('')}</ul>
      <div class="acts">${s > 0 ? '<button class="btn sec" id="prev">Atrás</button>' : ''}<button class="btn" id="got">${main}</button></div>`;
    say(`Siguiente: ${stopName(st)}. ` + pend(st).map(p => `${p.nombre}, tramo ${tramo(p)}, lado ${p.side}`).join('; ') + '.');
  } else {
    const ok = all.filter(p => p.st === 'ok');
    const missU = [...new Map(all.filter(p => p.st === 'skip' && !ok.some(x => x.id === p.id)).map(p => [p.id, p])).values()];
    c.innerHTML = `<div class="sum"><div style="width:44px;height:44px;border-radius:50%;background:var(--g);display:grid;place-items:center;margin-bottom:10px">${I.check.replace('<svg', '<svg style="width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"')}</div><h2>Todo listo, diríjase a las cajas.</h2><p>Las cajas quedan a ${m(R.final.len)}.</p></div>
      <p class="facts">${ok.length === 1 ? '1 recogido' : ok.length + ' recogidos'}${missU.length ? `<span>·</span>${missU.length === 1 ? '1 no encontrado' : missU.length + ' no encontrados'}` : ''}<span>·</span>${m(R.total)}</p>
      <div class="sum"><p>Total estimado <b>${money(ok.reduce((a, p) => a + p.precio * q(p.id), 0))}</b>.${missU.length ? ' No encontró: ' + missU.map(p => esc(p.nombre)).join(', ') + '. Puede preguntar en la caja.' : ''}</p></div>
      <div class="acts"><button class="btn sec" id="prev">Atrás</button><button class="btn" id="again">Nueva compra</button></div>`;
    say('Todo listo, diríjase a las cajas.');
  }
  renderStops(); renderPill();
  requestAnimationFrame(layoutSheet);
}
function renderStops(){
  $('#stops').innerHTML = `<ul class="dir">${R.steps.map((st, i) => `<li class="${s < 0 ? '' : i < s ? 'done' : i === s ? 'now' : ''}">${st.key[0] === 's' ? `<span class="addr w">${CODES[st.key.slice(1)]}</span>` : `<span class="addr">${st.key.slice(1)}</span>`}<div class="t"><b>${i + 1}. ${esc(stopName(st))}</b><span>${st.items.map(p => nameQ(p) + (p.st === 'skip' ? ' (no encontrado)' : '')).join(', ')}</span></div></li>`).join('')}<li class="${s >= R.steps.length ? 'now' : ''}"><span class="addr w">$</span><div class="t"><b>Cajas</b><span>${m(R.final.len)} desde la última parada</span></div></li></ul>`;
}
function renderPill(){
  const n = R.steps.length, got = $('#pillGot');
  got.hidden = s >= n;
  if (s < 0){ $('#pillSmall').textContent = `Su ruta: ${n} paradas, ${m(R.total)}`; $('#pillName').textContent = 'Toque para ver la guía'; got.textContent = 'Empezar'; }
  else if (s < n){ const st = R.steps[s]; $('#pillSmall').textContent = `Parada ${s + 1} de ${n}, ${stopName(st)}`; $('#pillName').textContent = pend(st).map(p => `${p.nombre} (${tramo(p)}, ${p.side})`).join(', ') || 'Parada completa'; got.textContent = pend(st).length > 1 ? 'Ya tengo todo' : 'Ya lo tengo'; }
  else { $('#pillSmall').textContent = 'Recorrido terminado'; $('#pillName').textContent = 'Todo listo, diríjase a las cajas'; }
}
function go(n){ s = Math.max(-1, Math.min(R.steps.length, n)); R.notice = ''; drawRoute(); renderCard(); moveMap(); zoomIcon(); }
function collectAll(){
  if (s < 0 || s >= R.steps.length) return;
  pend(R.steps[s]).forEach(p => { p.st = 'ok'; done.add(p.id); });
  store.set();
  try { navigator.vibrate && navigator.vibrate(12); } catch(_){}
  go(s + 1);
}
function toggle(i){
  const p = R.steps[s].items[i]; if (p.st === 'skip') return;
  p.st = p.st === 'ok' ? 'pend' : 'ok'; p.st === 'ok' ? done.add(p.id) : done.delete(p.id); store.set();
  drawRoute(); renderCard();
}
function notFound(i){
  const st = R.steps[s], p = st.items[i];
  p.st = 'skip';
  const later = R.steps.slice(s + 1).flatMap(x => x.items).filter(x => x.st === 'pend');
  const firstTime = !p.tail;
  const tail = [...later.filter(x => x.tail).map(x => x.id), ...(firstTime ? [p.id] : [])];
  const pl = plan(later.filter(x => !x.tail).map(x => x.id), { x: p.x, y: p.y }, tail), nx = toSteps(pl);
  R.steps = R.steps.slice(0, s + 1).concat(nx.steps); R.final = nx.final;
  R.notice = firstTime ? `${p.nombre} quedó al final de la ruta. Ruta recalculada: faltan ${m(remaining())}.` : `${p.nombre} queda como no encontrado.`;
  drawRoute(); renderCard(); moveMap();
}
function zoomIcon(){ const z = $('#zoom'), t = follow ? 'Ver toda la tienda' : 'Seguir mi paso'; z.innerHTML = follow ? I.expand : I.follow; z.setAttribute('aria-label', t); z.title = t; }

/* ---------- Vistas ---------- */
function show(v){ for (const x of document.querySelectorAll('.view')) x.classList.toggle('on', x.id === v); }
function openRoute(){
  const ids = list.filter(id => !done.has(id)).length ? list.filter(id => !done.has(id)) : list;
  const pl = plan(ids, T.entrada), st = toSteps(pl);
  R = { ...st, total: pl.total, nn: pl.nn, naive: pl.naive, notice: '' };
  s = -1; follow = true; sheetState = 'peek'; $('#route').classList.remove('solo'); hideIcon();
  show('route');
  RM.set(RM.all());
  go(-1);
}
/* ---------- Panel: abierto, asomado u oculto ---------- */
const sideMQ = matchMedia('(orientation: landscape) and (min-width: 600px)');
let ty = 0, stopSheet = () => {}, sheetState = 'peek';
const sheet = () => $('#sheet');
const peekTy = () => sheet().offsetHeight - $('#head').offsetHeight;
const hidTy = () => sheet().offsetHeight + 24;
function setTy(v){ ty = v; sheet().style.transform = `translateY(${v}px)`; }
function hideIcon(){ const h = sheetState === 'hidden', b = $('#hide'); b.innerHTML = h ? I.show : I.hide; b.setAttribute('aria-label', h ? 'Mostrar la guía' : 'Ocultar la guía y ver solo el mapa'); b.title = h ? 'Mostrar guía' : 'Solo mapa'; }
function vars(){
  const route = $('#route'), hidden = sheetState === 'hidden';
  if (sideMQ.matches){ route.style.setProperty('--panel', hidden ? '0px' : sheet().offsetWidth + 'px'); route.style.setProperty('--peek', '0px'); }
  else { route.style.setProperty('--panel', '0px'); route.style.setProperty('--peek', hidden ? '0px' : $('#head').offsetHeight + 'px'); }
}
function setSheet(state, velocity = 0, bounce = false){
  const was = sheetState; sheetState = state; stopSheet();
  $('#route').classList.toggle('solo', state === 'hidden'); hideIcon(); vars();
  if (sideMQ.matches){
    const w = sheet().offsetWidth;
    stopSheet = spring([ty], [state === 'hidden' ? w + 24 : 0], { response: .34, damping: 1 }, x => { ty = x[0]; sheet().style.transform = `translateX(${x[0]}px)`; });
  } else {
    const to = state === 'open' ? 0 : state === 'hidden' ? hidTy() : peekTy();
    stopSheet = spring([ty], [to], { response: .32, damping: bounce ? .8 : 1, velocity: [velocity] }, x => setTy(x[0]));
  }
  if (was !== state) requestAnimationFrame(moveMap);
}
function layoutSheet(){
  stopSheet(); const hidden = sheetState === 'hidden';
  if (sideMQ.matches){ ty = hidden ? sheet().offsetWidth + 24 : 0; sheet().style.transform = `translateX(${ty}px)`; }
  else setTy(sheetState === 'open' ? 0 : hidden ? hidTy() : peekTy());
  vars();
}
function bindSheet(){
  const head = $('#head'); let g = null, eat = false;
  head.addEventListener('pointerdown', e => { if (e.button || sideMQ.matches) return; g = { y0: e.clientY, t0: ty, h: [[e.clientY, e.timeStamp]], on: false, id: e.pointerId }; });
  head.addEventListener('pointermove', e => {
    if (!g) return;
    const dy = e.clientY - g.y0;
    if (!g.on){ if (Math.abs(dy) < 10) return; g.on = true; stopSheet(); head.setPointerCapture(g.id); }
    let t = g.t0 + dy, H = hidTy();
    if (t < 0) t = -rubber(-t, innerHeight); else if (t > H) t = H + rubber(t - H, innerHeight);
    setTy(t); g.h.push([e.clientY, e.timeStamp]); if (g.h.length > 6) g.h.shift();
  });
  const end = () => {
    if (!g) return;
    if (g.on){
      const a = g.h[0], b = g.h[g.h.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / ((b[1] - a[1]) / 1000) : 0;
      const land = ty + project(v), snaps = [['open', 0], ['peek', peekTy()], ['hidden', hidTy()]];
      const pick = snaps.reduce((best, x) => Math.abs(land - x[1]) < Math.abs(land - best[1]) ? x : best);
      setSheet(pick[0], v, Math.abs(v) > 300 && pick[0] !== 'hidden');
      eat = true; setTimeout(() => eat = false, 50);
    }
    g = null;
  };
  head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
  head.addEventListener('click', e => { if (eat){ e.stopPropagation(); e.preventDefault(); } }, true);
  head.querySelector('.grab').addEventListener('click', () => setSheet(sheetState === 'open' ? 'peek' : 'open'));
  $('#hide').addEventListener('click', () => setSheet(sheetState === 'hidden' ? 'peek' : 'hidden'));
  $('#pillShow').addEventListener('click', () => setSheet('peek'));
  $('#pillGot').addEventListener('click', () => s < 0 ? go(0) : collectAll());
  sideMQ.addEventListener('change', () => { if ($('#route').classList.contains('on')) requestAnimationFrame(() => { layoutSheet(); moveMap(); }); });
}
/* ---------- 3D (opcional, three.js) ---------- */
// Aprendido de Antesala: three.js va dentro del proyecto (sirve sin internet), todo lo creado se libera al cerrar,
// solo se dibuja cuando algo cambia, se adapta al girar el teléfono y no se rompe si el sistema le quita el WebGL.
// vendor/three-pincart.min.js trae solo las clases de abajo (ver docs/REFERENCIAS.md para regenerarlo).
let three = null;   // { dispose } de la vista abierta
// Equipos o conexiones que piden ahorro: no se ofrece el 3D; el mapa 2D tiene todo.
function liviano(){
  const c = navigator.connection;
  return !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) || (navigator.deviceMemory !== undefined && navigator.deviceMemory <= 2);
}
function load3D(){
  return window.THREE ? Promise.resolve() : new Promise((ok, no) => {
    const x = document.createElement('script'); x.src = 'vendor/three-pincart.min.js';
    x.onload = ok; x.onerror = no; document.head.appendChild(x);
  });
}
function open3D(){
  $('#v3d').classList.add('on'); $('#hint3d').textContent = 'Cargando la vista 3D…';
  load3D().then(build3D).catch(() => { $('#hint3d').textContent = 'No se pudo abrir la vista 3D. El mapa sigue disponible.'; });
}
function close3D(){ $('#v3d').classList.remove('on'); if (three){ three.dispose(); three = null; } }
function build3D(){
  const host = $('#v3d'); if (three){ three.dispose(); three = null; }
  const TH = THREE, bag = [], keep = o => (bag.push(o), o);
  let r = null;
  try { r = new TH.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch(e){}
  if (!r || !r.getContext()){ $('#hint3d').textContent = 'Este equipo no puede mostrar la vista 3D. El mapa sigue disponible.'; return; }
  r.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); r.setClearColor(0xEEF4F0);
  const el = r.domElement; host.prepend(el);
  const sc = new TH.Scene(), cam = new TH.PerspectiveCamera(42, 1, 1, 1000);
  sc.add(new TH.HemisphereLight(0xffffff, 0xcfe0d5, .9));
  const sun = new TH.DirectionalLight(0xffffff, .55); sun.position.set(-40, 120, 60); sc.add(sun);
  // Una sola caja de 1 × 1 × 1 escalada y un material por color: poca memoria y nada que se quede suelto al cerrar.
  const unit = keep(new TH.BoxGeometry(1, 1, 1)), mats = new Map();
  const mat = c => { if (!mats.has(c)) mats.set(c, keep(new TH.MeshLambertMaterial({ color: c }))); return mats.get(c); };
  const cube = (cx, cy, cz, w, h, d, c) => { const m = new TH.Mesh(unit, mat(c)); m.scale.set(w, h, d); m.position.set(cx, cy, cz); sc.add(m); };
  const box = (x, z, w, d, h, c) => cube(x + w / 2 - 50, h / 2, z + d / 2 - 70, w, h, d, c);
  box(0, 0, T.ancho, T.alto, .2, 0xffffff);
  for (const g of T.gondolas) box(g.x, g.y, g.w, g.h, 5, 0xcfe0d6);
  const tono = { frutas: 0xCFE8C2, carnes: 0xF2CFC8, lacteos: 0xC9DDF0, panaderia: 0xF0DDB8 };
  for (const x of T.secciones) box(x.x, x.y, x.w, x.h, 3, tono[x.id] || 0xDDE5E0);
  const z = T.cajas.zona, n = T.cajas.cantidad, gap = (z.w - n * 6) / (n - 1);
  for (let i = 0; i < n; i++) box(z.x + i * (6 + gap), z.y, 6, z.h, 2.4, 0x17201B);
  const wall = 0xbcd0c4; box(0, 0, T.ancho, .6, 6, wall); box(0, 0, .6, T.alto, 6, wall); box(T.ancho - .6, 0, .6, T.alto, 6, wall);
  box(T.entrada.puerta.x + T.entrada.puerta.w, T.alto - .6, T.ancho - T.entrada.puerta.x - T.entrada.puerta.w, .6, 6, wall);
  if (R){
    const path = new TH.CurvePath(), from = Math.max(0, s);
    const pts = [...R.steps.slice(from).flatMap(x => x.path), ...R.final.path].map(p => new TH.Vector3(p[0] - 50, .9, p[1] - 70));
    for (let i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > .01) path.add(new TH.LineCurve3(pts[i], pts[i + 1]));
    if (path.curves.length) sc.add(new TH.Mesh(keep(new TH.TubeGeometry(path, path.curves.length * 6, .7, 8, false)), mat(0x0E6B43)));
    R.steps.forEach((st, i) => { if (i < s) return; st.items.forEach(p => { if (p.st !== 'pend') return; const now = i === from, k = now ? 3.4 : 2.2; cube(p.x - 50, now ? 7 : 6, p.y - 70, k, k, k, now ? 0x9BE22D : 0xffffff); }); });
  }

  // Cámara en órbita. Se dibuja solo cuando algo cambia (como mucho una vez por cuadro).
  let th = -.5, ph = .85, rad = 0, pend = 0, vivo = true;
  const draw = () => { if (pend || !vivo) return; pend = requestAnimationFrame(() => {
    pend = 0; cam.position.set(rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph), rad * Math.sin(ph) * Math.cos(th)); cam.lookAt(0, 0, 0); r.render(sc, cam);
  }); };
  const zoom = f => { rad = Math.max(80, Math.min(360, rad * f)); draw(); };
  const size = () => {
    const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
    r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    if (!rad) rad = Math.min(330, 170 / Math.min(1, W / H) ** .75);
    draw();
  };
  const ro = new ResizeObserver(size); ro.observe(host); size();

  // Gestos: un dedo (o el mouse) gira; dos dedos o la rueda acercan y alejan.
  const fingers = new Map(); let pinch = 0;
  const gap2 = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); pinch = fingers.size === 2 ? gap2() : 0; });
  el.addEventListener('pointermove', e => {
    const p = fingers.get(e.pointerId); if (!p) return;
    if (fingers.size === 1){ th -= (e.clientX - p[0]) * .008; ph = Math.max(.25, Math.min(1.35, ph - (e.clientY - p[1]) * .006)); }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2){ const d = gap2(); if (pinch && d) zoom(pinch / d); pinch = d; }
    draw();
  });
  const up = e => { fingers.delete(e.pointerId); pinch = fingers.size === 2 ? gap2() : 0; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { e.preventDefault(); zoom(1 + Math.max(-.3, Math.min(.3, e.deltaY * .0012))); }, { passive: false });

  // Si el sistema le quita el WebGL a la página (pasa en celulares con poca memoria), se espera a que lo devuelva.
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); if (vivo) $('#hint3d').textContent = 'El equipo pausó la vista 3D. Se recupera en un momento.'; });
  el.addEventListener('webglcontextrestored', () => { $('#hint3d').textContent = 'Arrastre para girar. Use dos dedos para acercar.'; draw(); });

  $('#hint3d').textContent = 'Arrastre para girar. Use dos dedos para acercar.';
  three = { dispose(){ vivo = false; ro.disconnect(); cancelAnimationFrame(pend); bag.forEach(o => o.dispose()); r.dispose(); r.forceContextLoss(); el.remove(); } };
}

/* ---------- Inicio ---------- */
function init(data){
  D = data; T = D.tienda; for (const p of D.productos) P[p.id] = p;
  $('#boot').textContent = '';
  const sv = store.get(); list = (sv.list || []).filter(id => P[id]); qty = sv.qty || {}; done = new Set((sv.done || []).filter(id => list.includes(id)));
  for (const b of ['#brandW', '#brandA']) $(b).innerHTML = `${I.logo}Pincart`;
  AM = MapView($('#mapA')); RM = MapView($('#map'), 64);
  $('#sugg').innerHTML = ['Arroz', 'Leche', 'Huevos', 'Café', 'Pan', 'Frutas', 'Aseo'].map(x => `<button data-q="${x}">${x}</button>`).join('');
  $('#saved').innerHTML = D.listas.map(l => `<button data-list="${l.id}"><span class="t"><b>${esc(l.nombre)}</b><span>${l.productos.length} productos, ${money(l.productos.reduce((a, id) => a + P[id].precio, 0))}</span></span><em>Agregar</em></button>`).join('');
  heroMap(); show('welcome'); sync();

  $('#go').addEventListener('click', () => { show('app'); tab(list.length ? 'list' : 'search'); });
  $('#q').addEventListener('input', renderSearch);
  $('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; $('#q').value = b.dataset.q; renderSearch(); });
  $('#saved').addEventListener('click', e => {
    const b = e.target.closest('[data-list]'); if (!b) return;
    const l = D.listas.find(x => x.id === b.dataset.list), before = snap();
    for (const id of l.productos) if (!list.includes(id)){ list.push(id); qty[id] = 1; }
    const n = list.length - before.list.length;
    tab('list'); sync();
    toast(n ? `Se agregaron ${n} productos de “${l.nombre}”` : 'Esos productos ya estaban en su lista', n ? before : null);
  });
  for (const id of ['#cat', '#mine', '#pcard']) $(id).addEventListener('click', onClick);
  $('#mapA').addEventListener('click', e => { const g = e.target.closest('[data-id]'); sel = g ? g.dataset.id : null; renderMapTab(!!g); });
  $('#sortAisle').addEventListener('click', () => { sortBy = 'aisle'; renderList(); });
  $('#sortAdded').addEventListener('click', () => { sortBy = 'added'; renderList(); });
  $('#tSearch').addEventListener('click', () => tab('search'));
  $('#tList').addEventListener('click', () => tab('list'));
  $('#tMap').addEventListener('click', () => tab('map'));
  $('#undo').addEventListener('click', () => { if (undo){ ({ list, qty, done } = undo); undo = null; sync(); } $('#toast').classList.remove('on'); });
  $('#build').addEventListener('click', openRoute);
  $('#back').addEventListener('click', () => { show('app'); tab('list'); sync(); });
  $('#zoom').addEventListener('click', () => { follow = !follow; zoomIcon(); moveMap(); });
  $('#b3d').addEventListener('click', open3D);
  $('#close3d').addEventListener('click', close3D);
  if (liviano()) $('#b3d').style.display = 'none';   // ahorro de datos o equipo con poca memoria: solo el mapa 2D
  $('#card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t != null) return toggle(+b.dataset.t);
    if (b.dataset.nf != null) return notFound(+b.dataset.nf);
    if (b.id === 'start') go(0);
    if (b.id === 'got') collectAll();
    if (b.id === 'prev') go(s - 1);
    if (b.id === 'again'){ list = []; qty = {}; done = new Set(); show('app'); tab('search'); sync(); }
  });
  bindSheet();
  addEventListener('resize', () => {
    if ($('#route').classList.contains('on')){ layoutSheet(); moveMap(); }
    if (tabNow === 'map' && $('#app').classList.contains('on')) AM.move(AM.all(), true);
  });
}
fetch('data.json').then(r => r.json()).then(init).catch(() => { const b = $('#boot'); b.classList.remove('sr'); b.style.cssText = 'padding:24px;color:#B42318'; b.textContent = 'No se pudo cargar la tienda. Recargue la página.'; });
}
