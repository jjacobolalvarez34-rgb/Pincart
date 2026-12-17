{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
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

const ICONS = {"amphora":"<path d=\"M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8\" /> <path d=\"M10 5H8a2 2 0 0 0 0 4h.68\" /> <path d=\"M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8\" /> <path d=\"M14 5h2a2 2 0 0 1 0 4h-.68\" /> <path d=\"M18 22H6\" /> <path d=\"M9 2h6\" />","apple":"<path d=\"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z\" /> <path d=\"M10 2c1 .5 2 2 2 5\" />","baby":"<path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\" /> <path d=\"M15 12h.01\" /> <path d=\"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\" /> <path d=\"M9 12h.01\" />","banana":"<path d=\"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5\" /> <path d=\"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11Z\" />","bath":"<path d=\"M10 4 8 6\" /> <path d=\"M17 19v2\" /> <path d=\"M2 12h20\" /> <path d=\"M7 19v2\" /> <path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\" />","battery":"<path d=\"M22 14v-4\" /> <rect x=\"2\" y=\"6\" width=\"16\" height=\"12\" rx=\"2\" />","bean":"<path d=\"M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z\" /> <path d=\"M5.341 10.62a4 4 0 1 0 5.279-5.28\" />","bed":"<path d=\"M2 4v16\" /> <path d=\"M2 8h18a2 2 0 0 1 2 2v10\" /> <path d=\"M2 17h20\" /> <path d=\"M6 8v9\" />","beef":"<circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\" /> <path d=\"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z\" /> <path d=\"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\" />","beer":"<path d=\"M17 11h1a3 3 0 0 1 0 6h-1\" /> <path d=\"M9 12v6\" /> <path d=\"M13 12v6\" /> <path d=\"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5\" /> <path d=\"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\" />","bike":"<path d=\"M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17\" /> <circle cx=\"16\" cy=\"5\" r=\"1\" fill=\"currentColor\" /> <circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\" /> <circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\" />","bone":"<path d=\"M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z\" />","book-open":"<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />","box":"<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" /> <path d=\"m3.3 7 8.7 5 8.7-5\" /> <path d=\"M12 22V12\" />","cake-slice":"<circle cx=\"9\" cy=\"7\" r=\"2\" /> <path d=\"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6\" /> <path d=\"M16 13H3\" /> <path d=\"M16 17H3\" />","candy":"<path d=\"m9.5 7.5-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7Z\" /> <path d=\"M14 6.5v10\" /> <path d=\"M10 7.5v10\" /> <path d=\"m16 7 1-5 1.37.68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1\" /> <path d=\"m8 17-1 5-1.37-.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1\" />","candy-cane":"<path d=\"m10.8 5 2.111 4.223\" /> <path d=\"M17.75 7 15 2.1\" /> <path d=\"m4.874 14.647 2.12 4.24\" /> <path d=\"M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2z\" /> <path d=\"m7.906 9.712 2.005 4.411\" />","carrot":"<path d=\"M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46\" /> <path d=\"M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z\" /> <path d=\"M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z\" />","cat":"<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5\" /> <path d=\"M8 14v.5\" /> <path d=\"M16 14v.5\" /> <path d=\"M11.25 16.25h1.5L12 17z\" />","cheese":"<path d=\"M14 11a3 3 0 0 1-6 0 5 5 0 0 1 6 0\" /> <path d=\"M14.292 2.436a1.55 1.55 0 0 1 1.463-.088l.278.13A10.33 10.33 0 0 1 22 11v8a2 2 0 0 1-2 2h-1.75a.28.28 0 0 1-.265-.25 2 2 0 0 0-3.97 0 .28.28 0 0 1-.265.25H4a2 2 0 0 1-2-2v-.75a.28.28 0 0 1 .25-.265 2 2 0 0 0-.046-3.975.21.21 0 0 1-.204-.214v-2.678a2 2 0 0 1 .952-1.703l6.062-3.732a.3.3 0 0 1 .27-.002A2.5 2.5 0 0 0 13 3.5l-.002-.104a.3.3 0 0 1 .122-.24z\" /> <path d=\"M22 11h-8\" /> <path d=\"M8 11H2\" />","cherry":"<path d=\"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\" /> <path d=\"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\" /> <path d=\"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12\" /> <path d=\"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z\" />","citrus":"<path d=\"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z\" /> <path d=\"M19.65 15.66A8 8 0 0 1 8.35 4.34\" /> <path d=\"m14 10-5.5 5.5\" /> <path d=\"M14 17.85V10H6.15\" />","coffee":"<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />","cookie":"<path d=\"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5\" /> <path d=\"M8.5 8.5v.01\" /> <path d=\"M16 15.5v.01\" /> <path d=\"M12 12v.01\" /> <path d=\"M11 17v.01\" /> <path d=\"M7 14v.01\" />","cooking-pot":"<path d=\"M2 12h20\" /> <path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" /> <path d=\"m4 8 16-4\" /> <path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\" />","croissant":"<path d=\"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z\" /> <path d=\"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83\" /> <path d=\"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4\" /> <path d=\"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2\" /> <path d=\"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5\" />","cup-soda":"<path d=\"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8\" /> <path d=\"M5 8h14\" /> <path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\" /> <path d=\"m12 8 1-6h2\" />","dog":"<path d=\"M11.25 16.25h1.5L12 17z\" /> <path d=\"M16 14v.5\" /> <path d=\"M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309\" /> <path d=\"M8 14v.5\" /> <path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\" />","donut":"<path d=\"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","droplet":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />","droplets":"<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\" /> <path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\" />","drumstick":"<path d=\"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23\" /> <path d=\"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59\" />","dumbbell":"<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" /> <path d=\"m2.5 21.5 1.4-1.4\" /> <path d=\"m20.1 3.9 1.4-1.4\" /> <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" /> <path d=\"m9.6 14.4 4.8-4.8\" />","egg":"<path d=\"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z\" />","fish":"<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\" /> <path d=\"M18 12v.5\" /> <path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\" /> <path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\" /> <path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\" /> <path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\" />","flower-2":"<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <path d=\"M12 10v12\" /> <path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5\" /> <path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5\" />","footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />","gamepad-2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" /> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" /> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" /> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" /> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\" />","glass-water":"<path d=\"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z\" /> <path d=\"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0\" />","glasses":"<circle cx=\"6\" cy=\"15\" r=\"4\" /> <circle cx=\"18\" cy=\"15\" r=\"4\" /> <path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\" /> <path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\" /> <path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\" />","grape":"<path d=\"M22 5V2l-5.89 5.89\" /> <circle cx=\"16.6\" cy=\"15.89\" r=\"3\" /> <circle cx=\"8.11\" cy=\"7.4\" r=\"3\" /> <circle cx=\"12.35\" cy=\"11.65\" r=\"3\" /> <circle cx=\"13.91\" cy=\"5.85\" r=\"3\" /> <circle cx=\"18.15\" cy=\"10.09\" r=\"3\" /> <circle cx=\"6.56\" cy=\"13.2\" r=\"3\" /> <circle cx=\"10.8\" cy=\"17.44\" r=\"3\" /> <circle cx=\"5\" cy=\"19\" r=\"3\" />","ham":"<path d=\"M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856\" /> <path d=\"M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288\" /> <path d=\"M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025\" /> <path d=\"m8.5 16.5-1-1\" />","hammer":"<path d=\"m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9\" /> <path d=\"m18 15 4-4\" /> <path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\" />","headphones":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />","heart-pulse":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" /> <path d=\"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />","ice-cream-cone":"<path d=\"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11\" /> <path d=\"M17 7A5 5 0 0 0 7 7\" /> <path d=\"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4\" />","lamp":"<path d=\"M12 12v6\" /> <path d=\"M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z\" /> <path d=\"M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z\" />","laptop":"<path d=\"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z\" /> <path d=\"M20.054 15.987H3.946\" />","leaf":"<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />","lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />","martini":"<path d=\"M12 12 4.207 4.207A.707.707 0 0 1 4.707 3h14.586a.707.707 0 0 1 .5 1.207z\" /> <path d=\"M12 12v10\" /> <path d=\"M7 22h10\" />","microwave":"<rect width=\"20\" height=\"15\" x=\"2\" y=\"4\" rx=\"2\" /> <rect width=\"8\" height=\"7\" x=\"6\" y=\"8\" rx=\"1\" /> <path d=\"M18 8v7\" /> <path d=\"M6 19v2\" /> <path d=\"M18 19v2\" />","milk":"<path d=\"M8 2h8\" /> <path d=\"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2\" /> <path d=\"M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0\" />","nut":"<path d=\"M12 4V2\" /> <path d=\"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4\" /> <path d=\"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z\" />","package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\" /> <path d=\"m7.5 4.27 9 5.15\" />","paint-bucket":"<path d=\"M11 7 6 2\" /> <path d=\"M18.992 12H2.041\" /> <path d=\"M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595\" /> <path d=\"m8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33\" />","paw-print":"<circle cx=\"11\" cy=\"4\" r=\"2\" /> <circle cx=\"18\" cy=\"8\" r=\"2\" /> <circle cx=\"20\" cy=\"16\" r=\"2\" /> <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z\" />","pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />","pill":"<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\" /> <path d=\"m8.5 8.5 7 7\" />","pizza":"<path d=\"m12 14-1 1\" /> <path d=\"m13.75 18.25-1.25 1.42\" /> <path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\" /> <path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\" /> <path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\" />","popcorn":"<path d=\"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4\" /> <path d=\"M10 22 9 8\" /> <path d=\"m14 22 1-14\" /> <path d=\"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z\" />","popsicle":"<path d=\"M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z\" /> <path d=\"m22 22-5.5-5.5\" />","puzzle":"<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\" />","refrigerator":"<path d=\"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z\" /> <path d=\"M5 10h14\" /> <path d=\"M15 7v6\" />","sandwich":"<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\" /> <path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\" /> <path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\" /> <path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\" /> <rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\" />","scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\" /> <path d=\"M8.12 8.12 12 12\" /> <path d=\"M20 4 8.12 15.88\" /> <circle cx=\"6\" cy=\"18\" r=\"3\" /> <path d=\"M14.8 14.8 20 20\" />","shell":"<path d=\"M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44\" />","shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23\" />","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\" /> <path d=\"M12 18h.01\" />","snowflake":"<line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\" /> <line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\" /> <path d=\"m20 16-4-4 4-4\" /> <path d=\"m4 8 4 4-4 4\" /> <path d=\"m16 4-4 4-4-4\" /> <path d=\"m8 20 4-4 4 4\" />","sofa":"<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\" /> <path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\" /> <path d=\"M4 18v2\" /> <path d=\"M20 18v2\" /> <path d=\"M12 4v9\" />","soup":"<path d=\"M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62\" /> <path d=\"M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62\" /> <path d=\"M19.5 12 22 6\" /> <path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\" /> <path d=\"M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62\" /> <path d=\"M7 21h10\" />","sparkles":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />","spray-can":"<path d=\"M3 3h.01\" /> <path d=\"M7 5h.01\" /> <path d=\"M11 7h.01\" /> <path d=\"M3 7h.01\" /> <path d=\"M7 9h.01\" /> <path d=\"M3 11h.01\" /> <rect width=\"4\" height=\"4\" x=\"15\" y=\"5\" /> <path d=\"m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2\" /> <path d=\"m13 14 8-2\" /> <path d=\"m13 19 8-2\" />","sprout":"<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />","tent":"<path d=\"M3.5 21 14 3\" /> <path d=\"M20.5 21 10 3\" /> <path d=\"M15.5 21 12 15l-3.5 6\" /> <path d=\"M2 21h20\" />","toilet":"<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\" /> <path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\" />","tv":"<path d=\"m17 2-5 5-5-5\" /> <rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" />","utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\" />","washing-machine":"<path d=\"M3 6h3\" /> <path d=\"M17 6h.01\" /> <rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\" /> <circle cx=\"12\" cy=\"13\" r=\"5\" /> <path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\" />","watch":"<path d=\"M12 10v2.2l1.6 1\" /> <path d=\"m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05\" /> <path d=\"m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" />","wheat":"<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />","wine":"<path d=\"M8 22h8\" /> <path d=\"M7 10h10\" /> <path d=\"M12 15v7\" /> <path d=\"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5\" />","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\" />"};
// Color de cada familia de productos: [fondo, ícono]. El "tipo" viene en cada producto y sección (ver docs/DISENO.md).
const DEPT = {
  frutas: ['#E2F1DA', '#2F7A3A'], carnes: ['#F8E3DF', '#A3402F'], pescaderia: ['#DDEFF3', '#1F6676'], charcuteria: ['#F4E9DC', '#7D5530'],
  panaderia: ['#F6ECD8', '#8A5A1C'], lacteos: ['#E0ECF7', '#2F5F96'], congelados: ['#E1F0F7', '#256E8C'], licores: ['#F3E4EA', '#8A3355'],
  granos: ['#F3EDDC', '#7A5A20'], despensa: ['#FBE8DA', '#A4501E'], desayuno: ['#EFE5DC', '#6B4426'], snacks: ['#FCF0D5', '#9A6500'],
  bebidas: ['#DDF0F2', '#1F6E78'], aseo: ['#E6EDF7', '#34598C'], cuidado: ['#F0E6F5', '#6E4290'], farmacia: ['#E4F2EC', '#1E7356'],
  bebe: ['#EAF3EE', '#3C7A5A'], mascotas: ['#F1EEE2', '#6E6228'], hogar: ['#ECEFF1', '#4A5A66'], electro: ['#E4E7F4', '#3B4A8C'],
  ferreteria: ['#EEEAE4', '#5E5244'], jugueteria: ['#FFF1D6', '#9A5B00'], deportes: ['#E8F0DE', '#4C6B22'], ropa: ['#F5E9EF', '#7E3F5C']
};
const tono = t => DEPT[t] || ['#EEF1EF', '#3A433E'];
const thumb = (p, size = '') => { const [b, c] = tono(p.tipo); return `<span class="th ${size}" style="--tb:${b};--tc:${c}" aria-hidden="true">${p.imagen ? `<img src="${esc(p.imagen)}" alt="">` : `<svg viewBox="0 0 24 24">${ICONS[p.icono] || ''}</svg>`}</span>`; };
let D, T, P = {}, list = [], qty = {}, done = new Set(), sortBy = 'aisle', R = null, s = -1, follow = true, sel = null;
const store = {
  get(){ try { const v = JSON.parse(localStorage.getItem('pincart-list:' + T.id) || '[]'); return Array.isArray(v) ? { list: v } : v; } catch(e){ return {}; } },
  set(){ try { localStorage.setItem('pincart-list:' + T.id, JSON.stringify({ list, qty, done: [...done] })); } catch(e){} }
};
const q = id => qty[id] || 1;

/* ---------- Física: resorte (damping ratio + response) ---------- */
function spring(from, to, { response = .4, damping = 1, velocity } = {}, onFrame, onDone){
  let x = from.slice(), v = velocity ? velocity.slice() : from.map(() => 0), id, last = performance.now();
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
  const tick = now => {
    // el sello de rAF puede ser anterior a performance.now() del arranque: sin tiempo negativo (con CPU lenta daba viewBox negativos)
    const dt = Math.max(0, Math.min(.034, (now - last) / 1000)) / 4; last = Math.max(last, now);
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

/* ---------- Grafo de pasillos (web/motor-ruta.js) ---------- */
let MR = null;   // PincartMotor(T, P), se crea en init() cuando llegan los datos
const plan = (...a) => MR.plan(...a), toSteps = pl => MR.toSteps(pl), keyOf = p => MR.keyOf(p), lenPts = pts => MR.lenPts(pts);

/* ---------- Dirección: pasillo + tramo ---------- */
const secOf = id => T.secciones.find(x => x.id === id);
const aisleOf = n => T.pasillos.find(a => a.numero === +n);
const code = id => secOf(id).codigo;
function tramo(p){
  const z = p.pasillo ? aisleOf(p.pasillo) : secOf(p.seccion), dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1];
  const f = ((p.x - z.a[0]) * dx + (p.y - z.a[1]) * dy) / (dx * dx + dy * dy);   // 0 = lado de la entrada
  return 'ABCD'[Math.max(0, Math.min(3, Math.floor(f * 4)))];
}
const addr = p => p.pasillo ? `<span class="addr" title="Pasillo ${p.pasillo}, tramo ${tramo(p)}">${p.pasillo}<small>${tramo(p)}</small></span>` : `<span class="addr w" title="${esc(secOf(p.seccion).nombre)}, tramo ${tramo(p)}">${code(p.seccion)}<small>${tramo(p)}</small></span>`;
const addrSm = p => p.pasillo ? `<i class="addr sm">${p.pasillo}<small>${tramo(p)}</small></i>` : `<i class="addr sm w">${code(p.seccion)}<small>${tramo(p)}</small></i>`;
const addrText = p => (p.pasillo ? 'Pasillo ' + p.pasillo : secOf(p.seccion).nombre) + ', tramo ' + tramo(p);
function groups(items){
  const g = new Map();
  for (const p of items){ const k = keyOf(p); if (!g.has(k)) g.set(k, []); g.get(k).push(p); }
  const order = k => k[0] === 's' ? T.secciones.findIndex(x => x.id === k.slice(1)) : 1000 + +k.slice(1);
  return [...g.entries()].sort((a, b) => order(a[0]) - order(b[0]));
}
const ghead = (k, ps) => k[0] === 's' ? `<div class="gh" id="g-${k}"><b>${esc(secOf(k.slice(1)).nombre)}</b><span>Sección</span></div>` : `<div class="gh" id="g-${k}"><span>Pasillo ${k.slice(1)}</span><b>${esc(aisleOf(k.slice(1)).categoria)}</b></div>`;

/* ---------- Mapa ---------- */
// Color de una góndola: el de lo que vende el pasillo que tiene al lado (se reconoce de lejos, igual que en 3D).
let tipoPas = null;
function tipoGondola(g){
  if (!tipoPas){ tipoPas = new Map(); for (const p of D.productos) if (p.pasillo && !tipoPas.has(p.pasillo)) tipoPas.set(p.pasillo, p.tipo); }
  const v = g.h > g.w, cx = g.x + g.w / 2, cy = g.y + g.h / 2;
  let mejor = null, dm = 1e9;
  for (const a of T.pasillos){
    const ax = (a.a[0] + a.b[0]) / 2, ay = (a.a[1] + a.b[1]) / 2;
    const paralelo = v ? Math.abs(a.a[0] - a.b[0]) < .01 : Math.abs(a.a[1] - a.b[1]) < .01;
    const dentro = v ? ay > g.y && ay < g.y + g.h : ax > g.x && ax < g.x + g.w;
    const d = v ? Math.abs(ax - cx) : Math.abs(ay - cy);
    if (paralelo && dentro && d < dm && d < 7){ dm = d; mejor = a; }
  }
  return mejor ? tipoPas.get(mejor.numero) : null;
}
function mapSVG(){
  const d = T.entrada.puerta;
  let o = `<rect class="floor" x="0" y="0" width="${T.ancho}" height="${T.alto}" rx="1.5"/>`;
  o += `<line class="door" x1="${d.x1}" y1="${d.y1}" x2="${d.x2}" y2="${d.y2}"/>`;
  for (const c of T.secciones) o += `<rect class="sec" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="1" style="fill:${tono(c.tipo)[0]}"/>`;
  for (const g of T.gondolas){ const t = tipoGondola(g), c = t ? tono(t) : null;
    o += `<rect class="gon" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx=".5"${c ? ` style="fill:${c[0]};stroke:${c[1]}"` : ''}/>`; }
  for (const a of T.pasillos){
    const L = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]), ux = (a.b[0] - a.a[0]) / L, uy = (a.b[1] - a.a[1]) / L;
    for (const [px, py, k] of [[a.a[0], a.a[1], -1], [a.b[0], a.b[1], 1]]){
      const x = px + ux * k * 3.8, y = py + uy * k * 3.8;
      o += `<g><rect class="anum" x="${x - 2.6}" y="${y - 2.5}" width="5.2" height="5" rx="1"/><text x="${x}" y="${y + .1}" text-anchor="middle" dominant-baseline="central">${a.numero}</text></g>`;
    }
  }
  const z = T.cajas.zona, n = T.cajas.cantidad, hz = z.w >= z.h, L = hz ? z.w : z.h, w = Math.min(6, L / n * .6), gap = n > 1 ? (L - n * w) / (n - 1) : 0;
  for (let i = 0; i < n; i++) o += hz ? `<rect class="caja" x="${z.x + i * (w + gap)}" y="${z.y}" width="${w}" height="${z.h}" rx=".6"/>` : `<rect class="caja" x="${z.x}" y="${z.y + i * (w + gap)}" width="${z.w}" height="${w}" rx=".6"/>`;
  // Rótulos: tamaño fijo en pantalla (sirven igual en una tienda pequeña y en un hipermercado)
  const tag = (x, y, t, rot = 0, max = 0) => `<g class="tag mk" data-max="${max}" style="transform:translate(${x}px,${y}px) scale(calc(var(--k) * var(--s, 1)))"><text text-anchor="middle" dominant-baseline="central"${rot ? ' transform="rotate(-90)"' : ''}>${esc(t)}</text></g>`;
  for (const c of T.secciones){ const v = c.h > c.w * 1.6; o += tag(c.x + c.w / 2, c.y + c.h / 2, c.nombre, v, (v ? c.h : c.w) - 2); }
  o += tag(z.x + z.w / 2, z.y + z.h / 2, 'Cajas', 0, Math.max(z.w, z.h));
  o += tag((d.x1 + d.x2) / 2 + (d.y1 === d.y2 ? 0 : d.x1 < T.ancho / 2 ? 5 : -5), (d.y1 + d.y2) / 2 + (d.y1 === d.y2 ? (d.y1 > T.alto / 2 ? -3.5 : 3.5) : 0), 'Entrada');
  return o;
}
// Globo con texto de tamaño fijo en pantalla, apuntando a un punto del plano (encima de él)
const globo = (x, y, t, cls) => { const w = Math.round(t.length * 7.1 + 22);
  return `<g class="globo mk ${cls}" ${at(x, y)}><g class="gb"><rect x="${-w / 2}" y="-50" width="${w}" height="28" rx="14"/><path d="M-6 -22.5h12l-6 7z"/><text y="-36">${esc(t)}</text></g></g>`; };
const toD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
// Los rótulos de sección miden 12 px en pantalla; si su sección se ve más pequeña, se encogen o se ocultan.
function fitTags(svg, k){
  for (const g of svg.querySelectorAll('.tag[data-max]')){
    const max = +g.dataset.max; if (!max) continue;
    const t = g.firstChild, w = g._w || (g._w = t.getComputedTextLength() || 1);
    const sc = Math.min(1, max / k / w);
    g.style.setProperty('--s', sc.toFixed(3)); g.classList.toggle('off', sc < .75);
  }
}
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
    draw(inner){ el.innerHTML = `<svg viewBox="${vb.map(n => n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" style="--k:${(vb[2] / Math.max(1, el.clientWidth)).toFixed(4)}">${mapSVG()}${inner}</svg>`; fitTags(el.firstChild, vb[2] / Math.max(1, el.clientWidth)); },
    move(t, instant){
      stop(); const svg = el.querySelector('svg'); if (!svg) return;
      const set = x => { vb = x; svg.setAttribute('viewBox', x.map(n => n.toFixed(2)).join(' ')); svg.style.setProperty('--k', (x[2] / Math.max(1, el.clientWidth)).toFixed(4)); fitTags(svg, x[2] / Math.max(1, el.clientWidth)); };
      if (instant) return set(t);
      stop = spring(vb, t, { response: .55, damping: 1 }, set);
    },
    set(t){ stop(); vb = t; },
    margen(t){ top = t; }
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
const stopSub = st => st.key[0] === 's' ? 'Sección' : aisleOf(st.key.slice(1)).categoria;
function say(t){ $('#say').textContent = t; }
function moveMap(){
  if (!R) return;
  const n = R.steps.length;
  RM.margen(follow && s >= 0 ? 112 : 64);   // con el globo "Vaya aquí" encima de la parada hace falta más aire arriba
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
  const ahora = started ? (s < n ? R.steps[s].path : R.final.path) : null;
  if (ahora && ahora.length > 1) o += `<path class="r-flow" d="${toD(ahora)}"/>`;
  R.steps.forEach((st, i) => st.items.forEach(p => {
    const cls = p.st === 'ok' ? 'done' : p.st === 'skip' ? 'skip' : started && i === s ? 'now' : '';
    if (cls === 'now') o += `<g class="mk" ${at(p.x, p.y)}><circle class="pulse" r="11"/></g>`;
    o += `<g class="stop mk ${cls}" ${at(p.x, p.y)}><circle r="11"/><text y="1">${i + 1}</text></g>`;
  }));
  if (started){
    const a = s < n ? R.steps[s].path[0] : R.final.path[0];
    if (a) o += `<g class="mk" ${at(a[0], a[1])}><circle class="you" r="8"/></g>` + globo(a[0], a[1], 'Usted está aquí', 'yo');
    if (s < n){ const st = R.steps[s], xs = st.items.map(p => p.x), ys = st.items.map(p => p.y);
      o += globo(Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) / 2, Math.min(...ys), 'Vaya aquí · ' + stopName(st), 'va'); }
    else { const z = T.cajas.zona; o += globo(z.x + z.w / 2, z.y, 'Vaya a las cajas', 'va'); }
  }
  RM.draw(o);
  if (G) G.ruta(R, s);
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
    const big = st.key[0] === 's' ? `<span class="addr w">${code(st.key.slice(1))}</span>` : `<span class="addr">${st.key.slice(1)}</span>`;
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
  $('#stops').innerHTML = `<ul class="dir">${R.steps.map((st, i) => `<li class="${s < 0 ? '' : i < s ? 'done' : i === s ? 'now' : ''}">${st.key[0] === 's' ? `<span class="addr w">${code(st.key.slice(1))}</span>` : `<span class="addr">${st.key.slice(1)}</span>`}<div class="t"><b>${i + 1}. ${esc(stopName(st))}</b><span>${st.items.map(p => nameQ(p) + (p.st === 'skip' ? ' (no encontrado)' : '')).join(', ')}</span></div></li>`).join('')}<li class="${s >= R.steps.length ? 'now' : ''}"><span class="addr w">$</span><div class="t"><b>Cajas</b><span>${m(R.final.len)} desde la última parada</span></div></li></ul>`;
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
  pintarVista();
  if (vista3d && hayWebGL) verVista(true);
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
/* ---------- Guía en 3D (web/tienda-3d.js sobre three.js) ---------- */
// Arranca en 3D si el equipo tiene WebGL: "Usted está aquí" -> "Vaya aquí" con la tienda dibujada por dentro.
// El plano 2D queda a un toque (#b3d) y la elección se recuerda. Mientras carga el 3D se ve el plano.
let G = null, G3 = null, vista3d = true;   // G: guía abierta; G3: promesa de carga
try { vista3d = localStorage.getItem('pincart-vista') !== '2d'; } catch(e){}
const hayWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch(e){ return false; } })();
function cargarScript(src){
  return new Promise((ok, no) => { const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); });
}
function abrir3D(){
  if (G) return Promise.resolve(G);
  if (!G3) G3 = (window.THREE ? Promise.resolve() : cargarScript('vendor/three-pincart.min.js'))
    .then(() => window.PincartTienda3D || cargarScript('tienda-3d.js'))
    .then(() => {
      G = PincartTienda3D(THREE, $('#g3d'), T, { tono, productos: D.productos, arriba: 64, alMover: () => { follow = false; zoomIcon(); } });
      if (!G) throw new Error('sin WebGL');
      return G;
    })
    .catch(e => { G3 = null; vista3d = false; pintarVista(); say('La vista 3D no está disponible en este equipo. Siga con el plano.'); throw e; });
  return G3;
}
function pintarVista(){
  const b = $('#b3d'), en3d = vista3d && !!G;
  $('#route').classList.toggle('v3', en3d);
  if (G) G.activo(en3d && $('#route').classList.contains('on'));
  b.textContent = vista3d ? 'Plano' : '3D';
  b.setAttribute('aria-label', vista3d ? 'Ver el plano de la tienda' : 'Ver la tienda en 3D');
  b.hidden = !hayWebGL;
}
function verVista(en3d){
  vista3d = en3d && hayWebGL;
  try { localStorage.setItem('pincart-vista', vista3d ? '3d' : '2d'); } catch(e){}
  pintarVista();
  if (!vista3d) { moveMap(); return; }
  abrir3D().then(g => { if (!R) return; g.ruta(R, s); g.seguir(follow); pintarVista(); pista3D(); }).catch(() => {});
}
let pistaVista = false;
function pista3D(){   // una sola vez por visita: cómo se mueve la cámara
  if (pistaVista) return; pistaVista = true;
  const h = $('#hint3d'); h.classList.add('on'); setTimeout(() => h.classList.remove('on'), 3600);
}
/* ---------- Cuenta (opcional; web/cuenta.js) ---------- */
// Nunca bloquea: "Seguir sin cuenta" siempre está. Mientras no haya servidor, cada intento lo explica sin fingir un envío.
let cuentaDesde = 'welcome';
const avisoCuenta = t => { $('#cAviso').innerHTML = t ? `<p class="aviso">${svgI('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/>')}<span>${esc(t)}</span></p>` : ''; };
const PRONTO = 'Las cuentas se activan pronto. Por ahora su lista queda guardada en este celular y puede seguir sin cuenta.';
function abrirCuenta(){
  cuentaDesde = $('#app').classList.contains('on') ? 'app' : 'welcome';
  $('#cInicio').hidden = false; $('#cPasoCodigo').hidden = true; avisoCuenta('');
  $('#cErrCorreo').textContent = ''; $('#cCorreo').removeAttribute('aria-invalid');
  show('cuenta');
}
function cerrarCuenta(){ show(cuentaDesde); }
function bindCuenta(){
  const C = window.PincartCuenta;
  $('#bCuenta').addEventListener('click', abrirCuenta);
  $('#cVolver').addEventListener('click', cerrarCuenta);
  $('#cSin').addEventListener('click', () => { show('app'); tab(list.length ? 'list' : 'search'); });
  for (const b of document.querySelectorAll('[data-prov]')) b.addEventListener('click', () => C.conProveedor(b.dataset.prov).then(r => avisoCuenta(r.ok ? '' : PRONTO)));
  $('#cFormCorreo').addEventListener('submit', e => {
    e.preventDefault();
    const c = $('#cCorreo').value.trim();
    if (!C.correoValido(c)){ $('#cCorreo').setAttribute('aria-invalid', 'true'); $('#cErrCorreo').textContent = 'Revise el correo: debe ser como nombre@correo.com'; $('#cCorreo').focus(); return; }
    $('#cCorreo').removeAttribute('aria-invalid'); $('#cErrCorreo').textContent = '';
    C.pedirCodigo(c).then(r => {
      if (r.ok){ $('#cA').textContent = c; $('#cInicio').hidden = true; $('#cPasoCodigo').hidden = false; avisoCuenta(''); $('#cCodigo').focus(); }
      else avisoCuenta(PRONTO);
    });
  });
  $('#cFormCodigo').addEventListener('submit', e => {
    e.preventDefault();
    const k = $('#cCodigo').value.replace(/\D/g, '');
    if (k.length !== 6){ $('#cCodigo').setAttribute('aria-invalid', 'true'); $('#cErrCodigo').textContent = 'El código tiene 6 números.'; return; }
    C.verificar($('#cA').textContent, k).then(r => { if (r.ok) cerrarCuenta(); else avisoCuenta(r.motivo === 'pronto' ? PRONTO : 'Ese código no sirve. Revise el correo o pida otro.'); });
  });
  $('#cCodigo').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); e.target.removeAttribute('aria-invalid'); $('#cErrCodigo').textContent = ''; });
  $('#cOtroCorreo').addEventListener('click', () => { $('#cPasoCodigo').hidden = true; $('#cInicio').hidden = false; $('#cCorreo').focus(); });
}

/* ---------- Botón Atrás del celular (web/nativo.js) ---------- */
// Recorrido -> lista; cuenta -> de donde vino; app -> bienvenida. En la bienvenida la app se minimiza.
addEventListener('pincart:atras', e => {
  const en = id => $('#' + id).classList.contains('on');
  if (en('route')){ e.preventDefault(); $('#back').click(); }
  else if (en('cuenta')){ e.preventDefault(); cerrarCuenta(); }
  else if (en('app')){ e.preventDefault(); show('welcome'); }
});

/* ---------- Inicio ---------- */
function init(data){
  D = data; T = D.tienda; for (const p of D.productos) P[p.id] = p;
  MR = PincartMotor(T, P);
  $('#boot').textContent = '';
  const sv = store.get(); list = (sv.list || []).filter(id => P[id]); qty = sv.qty || {}; done = new Set((sv.done || []).filter(id => list.includes(id)));
  for (const b of ['#brandW', '#brandA']) $(b).innerHTML = `${I.logo}Pincart`;
  $('#wStore').textContent = T.nombre; $('#tStore').textContent = T.nombre; $('#q').placeholder = 'Buscar en ' + T.nombre;
  $('#wKind').textContent = `${T.formato} · ${T.ciudad} · ${T.pasillos.length} pasillos`;
  $('#stores').innerHTML = TIENDAS.map(t => `<a href="?tienda=${encodeURIComponent(t.id)}" class="${t.id === T.id ? 'on' : ''}" ${t.id === T.id ? 'aria-current="true"' : ''}><b>${esc(t.nombre)}</b><span>${esc(t.formato)} · ${t.pasillos} pasillos · ${t.area_m2.toLocaleString('es-CO')} m²</span></a>`).join('');
  $('#change').addEventListener('click', () => { const w = $('#storesWrap'); w.hidden = !w.hidden; $('#change').setAttribute('aria-expanded', String(!w.hidden)); });
  AM = MapView($('#mapA')); RM = MapView($('#map'), 64);
  $('#sugg').innerHTML = ['Arroz', 'Leche', 'Huevos', 'Café', 'Pan', 'Frutas', 'Aseo'].map(x => `<button data-q="${x}">${x}</button>`).join('');
  $('#saved').innerHTML = D.listas.map(l => `<button data-list="${l.id}"><span class="t"><b>${esc(l.nombre)}</b><span>${l.productos.length} productos, ${money(l.productos.reduce((a, id) => a + P[id].precio, 0))}</span></span><em>Agregar</em></button>`).join('');
  heroMap(); show('welcome'); sync();
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('anim')));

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
  $('#back').addEventListener('click', () => { show('app'); tab('list'); sync(); if (G) G.activo(false); });
  $('#zoom').addEventListener('click', () => { follow = !follow; zoomIcon(); moveMap(); if (G) G.seguir(follow); });
  $('#b3d').addEventListener('click', () => verVista(!vista3d));
  pintarVista();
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
  bindCuenta();
  addEventListener('resize', () => {
    if ($('#route').classList.contains('on')){ layoutSheet(); moveMap(); }
    if (tabNow === 'map' && $('#app').classList.contains('on')) AM.move(AM.all(), true);
  });
}
let TIENDAS = [];
function elegirTienda(lista){
  const pedida = new URLSearchParams(location.search).get('tienda');
  let ultima = null; try { ultima = localStorage.getItem('pincart-tienda'); } catch(e){}
  return lista.find(t => t.id === pedida) || lista.find(t => t.id === ultima) || lista[0];
}
fetch('tiendas/index.json').then(r => r.json()).then(ix => {
  TIENDAS = ix.tiendas; const t = elegirTienda(TIENDAS);
  try { localStorage.setItem('pincart-tienda', t.id); } catch(e){}
  return fetch(t.archivo).then(r => r.json());
}).then(init).catch(() => { const b = $('#boot'); b.classList.remove('sr'); b.style.cssText = 'padding:24px;color:#B42318'; b.textContent = 'No se pudo cargar la tienda. Recargue la página.'; });
}
