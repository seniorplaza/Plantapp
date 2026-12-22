'use strict';
const L = window.PlantLogic;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const todayISO = () => L.toISODate(new Date());
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Iconos Google Material monocromos (paths oficiales, fill currentColor) */
const MATERIAL_ICONS = {"water_drop": "M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zM7.83 14c.37 0 .67.26.74.62.41 2.22 2.28 2.98 3.64 2.87.43-.02.79.32.79.75 0 .4-.32.73-.72.75-2.13.13-4.62-1.09-5.19-4.12a.75.75 0 0 1 .74-.87z", "grass": "M12 20H2v-2h5.75A8.032 8.032 0 0 0 2 12.26c.64-.16 1.31-.26 2-.26 4.42 0 8 3.58 8 8zm10-7.74c-.64-.16-1.31-.26-2-.26-2.93 0-5.48 1.58-6.88 3.93a9.82 9.82 0 0 1 .87 4.07h8v-2h-5.75A8.061 8.061 0 0 1 22 12.26zm-6.36-1.24a10.03 10.03 0 0 1 4.09-5C15.44 6.16 12 9.67 12 14v.02c.95-1.27 2.2-2.3 3.64-3zm-4.22-2.17A8.527 8.527 0 0 0 6.7 4C8.14 5.86 9 8.18 9 10.71c0 .21-.03.41-.04.61.43.24.83.52 1.22.82a9.91 9.91 0 0 1 1.24-3.29z", "content_cut": "M9.64 7.64c.23-.5.36-1.05.36-1.64 0-2.21-1.79-4-4-4S2 3.79 2 6s1.79 4 4 4c.59 0 1.14-.13 1.64-.36L10 12l-2.36 2.36C7.14 14.13 6.59 14 6 14c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4c0-.59-.13-1.14-.36-1.64L12 14l7 7h3v-1L9.64 7.64zM6 8c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm0 12c-1.1 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm6-7.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5zM19 3l-6 6 2 2 7-7V3z", "yard": "M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 8.22a1.562 1.562 0 0 1 2.45-1.28l-.01-.12c0-.86.7-1.56 1.56-1.56s1.56.7 1.56 1.56l-.01.12A1.562 1.562 0 0 1 16 8.22c0 .62-.37 1.16-.89 1.4.52.25.89.79.89 1.41 0 .86-.7 1.56-1.56 1.56-.33 0-.64-.11-.89-.28l.01.12c0 .86-.7 1.56-1.56 1.56s-1.56-.7-1.56-1.56l.01-.12A1.562 1.562 0 0 1 8 11.03c0-.62.37-1.16.89-1.4C8.37 9.38 8 8.84 8 8.22zM12 19c-3.31 0-6-2.69-6-6 3.31 0 6 2.69 6 6 0-3.31 2.69-6 6-6 0 3.31-2.69 6-6 6z", "cleaning_services": "M16 11h-1V3c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v8H8c-2.76 0-5 2.24-5 5v7h18v-7c0-2.76-2.24-5-5-5zm3 10h-2v-3c0-.55-.45-1-1-1s-1 .45-1 1v3h-2v-3c0-.55-.45-1-1-1s-1 .45-1 1v3H9v-3c0-.55-.45-1-1-1s-1 .45-1 1v3H5v-5c0-1.65 1.35-3 3-3h8c1.65 0 3 1.35 3 3v5z", "search": "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z", "autorenew": "M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8A5.87 5.87 0 0 1 6 12c0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z", "pets": "M17.34 14.86c-.87-1.02-1.6-1.89-2.48-2.91-.46-.54-1.05-1.08-1.75-1.32-.11-.04-.22-.07-.33-.09-.25-.04-.52-.04-.78-.04s-.53 0-.79.05c-.11.02-.22.05-.33.09-.7.24-1.28.78-1.75 1.32-.87 1.02-1.6 1.89-2.48 2.91-1.31 1.31-2.92 2.76-2.62 4.79.29 1.02 1.02 2.03 2.33 2.32.73.15 3.06-.44 5.54-.44h.18c2.48 0 4.81.58 5.54.44 1.31-.29 2.04-1.31 2.33-2.32.31-2.04-1.3-3.49-2.61-4.8z", "volume_up": "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z", "photo_camera": "M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z", "home": "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z", "weekend": "M21 10c-1.1 0-2 .9-2 2v3H5v-3a2 2 0 1 0-4 0v5c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2v-5c0-1.1-.9-2-2-2zm-3-5H6c-1.1 0-2 .9-2 2v2.15c1.16.41 2 1.52 2 2.81V14h12v-2.03c0-1.3.84-2.4 2-2.81V7c0-1.1-.9-2-2-2z", "wb_cloudy": "M19.36 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.64-4.96z", "ac_unit": "M22 11h-4.17l3.24-3.24-1.41-1.42L15 11h-2V9l4.66-4.66-1.42-1.41L13 6.17V2h-2v4.17L7.76 2.93 6.34 4.34 11 9v2H9L4.34 6.34 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.42L9 13h2v2l-4.66 4.66 1.42 1.41L11 17.83V22h2v-4.17l3.24 3.24 1.42-1.41L13 15v-2h2l4.66 4.66 1.41-1.42L17.83 13H22z", "thermostat": "M15 13V5c0-1.66-1.34-3-3-3S9 3.34 9 5v8c-1.21.91-2 2.37-2 4 0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.63-.79-3.09-2-4zm-4-2V5c0-.55.45-1 1-1s1 .45 1 1v1h-1v1h1v2h-1v1h1v1h-2z", "thunderstorm": "M17.92 7.02C17.45 4.18 14.97 2 12 2 9.82 2 7.83 3.18 6.78 5.06 4.09 5.41 2 7.74 2 10.5 2 13.53 4.47 16 7.5 16h10c2.48 0 4.5-2.02 4.5-4.5a4.5 4.5 0 0 0-4.08-4.48zM14.8 17l-2.9 3.32 2 1L11.55 24h2.65l2.9-3.32-2-1L17.45 17zm-6 0-2.9 3.32 2 1L5.55 24H8.2l2.9-3.32-2-1L11.45 17z", "cake": "M12 6a2 2 0 0 0 2-2c0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm4.6 9.99-1.07-1.07-1.08 1.07c-1.3 1.3-3.58 1.31-4.89 0l-1.07-1.07-1.09 1.07C6.75 16.64 5.88 17 4.96 17c-.73 0-1.4-.23-1.96-.61V21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-4.61c-.56.38-1.23.61-1.96.61-.92 0-1.79-.36-2.44-1.01zM18 9h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v1.54c0 1.08.88 1.96 1.96 1.96.52 0 1.02-.2 1.38-.57l2.14-2.13 2.13 2.13c.74.74 2.03.74 2.77 0l2.14-2.13 2.13 2.13c.37.37.86.57 1.38.57 1.08 0 1.96-.88 1.96-1.96V12C21 10.34 19.66 9 18 9z", "local_florist": "M12 22a9 9 0 0 0 9-9 9 9 0 0 0-9 9zM5.6 10.25a2.5 2.5 0 0 0 3.92 2.06l-.02.19a2.5 2.5 0 0 0 5 0l-.02-.19c.4.28.89.44 1.42.44a2.5 2.5 0 0 0 2.5-2.5c0-1-.59-1.85-1.43-2.25.84-.4 1.43-1.25 1.43-2.25a2.5 2.5 0 0 0-3.92-2.06l.02-.19a2.5 2.5 0 0 0-5 0l.02.19c-.4-.28-.89-.44-1.42-.44a2.5 2.5 0 0 0-2.5 2.5c0 1 .59 1.85 1.43 2.25-.84.4-1.43 1.25-1.43 2.25zM12 5.5a2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 1 0-5zM3 13a9 9 0 0 0 9 9 9 9 0 0 0-9-9z", "local_fire_department": "m12 12.9-2.13 2.09c-.56.56-.87 1.29-.87 2.07C9 18.68 10.35 20 12 20s3-1.32 3-2.94c0-.78-.31-1.52-.87-2.07L12 12.9zm16 6-.44.55C14.38 8.02 12 7.19 12 5.3V2S4 6 4 13c0 2.92 1.56 5.47 3.89 6.86-.56-.79-.89-1.76-.89-2.8 0-1.32.52-2.56 1.47-3.5L12 10.1l3.53 3.47c.95.93 1.47 2.17 1.47 3.5 0 1.02-.31 1.96-.85 2.75 1.89-1.15 3.29-3.06 3.71-5.3.66-3.55-1.07-6.9-3.86-8.52z", "favorite": "m12 21.35-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z", "save": "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z", "check_circle": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z", "warning": "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z", "wb_sunny": "m6.76 4.84-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7 1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91 1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z", "support": "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm7.46 7.12-2.78 1.15a4.982 4.982 0 0 0-2.95-2.94l1.15-2.78c2.1.8 3.77 2.47 4.58 4.57zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zM9.13 4.54l1.17 2.78a5 5 0 0 0-2.98 2.97L4.54 9.13a7.984 7.984 0 0 1 4.59-4.59zM4.54 14.87l2.78-1.15a4.968 4.968 0 0 0 2.97 2.96l-1.17 2.78a7.996 7.996 0 0 1-4.58-4.59zm10.34 4.59-1.15-2.78a4.978 4.978 0 0 0 2.95-2.97l2.78 1.17a8.007 8.007 0 0 1-4.58 4.58z", "medical_services": "M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm6 11h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z", "nature": "M13 16.12a7 7 0 0 0 6.17-6.95c0-3.87-3.13-7-7-7s-7 3.13-7 7A6.98 6.98 0 0 0 11 16.06V20H5v2h14v-2h-6v-3.88z", "photo_library": "M22 16V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2zm-11-4 2.03 2.71L16 11l4 5H8l3-4zM2 6v14c0 1.1.9 2 2 2h14v-2H4V6H2z", "add": "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z", "history": "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z", "qr_code_2": "M15 21h-2v-2h2v2zm-2-7h-2v5h2v-5zm8-2h-2v4h2v-4zm-2-2h-2v2h2v-2zM7 12H5v2h2v-2zm-2-2H3v2h2v-2zm7-5h2V3h-2v2zm-7.5-.5v3h3v-3h-3zM9 9H3V3h6v6zm-4.5 7.5v3h3v-3h-3zM9 21H3v-6h6v6zm7.5-16.5v3h3v-3h-3zM21 9h-6V3h6v6zm-2 10v-3h-4v2h2v3h4v-2h-2zm-2-7h-4v2h4v-2zm-4-2H7v2h2v2h2v-2h2v-2zm1-1V7h-2V5h-2v4h4zM6.75 5.25h-1.5v1.5h1.5v-1.5zm0 12h-1.5v1.5h1.5v-1.5zm12-12h-1.5v1.5h1.5v-1.5z", "place": "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z", "celebration": "m2 22 14-5-9-9zm12.53-9.47 5.59-5.59a1.25 1.25 0 0 1 1.77 0l.59.59 1.06-1.06-.59-.59a2.758 2.758 0 0 0-3.89 0l-5.59 5.59 1.06 1.06zm-4.47-5.65-.59.59 1.06 1.06.59-.59a2.758 2.758 0 0 0 0-3.89l-.59-.59-1.06 1.07.59.59c.48.48.48 1.28 0 1.76zm7 5-1.59 1.59 1.06 1.06 1.59-1.59a1.25 1.25 0 0 1 1.77 0l1.61 1.61 1.06-1.06-1.61-1.61a2.758 2.758 0 0 0-3.89 0zm-2-6-3.59 3.59 1.06 1.06 3.59-3.59a2.758 2.758 0 0 0 0-3.89l-1.59-1.59-1.06 1.06 1.59 1.59c.48.49.48 1.29 0 1.77z", "note_alt": "M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7-.25c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zM9.1 17H7v-2.14l5.96-5.96 2.12 2.12L9.1 17zm7.75-7.73-1.06 1.06-2.12-2.12 1.06-1.06c.2-.2.51-.2.71 0l1.41 1.41c.2.2.2.51 0 .71z", "compost": "M12.87 11.81A2.5 2.5 0 0 1 15 8h1c1.51 0 2-1 2-1s.55 6-3 6c-.49 0-.94-.14-1.32-.38-.24.64-.59 1.76-.76 2.96 1.26.22 2.28.89 2.77 1.77A6.505 6.505 0 0 0 18.5 12h3c0 5.24-4.26 9.5-9.5 9.5S2.5 17.24 2.5 12 6.76 2.5 12 2.5V0l4 4-4 4V5.5c-3.58 0-6.5 2.92-6.5 6.5 0 2.21 1.11 4.17 2.81 5.35.51-.92 1.63-1.62 2.98-1.8-.09-.69-.26-1.42-.49-2.03-.35.3-.8.48-1.3.48-1.1 0-2-.9-2-2v-.99c0-.56-.19-1.09-.5-1.51 0 0 4.45-.23 4.5 2.5 0 .29-.06.56-.17.8-.42-.32-.86-.6-1.33-.8.58.43 1.37 1.37 2 2.6.67-1.62 1.68-3.27 3-4.6-.76.52-1.47 1.12-2.13 1.81z", "healing": "m17.73 12.02 3.98-3.98a.996.996 0 0 0 0-1.41l-4.34-4.34a.996.996 0 0 0-1.41 0l-3.98 3.98L8 2.29a1.001 1.001 0 0 0-1.41 0L2.25 6.63a.996.996 0 0 0 0 1.41l3.98 3.98L2.25 16a.996.996 0 0 0 0 1.41l4.34 4.34c.39.39 1.02.39 1.41 0l3.98-3.98 3.98 3.98c.2.2.45.29.71.29.26 0 .51-.1.71-.29l4.34-4.34a.996.996 0 0 0 0-1.41l-3.99-3.98zM12 9c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-4.71 1.96L3.66 7.34l3.63-3.63 3.62 3.62-3.62 3.63zM10 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2-4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2.66 9.34-3.63-3.62 3.63-3.63 3.62 3.62-3.62 3.63z", "heart_broken": "M16.5 3c-.96 0-1.9.25-2.73.69L12 9h3l-3 10 1-9h-3l1.54-5.39C10.47 3.61 9.01 3 7.5 3 4.42 3 2 5.42 2 8.5c0 4.13 4.16 7.18 10 12.5 5.47-4.94 10-8.26 10-12.5C22 5.42 19.58 3 16.5 3z", "pest_control": "M21 15v-2h-3.07c-.05-.39-.12-.77-.22-1.14l2.58-1.49-1-1.73L16.92 10c-.28-.48-.62-.91-.99-1.29.04-.23.07-.46.07-.71 0-.8-.24-1.55-.65-2.18L17 4.17l-1.41-1.41-1.72 1.72c-1.68-.89-3.1-.33-3.73 0L8.41 2.76 7 4.17l1.65 1.65A3.99 3.99 0 0 0 8 8c0 .25.03.48.07.72-.37.38-.71.81-.99 1.28L4.71 8.63l-1 1.73 2.58 1.49c-.1.37-.17.75-.22 1.14H3v2h3.07c.05.39.12.77.22 1.14l-2.58 1.49 1 1.73L7.08 18c1.08 1.81 2.88 3 4.92 3s3.84-1.19 4.92-3l2.37 1.37 1-1.73-2.58-1.49c.1-.37.17-.75.22-1.14H21zm-8 2h-2v-6h2v6z", "hourglass_empty": "M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5-4-4V4h8v3.5l-4 4z", "check": "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z", "edit": "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z", "pool": "M22 21c-1.11 0-1.73-.37-2.18-.64-.37-.22-.6-.36-1.15-.36-.56 0-.78.13-1.15.36-.46.27-1.07.64-2.18.64s-1.73-.37-2.18-.64c-.37-.22-.6-.36-1.15-.36-.56 0-.78.13-1.15.36-.46.27-1.08.64-2.19.64-1.11 0-1.73-.37-2.18-.64-.37-.23-.6-.36-1.15-.36s-.78.13-1.15.36c-.46.27-1.08.64-2.19.64v-2c.56 0 .78-.13 1.15-.36.46-.27 1.08-.64 2.19-.64s1.73.37 2.18.64c.37.23.59.36 1.15.36.56 0 .78-.13 1.15-.36.46-.27 1.08-.64 2.19-.64 1.11 0 1.73.37 2.18.64.37.22.6.36 1.15.36s.78-.13 1.15-.36c.45-.27 1.07-.64 2.18-.64s1.73.37 2.18.64c.37.23.59.36 1.15.36v2zm0-4.5c-1.11 0-1.73-.37-2.18-.64-.37-.22-.6-.36-1.15-.36-.56 0-.78.13-1.15.36-.45.27-1.07.64-2.18.64s-1.73-.37-2.18-.64c-.37-.22-.6-.36-1.15-.36-.56 0-.78.13-1.15.36-.45.27-1.07.64-2.18.64s-1.73-.37-2.18-.64c-.37-.22-.6-.36-1.15-.36s-.78.13-1.15.36c-.47.27-1.09.64-2.2.64v-2c.56 0 .78-.13 1.15-.36.45-.27 1.07-.64 2.18-.64s1.73.37 2.18.64c.37.22.6.36 1.15.36.56 0 .78-.13 1.15-.36.45-.27 1.07-.64 2.18-.64s1.73.37 2.18.64c.37.22.6.36 1.15.36s.78-.13 1.15-.36c.45-.27 1.07-.64 2.18-.64s1.73.37 2.18.64c.37.22.6.36 1.15.36v2zM8.67 12c.56 0 .78-.13 1.15-.36.46-.27 1.08-.64 2.19-.64 1.11 0 1.73.37 2.18.64.37.22.6.36 1.15.36s.78-.13 1.15-.36c.12-.07.26-.15.41-.23L10.48 5C8.93 3.45 7.5 2.99 5 3v2.5c1.82-.01 2.89.39 4 1.5l1 1-3.25 3.25c.31.12.56.27.77.39.37.23.59.36 1.15.36z", "nightlight": "M14 2c1.82 0 3.53.5 5 1.35-2.99 1.73-5 4.95-5 8.65s2.01 6.92 5 8.65A9.973 9.973 0 0 1 14 22C8.48 22 4 17.52 4 12S8.48 2 14 2z", "shower": "M13 5.08V3h-2v2.08C7.61 5.57 5 8.47 5 12v2h14v-2c0-3.53-2.61-6.43-6-6.92z", "waves": "M17 16.99c-1.35 0-2.2.42-2.95.8-.65.33-1.18.6-2.05.6-.9 0-1.4-.25-2.05-.6-.75-.38-1.57-.8-2.95-.8s-2.2.42-2.95.8c-.65.33-1.17.6-2.05.6v1.95c1.35 0 2.2-.42 2.95-.8.65-.33 1.17-.6 2.05-.6s1.4.25 2.05.6c.75.38 1.57.8 2.95.8s2.2-.42 2.95-.8c.65-.33 1.18-.6 2.05-.6.9 0 1.4.25 2.05.6.75.38 1.58.8 2.95.8v-1.95c-.9 0-1.4-.25-2.05-.6-.75-.38-1.6-.8-2.95-.8zm0-4.45c-1.35 0-2.2.43-2.95.8-.65.32-1.18.6-2.05.6-.9 0-1.4-.25-2.05-.6-.75-.38-1.57-.8-2.95-.8s-2.2.43-2.95.8c-.65.32-1.17.6-2.05.6v1.95c1.35 0 2.2-.43 2.95-.8.65-.35 1.15-.6 2.05-.6s1.4.25 2.05.6c.75.38 1.57.8 2.95.8s2.2-.43 2.95-.8c.65-.35 1.15-.6 2.05-.6s1.4.25 2.05.6c.75.38 1.58.8 2.95.8v-1.95c-.9 0-1.4-.25-2.05-.6-.75-.38-1.6-.8-2.95-.8zm2.95-8.08c-.75-.38-1.58-.8-2.95-.8s-2.2.42-2.95.8c-.65.32-1.18.6-2.05.6-.9 0-1.4-.25-2.05-.6-.75-.37-1.57-.8-2.95-.8s-2.2.42-2.95.8c-.65.33-1.17.6-2.05.6v1.93c1.35 0 2.2-.43 2.95-.8.65-.33 1.17-.6 2.05-.6s1.4.25 2.05.6c.75.38 1.57.8 2.95.8s2.2-.43 2.95-.8c.65-.32 1.18-.6 2.05-.6.9 0 1.4.25 2.05.6.75.38 1.58.8 2.95.8V5.04c-.9 0-1.4-.25-2.05-.58zM17 8.09c-1.35 0-2.2.43-2.95.8-.65.35-1.15.6-2.05.6s-1.4-.25-2.05-.6c-.75-.38-1.57-.8-2.95-.8s-2.2.43-2.95.8c-.65.35-1.15.6-2.05.6v1.95c1.35 0 2.2-.43 2.95-.8.65-.32 1.18-.6 2.05-.6s1.4.25 2.05.6c.75.38 1.57.8 2.95.8s2.2-.43 2.95-.8c.65-.32 1.18-.6 2.05-.6.9 0 1.4.25 2.05.6.75.38 1.58.8 2.95.8V9.49c-.9 0-1.4-.25-2.05-.6-.75-.38-1.6-.8-2.95-.8z", "workspace_premium": "M9.68 13.69 12 11.93l2.31 1.76-.88-2.85L15.75 9h-2.84L12 6.19 11.09 9H8.25l2.31 1.84-.88 2.85zM20 10c0-4.42-3.58-8-8-8s-8 3.58-8 8c0 2.03.76 3.87 2 5.28V23l6-2 6 2v-7.72A7.96 7.96 0 0 0 20 10zm-8-6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6z", "forest": "M16 12 9 2 2 12h1.86L0 18h7v4h4v-4h7l-3.86-6zM20.14 12H22L15 2l-2.39 3.41L17.92 13h-1.95l3.22 5H24zM13 19h4v3h-4z", "agriculture": "M19.5 12c.93 0 1.78.28 2.5.76V8c0-1.1-.9-2-2-2h-6.29l-1.06-1.06 1.41-1.41-.71-.71-3.53 3.53.71.71 1.41-1.41L13 6.71V9c0 1.1-.9 2-2 2h-.54A5.98 5.98 0 0 1 12 15c0 .34-.04.67-.09 1h3.14c.25-2.25 2.14-4 4.45-4zM19.5 13c-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5 3.5-1.57 3.5-3.5-1.57-3.5-3.5-3.5zm0 5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM4 9h5c0-1.1-.9-2-2-2H4c-.55 0-1 .45-1 1s.45 1 1 1zm5.83 4.82-.18-.47.93-.35a4.92 4.92 0 0 0-2.31-2.43l-.4.89-.46-.21.4-.9C7.26 10.13 6.64 10 6 10c-.53 0-1.04.11-1.52.26l.34.91-.47.18-.35-.93a4.92 4.92 0 0 0-2.43 2.31l.89.4-.21.46-.9-.4C1.13 13.74 1 14.36 1 15c0 .53.11 1.04.26 1.52l.91-.34.18.47-.93.35a4.92 4.92 0 0 0 2.31 2.43l.4-.89.46.21-.4.9c.55.22 1.17.35 1.81.35.53 0 1.04-.11 1.52-.26l-.34-.91.47-.18.35.93a4.92 4.92 0 0 0 2.43-2.31l-.89-.4.21-.46.9.4c.22-.55.35-1.17.35-1.81 0-.53-.11-1.04-.26-1.52l-.91.34zm-2.68 3.95c-1.53.63-3.29-.09-3.92-1.62-.63-1.53.09-3.29 1.62-3.92 1.53-.63 3.29.09 3.92 1.62.64 1.53-.09 3.29-1.62 3.92z", "spa": "M8.55 12zm10.43-1.61zm-3.49-.76c-.18-2.79-1.31-5.51-3.43-7.63a12.188 12.188 0 0 0-3.55 7.63c1.28.68 2.46 1.56 3.49 2.63 1.03-1.06 2.21-1.94 3.49-2.63zm-6.5 2.65c-.14-.1-.3-.19-.45-.29.15.11.31.19.45.29zm6.42-.25c-.13.09-.27.16-.4.26.13-.1.27-.17.4-.26zM12 15.45C9.85 12.17 6.18 10 2 10c0 5.32 3.36 9.82 8.03 11.49.63.23 1.29.4 1.97.51.68-.12 1.33-.29 1.97-.51C18.64 19.82 22 15.32 22 10c-4.18 0-7.85 2.17-10 5.45z", "emoji_events": "M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"};
MATERIAL_ICONS.potted_plant = "M8.55 22q-.7 0-1.225-.425t-.7-1.1L5.5 16h13l-1.125 4.475q-.175.675-.7 1.1T15.45 22zM12 8q0-2.5 1.75-4.25T18 2q0 2.25-1.425 3.9T13 7.9V10h8v3q0 .825-.587 1.413T19 15H5q-.825 0-1.412-.587T3 13v-3h8V7.9q-2.15-.35-3.575-2T6 2q2.5 0 4.25 1.75T12 8";
MATERIAL_ICONS.calendar_month = "M12 14q-.425 0-.712-.288Q11 13.425 11 13t.288-.713Q11.575 12 12 12t.713.287Q13 12.575 13 13t-.287.712Q12.425 14 12 14Zm-4 0q-.425 0-.713-.288Q7 13.425 7 13t.287-.713Q7.575 12 8 12t.713.287Q9 12.575 9 13t-.287.712Q8.425 14 8 14Zm8 0q-.425 0-.712-.288Q15 13.425 15 13t.288-.713Q15.575 12 16 12t.712.287Q17 12.575 17 13t-.288.712Q16.425 14 16 14Zm-4 4q-.425 0-.712-.288Q11 17.425 11 17t.288-.712Q11.575 16 12 16t.713.288Q13 16.575 13 17t-.287.712Q12.425 18 12 18Zm-4 0q-.425 0-.713-.288Q7 17.425 7 17t.287-.712Q7.575 16 8 16t.713.288Q9 16.575 9 17t-.287.712Q8.425 18 8 18Zm8 0q-.425 0-.712-.288Q15 17.425 15 17t.288-.712Q15.575 16 16 16t.712.288Q17 16.575 17 17t-.288.712Q16.425 18 16 18ZM5 22q-.825 0-1.413-.587Q3 20.825 3 20V6q0-.825.587-1.412Q4.175 4 5 4h1V2h2v2h8V2h2v2h1q.825 0 1.413.588Q21 5.175 21 6v14q0 .825-.587 1.413Q19.825 22 19 22Zm0-2h14V10H5v10Z";
MATERIAL_ICONS.visibility = "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z";
MATERIAL_ICONS.visibility_off = "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z";
MATERIAL_ICONS.filter_list = "M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z";
MATERIAL_ICONS.expand_more = "M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z";
MATERIAL_ICONS.grid_view = "M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z";
MATERIAL_ICONS.play_arrow = "M8 5v14l11-7z";
function icon(name, cls) {
  const d = MATERIAL_ICONS[name] || MATERIAL_ICONS.grass;
  return '<svg class="micon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>';
}
const phaseLabel = (p, ph) => L.phaseLabel(p, ph); /* artificial: dos estados solo, Limpia / Con polvo */
const artificialBadge = p => L.isArtificial(p) ? '<span class="pill artificial">' + icon('cleaning_services') + ' ARTIFICIAL</span>' : '';
const LIGHT_LABEL = { 1: 'poca luz', 2: 'luz media', 3: 'mucha luz indirecta' };
const STORE_KEY = 'plantapp-v1';
const PLANTNET_KEY_STORE = 'plantapp-plantnet-key'; /* clave aparte: el estado grande con fotos puede fallar al guardar y la clave se perdía */

/* ---------- Datos y migración (nunca se borra nada de David) ---------- */
function defaultTasks(since) {
  const t = {};
  Object.keys(L.TASK_TYPES).forEach(k => {
    t[k] = { enabled: k === 'abono' || k === 'girar' || k === 'plagas', freq: L.TASK_TYPES[k].defaultFreq, lastDone: null, since: since || todayISO() };
  });
  return t;
}
function migratePlant(p) {
  const t = todayISO();
  p.tasks = p.tasks || defaultTasks(p.lastWatered || t);
  Object.keys(L.TASK_TYPES).forEach(k => {
    if (!p.tasks[k]) p.tasks[k] = { enabled: false, freq: L.TASK_TYPES[k].defaultFreq, lastDone: null, since: t };
  });
  p.events = p.events || [];
  p.photos = p.photos || [];
  p.history = p.history || [];
  if (p.arrivedAt === undefined) p.arrivedAt = (p.history[0] && p.history[0].date) || p.lastWatered || t;
  if (p.seasonal === undefined) p.seasonal = true;
  if (!p.potSize) p.potSize = 'mediana';
  if (!L.POT_COLORS.some(c => c.id === p.potColor)) p.potColor = L.DEFAULT_POT_COLOR;
  if (p.outdoor === undefined) p.outdoor = /terraza|exterior|balc/i.test(p.location || '');
  L.migrateArtificialFields(p, t); /* existentes sin campo = reales */
  return p;
}
function seedState() {
  const t = todayISO();
  const mk = (id, name, species, location, freq, daysAgo, water) => migratePlant({
    id, name, species, location, freq, water: water || '',
    lastWatered: L.addDays(t, -daysAgo), simDays: 0, example: true,
    history: [{ date: L.addDays(t, -daysAgo) }]
  });
  return { seeded: true, plants: [
    mk('ej-monstera', 'Monstera', 'monstera', 'Salón', 7, 1, '500 ml'),
    mk('ej-poto', 'Poto', 'poto', 'Cocina', 5, 5, ''),
    mk('ej-sansevieria', 'Sansevieria', 'sansevieria', 'Dormitorio', 14, 2, ''),
    mk('alocasia-terraza', 'Alocasia', 'alocasia', 'Terraza', 7, 0, '')
  ], settings: defaultSettings() };
}
function defaultSettings() {
  return { city: 'Salamanca', lat: 40.9701, lon: -5.6635, kiraMode: true, aquariumLastChange: null, aquariumFreq: 7, plantnetKey: '' };
}
let currentPlantnetKey = null; /* la última guardada en esta sesión manda siempre */
function getPlantnetKey() {
  if (currentPlantnetKey !== null) return currentPlantnetKey;
  try {
    const k = L.cleanPlantnetKey(localStorage.getItem(PLANTNET_KEY_STORE) || '');
    if (k) return k;
  } catch (e) { /* sin almacenamiento */ }
  return L.cleanPlantnetKey((state && state.settings && state.settings.plantnetKey) || '');
}
function setPlantnetKey(v) {
  const key = L.cleanPlantnetKey(v);
  currentPlantnetKey = key;
  state.settings.plantnetKey = key;
  try {
    if (key) localStorage.setItem(PLANTNET_KEY_STORE, key);
    else localStorage.removeItem(PLANTNET_KEY_STORE);
  } catch (e) { /* queda en el estado */ }
  saveState();
  return key;
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.plants)) {
        s.plants = s.plants.map(migratePlant); s.plants.forEach((p,i)=>{ if(p.sortOrder==null) p.sortOrder=i; });
        s.settings = Object.assign(defaultSettings(), s.settings || {});
        try {
          const own = L.cleanPlantnetKey(localStorage.getItem(PLANTNET_KEY_STORE) || '');
          if (own) s.settings.plantnetKey = own;
          else if (L.cleanPlantnetKey(s.settings.plantnetKey || '')) localStorage.setItem(PLANTNET_KEY_STORE, L.cleanPlantnetKey(s.settings.plantnetKey));
        } catch (e) { /* sin almacenamiento */ }
        return s;
      }
    }
  } catch (e) { /* almacenamiento no disponible */ }
  const s = seedState(); saveState(s); return s;
}
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s || state)); } catch (e) { toast('Sin espacio para guardar: revisa las fotos'); }
  updateWidget();
}
let state = loadState();
let view = 'hoy';
let detailId = null;
let plantasMode = 'rejilla'; /* rejilla | plano */
let filterText = '', filterPhase = 'todas', filterLoc = 'todas', filterKind = 'todas';
let filtersOpen = false;
const TABS = ['hoy', 'plantas', 'semana', 'jardin'];
let navHistory = [{ view: 'hoy', detailId: null }];
function navigate(nextView, nextDetail) {
  view = nextView; detailId = nextDetail || null;
  const last = navHistory[navHistory.length - 1];
  if (!last || last.view !== view || last.detailId !== detailId) navHistory.push({ view, detailId });
  render();
}
function goBack() {
  const modal = $('#modalRoot');
  if (modal && modal.innerHTML) { closeModal(); return true; }
  if (navHistory.length > 1) {
    navHistory.pop();
    const prev = navHistory[navHistory.length - 1];
    view = prev.view; detailId = prev.detailId;
    render();
    return true;
  }
  return false;
}
const alive = () => state.plants.filter(p => !p.archived).slice().sort((a,b)=>(a.sortOrder??1e9)-(b.sortOrder??1e9));
const byId = id => state.plants.find(p => p.id === id);
function addEvent(p, type, text) {
  p.events = p.events || [];
  p.events.push({ date: todayISO(), type, text: text || '' });
}

/* ---------- Imágenes de especie (WebP; en el repo viajan como .txt base64) ---------- */
const imgCache = {};
function fetchAsset(key) {
  if (imgCache[key]) return Promise.resolve(imgCache[key]);
  const direct = 'img/' + key + '.webp';
  return fetch(direct).then(r => { if (!r.ok) throw new Error('no webp'); return direct; })
    .catch(() => fetch('img/' + key + '.txt').then(r => {
        if (!r.ok) throw new Error('no txt'); return r.text();
      }).then(b64 => 'data:image/webp;base64,' + b64.trim()))
    .then(src => { imgCache[key] = src; return src; });
}
function imgSrc(species, phase) {
  const key = L.imageKey(species, phase); /* artificial propia: limpia/polvo */
  return fetchAsset(key).catch(() => 'img/' + key + '.webp');
}
/* Recoloreado del tiesto con máscara img/<especie>-<fase>-mask.webp (o .txt).
   Color original: imagen directa. Si la máscara falla: imagen original. */
const recolorCache = {};
function loadImageEl(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}
function recoloredSrc(species, phase, potColorId) {
  const color = L.potColorById(potColorId);
  if (!potColorId || color.id === L.DEFAULT_POT_COLOR) return imgSrc(species, phase);
  const key = species + '|' + phase + '|' + color.id;
  if (recolorCache[key]) return recolorCache[key];
  const job = Promise.all([imgSrc(species, phase), fetchAsset(L.imageKey(species, phase) + '-mask')])
    .then(([src, maskSrc]) => Promise.all([loadImageEl(src), loadImageEl(maskSrc)]).then(([im, mask]) => {
      const scale = Math.min(1, 640 / Math.max(im.naturalWidth || 640, im.naturalHeight || 640));
      const w = Math.max(1, Math.round((im.naturalWidth || 640) * scale));
      const h = Math.max(1, Math.round((im.naturalHeight || 640) * scale));
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(im, 0, 0, w, h);
      const maskCanvas = document.createElement('canvas'); maskCanvas.width = w; maskCanvas.height = h;
      const mctx = maskCanvas.getContext('2d', { willReadFrequently: true });
      mctx.drawImage(mask, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const mdata = mctx.getImageData(0, 0, w, h).data;
      /* Máscara por alpha; si viene opaca blanco-sobre-negro, por luminancia */
      let opaque = 0, dark = 0, bright = 0, total = 0;
      for (let i = 0; i < mdata.length; i += 16) {
        total++;
        if (mdata[i + 3] > 250) opaque++;
        const lum = (mdata[i] + mdata[i + 1] + mdata[i + 2]) / 3;
        if (lum < 40) dark++; else if (lum > 200) bright++;
      }
      const byLuminance = total > 0 && opaque / total > 0.95 && dark > 0 && bright > 0;
      const px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] === 0) continue;
        const weight = byLuminance
          ? ((mdata[i] + mdata[i + 1] + mdata[i + 2]) / 765) * (mdata[i + 3] / 255)
          : mdata[i + 3] / 255;
        if (weight <= 0) continue;
        const rc = L.recolorRgb(px[i], px[i + 1], px[i + 2], color.rgb);
        px[i] = Math.round(px[i] + (rc[0] - px[i]) * weight);
        px[i + 1] = Math.round(px[i + 1] + (rc[1] - px[i + 1]) * weight);
        px[i + 2] = Math.round(px[i + 2] + (rc[2] - px[i + 2]) * weight);
      }
      ctx.putImageData(data, 0, 0);
      return canvas.toDataURL('image/webp', 0.92);
    }))
    .catch(() => { delete recolorCache[key]; return imgSrc(species, phase); });
  recolorCache[key] = job;
  return job;
}
function hydrateOne(img) {
  const species = img.dataset.species, phase = img.dataset.phase, pot = img.dataset.potColor || '';
  const key = species + '|' + phase + '|' + pot;
  const prevKey = img.dataset.hydratedKey;
  img.dataset.hydratedKey = key;
  recoloredSrc(species, phase, pot).then(src => {
    if (img.dataset.hydratedKey !== key) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!img.src || !prevKey || prevKey === key || reduced) { img.src = src; return; }
    /* Fundido cruzado al cambiar de estado: precargar destino y
       superponerlo desvaneciéndose sobre la foto anterior (~700 ms) */
    loadImageEl(src).then(() => {
      if (img.dataset.hydratedKey !== key || !img.parentNode) { img.src = src; return; }
      const parent = img.parentNode;
      const prevPos = getComputedStyle(parent).position;
      if (prevPos === 'static') parent.style.position = 'relative';
      const over = document.createElement('img');
      over.src = src; over.alt = ''; over.className = 'img-crossfade';
      const r = img.getBoundingClientRect(), pr = parent.getBoundingClientRect();
      over.style.left = (r.left - pr.left) + 'px'; over.style.top = (r.top - pr.top) + 'px';
      over.style.width = r.width + 'px'; over.style.height = r.height + 'px';
      parent.appendChild(over);
      requestAnimationFrame(() => { over.style.opacity = '1'; });
      setTimeout(() => { img.src = src; over.remove(); }, 720);
    }).catch(() => { img.src = src; });
  });
}
let imgObserver = null;
function hydrateImages(root) {
  $$('img[data-species]', root).forEach(img => {
    if (img.getAttribute('loading') === 'lazy' && 'IntersectionObserver' in window) {
      if (!imgObserver) {
        imgObserver = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (e.isIntersecting) { imgObserver.unobserve(e.target); hydrateOne(e.target); }
          });
        }, { rootMargin: '240px' });
      }
      imgObserver.observe(img);
    } else hydrateOne(img);
  });
}
function plantImg(plant, phase, cls, eager) {
  return '<img class="' + (cls || '') + '" data-species="' + plant.species + '" data-phase="' + phase +
    '" data-pot-color="' + (plant.potColor || L.DEFAULT_POT_COLOR) + '" data-plant-id="' + plant.id + '"' +
    (eager ? '' : ' loading="lazy"') + ' decoding="async"' +
    ' alt="' + esc(plant.name) + ' ' + phaseLabel(plant, phase).toLowerCase() + '">';
}
function speciesImg(slug) {
  return '<img data-species="' + slug + '" data-phase="sana" loading="lazy" decoding="async" alt="">';
}
/* Selector de especies con buscador (formulario e identificar) */
/* Filtro estricto: Real = solo las 50 reales en orden alfabético;
   Artificial = solo las artificiales en su orden. El buscador filtra
   dentro de la lista ya filtrada por tipo. */
function speciesKeysSorted(artificial) {
  const all = L.speciesSlugsForKind(artificial);
  const own = all.filter(k => L.isArtificialSpecies(k));
  const rest = all.filter(k => !L.isArtificialSpecies(k)).sort((a, b) =>
    L.normalizeSearch(L.speciesInfo(a).name).localeCompare(L.normalizeSearch(L.speciesInfo(b).name)));
  return own.concat(rest);
}
function speciesPickerHTML(selected, attr, searchId, artificial) {
  return '<input type="search" class="species-search" id="' + searchId + '" placeholder="Buscar especie…" autocomplete="off">' +
    '<div class="species-grid">' + speciesKeysSorted(artificial).map(k =>
      '<button type="button" class="species-opt' + (selected === k ? ' selected' : '') + '" ' + attr + '="' + k +
      '" data-search-name="' + esc(L.normalizeSearch(L.speciesInfo(k).name + ' ' + (L.speciesInfo(k).sci || ''))) + '">' +
      speciesImg(k) + '<span>' + L.speciesInfo(k).name + '</span></button>').join('') +
    '</div><p class="muted small species-empty" hidden>Ninguna especie encaja con esa búsqueda.</p>';
}
function bindSpeciesSearch(root, searchId, attr) {
  const input = $('#' + searchId, root);
  if (!input) return;
  const opts = $$('[' + attr + ']', root);
  const empty = $('.species-empty', root);
  input.oninput = () => {
    const q = L.normalizeSearch(input.value.trim());
    let visible = 0;
    opts.forEach(b => {
      const show = !q || b.dataset.searchName.indexOf(q) >= 0;
      b.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible > 0;
  };
  const sel = opts.find(b => b.classList.contains('selected'));
  if (sel && sel.scrollIntoView) setTimeout(() => sel.scrollIntoView({ block: 'nearest' }), 30);
}
/* Selector de color de tiesto: circulitos con degradado, sin texto, 2 filas de 10 */
function shade(rgb, f) {
  return 'rgb(' + rgb.map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))).join(',') + ')';
}
function potColorPickerHTML(selected, attr) {
  return '<div class="pot-colors" role="radiogroup" aria-label="Color del tiesto">' +
    L.POT_COLORS.map(c =>
      '<button type="button" class="pot-color' + (selected === c.id ? ' selected' : '') + '" ' + attr + '="' + c.id +
      '" role="radio" aria-checked="' + (selected === c.id) + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) +
      '" style="background:radial-gradient(circle at 32% 28%,' + shade(c.rgb, 0.45) + ',' +
      shade(c.rgb, 0) + ' 55%,' + shade(c.rgb, -0.28) + ')"></button>').join('') + '</div>';
}

/* ---------- Notificaciones locales (solo en la APK) ---------- */
function capPlugin(name) {
  try {
    const cap = window.Capacitor;
    if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins[name]) return cap.Plugins[name];
  } catch (e) { /* web */ }
  return null;
}
function notifId(id) {
  let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000;
  return h + 1;
}
async function rescheduleNotifications(requestPermission) {
  const ln = capPlugin('LocalNotifications'); if (!ln) return;
  try {
    if (requestPermission) {
      const perm = await ln.requestPermissions();
      if (perm && perm.display !== 'granted') return;
    }
    const pending = await ln.getPending();
    if (pending && pending.notifications && pending.notifications.length) {
      await ln.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }
    const now = new Date();
    const notes = [];
    alive().forEach(p => {
      const due = L.parseISO(L.dueDate(p, todayISO()));
      due.setHours(9, 0, 0, 0);
      if (due <= now) { due.setDate(now.getDate()); due.setHours(9, 0, 0, 0); if (due <= now) due.setDate(due.getDate() + 1); }
      notes.push(L.isArtificial(p)
        ? { id: notifId(p.id), title: 'Toca quitar el polvo: ' + p.name,
            body: p.name + ' (' + (p.location || 'sin ubicación') + ') tiene polvo en las hojas de plástico. Un paño suave y listo.',
            schedule: { at: due }, iconColor: '#57a773' }
        : { id: notifId(p.id), title: 'Toca regar: ' + p.name,
            body: p.name + ' (' + (p.location || 'sin ubicación') + ') te espera con sed.',
            schedule: { at: due }, iconColor: '#2f80ed' });
      L.applicableTaskTypes(p).forEach(k => {
        const d = L.taskDueIn(p.tasks[k], todayISO());
        if (d === null) return;
        const when = L.parseISO(L.addDays(todayISO(), Math.max(0, d)));
        when.setHours(9, 30, 0, 0);
        if (when <= now) when.setDate(when.getDate() + 1);
        notes.push({ id: notifId(p.id + '-' + k), title: L.TASK_TYPES[k].name + ': ' + p.name,
          body: 'Hoy toca ' + L.TASK_TYPES[k].name.toLowerCase() + ' a ' + p.name + '.',
          schedule: { at: when }, iconColor: '#57a773' });
      });
    });
    if (notes.length) await ln.schedule({ notifications: notes });
  } catch (e) { /* las notificaciones nunca deben romper la app */ }
}
/* ---------- Widget de pantalla de inicio (puente nativo) ---------- */
function updateWidget() {
  try {
    const t = todayISO();
    const due = alive().filter(p => L.isDue(p, t));
    const data = { dueCount: due.length, dueNames: due.map(p => p.name), total: alive().length, updatedAt: new Date().toISOString() };
    ['PlantWidget', 'PlantappWidget', 'WidgetBridge'].forEach(name => {
      const pl = capPlugin(name);
      if (pl && pl.saveWidgetData) pl.saveWidgetData({ json: JSON.stringify(data) });
    });
  } catch (e) { /* sin widget en web */ }
}

/* ---------- Utilidades ---------- */
function fmtDate(iso) {
  return L.parseISO(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}
function fmtShort(iso) {
  return L.parseISO(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}
function dueText(p) { return L.careDueText(p, todayISO()); }
const caredToday = p => (L.isArtificial(p) ? p.lastDusted : p.lastWatered) === todayISO();
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
function header() {
  const heroImg = $('[data-hero-leaves]');
  if (heroImg && !heroImg.dataset.loaded) {
    heroImg.dataset.loaded = '1';
    fetchAsset('header-leaves').then(src => { heroImg.src = src; })
      .catch(() => { heroImg.src = 'img/header-leaves.webp'; });
  }
  const t = new Date();
  $('#todayLabel').textContent = t.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = alive().length;
  const due = alive().filter(p => L.isDue(p, todayISO())).length;
  $('#heroSub').textContent = n === 0 ? 'Añade tu primera planta' :
    n + (n === 1 ? ' planta' : ' plantas') + ' en casa' + (due ? ' · ' + due + ' por cuidar' : ' · todo bajo control');
}
function thirstBar(p) {
  const th = L.thirst(p, todayISO());
  const label = L.isArtificial(p) ? 'Polvo' : 'Sed';
  const color = L.isArtificial(p) ? (th >= 70 ? 'var(--amber)' : 'var(--blue)')
    : th >= 100 ? 'var(--red)' : th >= 70 ? 'var(--amber)' : 'var(--blue)';
  return '<div class="thirst" title="' + label + ' ' + th + '%"><i style="width:' + th + '%;background:' + color + '"></i></div>' +
    '<span class="thirst-label">' + label + ' ' + th + '%</span>';
}
function kiraBadge(p) {
  if (!state.settings.kiraMode) return '';
  const sp = L.speciesInfo(p.species);
  if (!sp || !sp.toxicKira) return '';
  const title = L.isArtificial(p) ? 'Que Kira no mordisque el plástico' : 'Peligrosa si Kira la mordisquea';
  return '<span class="pill kira" title="' + title + '">' + icon('pets') + ' Ojo Kira</span>';
}
function plantSpeech(p) { return L.speech(p, todayISO()); }

/* ---------- Vistas ---------- */
function render(preserveScroll) {
  const y = preserveScroll ? window.scrollY : 0;
  header();
  $$('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.nav === view));
  const app = $('#app');
  if (detailId) app.innerHTML = detailHTML();
  else if (view === 'hoy') app.innerHTML = hoyHTML();
  else if (view === 'plantas') app.innerHTML = plantasHTML();
  else if (view === 'semana') app.innerHTML = semanaHTML();
  else app.innerHTML = jardinHTML();
  hydrateImages(app);
  bind(app);
  window.scrollTo(0, y);
}
function weatherAlertsHTML() {
  const outdoor = alive().filter(p => p.outdoor && !L.isArtificial(p)); /* el clima no afecta al plástico */
  if (!outdoor.length) return '';
  const w = weatherCache;
  let body;
  if (!w) body = '<p class="muted small">Consultando el cielo de ' + esc(state.settings.city) + '…</p>';
  else if (w.error) body = '<p class="muted small">No pude consultar el clima ahora. <button class="link-btn" data-weather>Reintentar</button></p>';
  else {
    const alerts = [];
    w.days.forEach(d => {
      if (d.tmin <= 2) alerts.push('' + icon('ac_unit') + ' Helada (' + Math.round(d.tmin) + '°) el ' + fmtShort(d.date) + ': mete dentro a ' + outdoor.map(p => esc(p.name)).join(', ') + '.');
      if (d.tmax >= 35) alerts.push('' + icon('thermostat') + ' Ola de calor (' + Math.round(d.tmax) + '°) el ' + fmtShort(d.date) + ': sombra y riego extra para la terraza.');
      if (d.rain >= 15) alerts.push('' + icon('thunderstorm') + ' Lluvia fuerte (' + Math.round(d.rain) + ' mm) el ' + fmtShort(d.date) + ': revisa que no se encharquen.');
    });
    body = alerts.length ? alerts.map(a => '<p class="alert-line">' + a + '</p>').join('')
      : '<p class="muted small">Sin alertas para la terraza en ' + esc(state.settings.city) + ' estos días. ' + icon('wb_cloudy') + '</p>';
  }
  return '<section class="card"><div class="spread"><h2>' + icon('wb_cloudy') + ' Clima y terraza</h2>' +
    '<button class="link-btn" data-weather-city>' + esc(state.settings.city) + ' ' + icon('edit') + '</button></div>' + body + '</section>';
}
let weatherCache = null;
async function loadWeather(force) {
  const key = 'plantapp-weather';
  try {
    const cached = JSON.parse(localStorage.getItem(key) || 'null');
    if (!force && cached && Date.now() - cached.at < 3 * 3600 * 1000 && cached.city === state.settings.city) {
      weatherCache = cached; return;
    }
  } catch (e) { /* sin caché */ }
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + state.settings.lat +
      '&longitude=' + state.settings.lon + '&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&forecast_days=4&timezone=auto';
    const r = await fetch(url);
    const j = await r.json();
    const days = j.daily.time.map((date, i) => ({
      date, tmin: j.daily.temperature_2m_min[i], tmax: j.daily.temperature_2m_max[i], rain: j.daily.precipitation_sum[i]
    }));
    weatherCache = { at: Date.now(), city: state.settings.city, days };
    localStorage.setItem(key, JSON.stringify(weatherCache));
  } catch (e) { weatherCache = { error: true }; }
  if (view === 'hoy' && !detailId) render(true);
}
function hoyHTML() {
  const t = todayISO();
  const plants = alive();
  const due = plants.filter(p => L.isDue(p, t));
  const doneToday = plants.filter(p => caredToday(p) && !L.isDue(p, t)).length;
  const taskList = [];
  plants.forEach(p => L.dueTasks(p, t).forEach(dt => taskList.push({ plant: p, type: dt.type })));
  const total = due.length + doneToday;
  const pct = total === 0 ? 100 : Math.round(doneToday / total * 100);
  const season = L.seasonOf(t);
  let h = '<section class="card"><div class="spread"><div><h2>Cuidados de hoy</h2>' +
    '<p class="muted" style="margin:5px 0 0">' +
    (total === 0 ? 'Nada pendiente hoy. Tus plantas, felices.' :
      doneToday + ' de ' + total + (total === 1 ? ' cuidado hecho' : ' cuidados hechos') +
      (due.length ? '. Te queda poquito.' : '. Todo hecho por hoy.')) +
    '</p>' + (plants.some(x => !L.isArtificial(x))
      ? '<p class="muted small" style="margin:4px 0 0">' + season.name + ': ' +
        (season.factor > 1 ? 'riego más espaciado (beben menos).' : season.factor < 1 ? 'riego más frecuente (hace calor).' : 'ritmo normal de riego.') + '</p>'
      : '<p class="muted small" style="margin:4px 0 0">Las artificiales solo piden que les quites el polvo de las hojas.</p>') +
    '</div><span class="badge">' + pct + '%</span></div>' +
    '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
    (due.length ? '<button class="btn block" data-ronda style="margin-top:14px">' + icon('play_arrow') + ' Ronda guiada por estancias (' + due.length + ')</button>' : '') +
    '</section>';
  h += weatherAlertsHTML();
  /* Planta habla + modo Kira */
  const speaker = due[0] || plants.slice().sort((a, b) => L.thirst(b, t) - L.thirst(a, t))[0];
  if (speaker) {
    h += '<section class="card speech"><div class="thumb-sm">' + plantImg(speaker, L.phase(speaker, t)) + '</div>' +
      '<div style="flex:1"><b>' + esc(speaker.name) + ' dice:</b><p class="speech-text">«' + esc(plantSpeech(speaker)) + '»</p>' +
      (state.settings.kiraMode ? '<p class="muted small">' + icon('pets') + ' Kira supervisa la ronda. Ojo con las plantas marcadas «Ojo Kira».</p>' : '') +
      '</div><button class="btn secondary" data-speak="' + speaker.id + '" aria-label="Escuchar">' + icon('volume_up') + '</button></section>';
  }
  h += '<div class="section-head"><h2 class="section-title">Para hoy</h2><span>mantén pulsado para confirmar</span></div>';
  const tasks = plants.filter(p => L.isDue(p, t) || caredToday(p));
  if (!tasks.length) {
    h += '<div class="card empty">Ninguna planta necesita cuidados hoy.</div>';
  } else {
    h += tasks.map(p => {
      const done = !L.isDue(p, t);
      const ph = L.phase(p, t);
      const art = L.isArtificial(p);
      return '<article class="task" data-task="' + p.id + '">' +
        '<div class="thumb">' + plantImg(p, ph) + '</div>' +
        '<div class="task-info"><span class="pill ' + ph + '">' + phaseLabel(p, ph) + '</span> ' + kiraBadge(p) +
        '<h3 style="margin-top:7px">' + esc(p.name) + (art ? '' : ' · ' + L.recommendedWaterMl(p) + ' ml') + '</h3>' +
        '<p>' + esc(p.location || '') + ' · ' + (done ? (art ? 'Polvo quitado hoy' : 'Regada hoy') : dueText(p)) + '</p>' + thirstBar(p) + '</div>' +
        (done ? '<button class="btn" disabled>' + (art ? 'Polvo quitado' : 'Regada') + '</button>'
          : art ? '<button class="btn hold-btn" data-dust="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">' + icon('cleaning_services') + ' Polvo quitado</span></button>'
          : '<button class="btn hold-btn" data-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">Regada</span></button>') +
        '</article>';
    }).join('');
  }
  if (taskList.length) {
    h += '<div class="section-head"><h2 class="section-title">Otros cuidados</h2><span>abono y demás</span></div>';
    h += taskList.map(x => {
      const tt = L.TASK_TYPES[x.type];
      return '<article class="task"><div class="task-icon">' + icon(tt.icon) + '</div>' +
        '<div class="task-info"><h3>' + tt.name + ' · ' + esc(x.plant.name) + '</h3>' +
        '<p>' + esc(x.plant.location || '') + ' · cada ' + x.plant.tasks[x.type].freq + ' días</p></div>' +
        '<button class="btn secondary" data-task-done="' + x.plant.id + ':' + x.type + '">Hecho</button></article>';
    }).join('');
  }
  const aq = aquariumDue();
  if (aq) {
    const anyReal = alive().some(x => !L.isArtificial(x));
    h += '<section class="card"><h2>' + icon('pool') + ' Agua del acuario</h2><p class="muted small">Toca cambiar el agua de Dyralia y Zayd.' +
      (anyReal ? ' Esa agua, sin cloro y con nutrientes, les encanta a monstera, poto y alocasia: úsala para regarlas hoy.' : '') + '</p>' +
      '<button class="btn secondary" data-aquarium>Cambio hecho</button></section>';
  }
  h += '<div class="section-head"><h2 class="section-title">Tus plantas</h2><span>de un vistazo</span></div>' + gridHTML(plants);
  h += '<button class="add-btn" data-add>+ Añadir una planta</button>';
  return h;
}
function aquariumDue() {
  const last = state.settings.aquariumLastChange;
  if (!last) return true;
  return L.diffDays(last, todayISO()) >= (state.settings.aquariumFreq || 7);
}
function gridHTML(plants) {
  const t = todayISO();
  if (!plants.length) return '<div class="card empty">Todavía no hay plantas. Añade la primera.</div>';
  return '<div class="grid">' + plants.map(p => {
    const ph = L.phase(p, t);
    return '<button class="plant-card" data-open="' + p.id + '">' +
      '<span class="plant-img">' + (p.photo ? '<img class="real-photo" src="' + p.photo + '" alt="">' : plantImg(p, ph)) + '</span>' +
      '<span class="plant-body" style="display:block"><span class="pill ' + ph + '">' + phaseLabel(p, ph) + '</span> ' + kiraBadge(p) +
      '<h3>' + esc(p.name) + '</h3><p>' + esc(p.location || 'Sin ubicación') + '<br>' + dueText(p) + '</p>' + thirstBar(p) + '</span></button>';
  }).join('') + '</div>';
}
function filteredPlants() {
  const t = todayISO();
  return alive().filter(p => {
    if (filterPhase !== 'todas' && L.phase(p, t) !== filterPhase) return false;
    if (filterKind === 'artificial' && !L.isArtificial(p)) return false;
    if (filterKind === 'real' && L.isArtificial(p)) return false;
    if (filterLoc !== 'todas' && (p.location || 'Sin ubicación') !== filterLoc) return false;
    if (filterText) {
      const hay = (p.name + ' ' + (L.speciesInfo(p.species) ? L.speciesInfo(p.species).name : '') + ' ' + (p.location || '') +
        (L.isArtificial(p) ? ' artificial falsa plastico polvo' : ' real')).toLowerCase();
      if (hay.indexOf(filterText.toLowerCase()) < 0) return false;
    }
    return true;
  });
}
function plantasHTML() {
  const locs = Array.from(new Set(alive().map(p => p.location || 'Sin ubicación')));
  const hasActive = filterPhase !== 'todas' || filterLoc !== 'todas' || filterKind !== 'todas' || plantasMode !== 'rejilla';
  let h = '<div class="section-head plantas-head" style="margin-top:2px"><h2 class="section-title">Todas tus plantas</h2>' +
    '<button class="filters-toggle' + (hasActive ? ' has-active' : '') + '" data-filters-toggle aria-expanded="' + (filtersOpen ? 'true' : 'false') + '" aria-controls="filtersPanel">' +
    icon('filter_list') + 'Filtros' + icon('expand_more', 'chev') + '</button></div>';
  h += '<div class="filters"><input id="f-search" type="search" placeholder="Buscar planta, especie, sitio…" value="' + esc(filterText) + '" aria-label="Buscar planta, especie o sitio">' +
    '<div class="filters-panel" id="filtersPanel"' + (filtersOpen ? '' : ' hidden') + '>' +
    '<div class="filters-group"><span>Estado</span><div class="row wrap">' +
    [['todas', 'Todas'], ['sana', 'Sana / Limpia'], ['decaida', 'Decaída / Con polvo'], ['muerta', 'Muerta (solo reales)']].map(o =>
      '<button class="chip' + (filterPhase === o[0] ? ' active' : '') + '" data-filter-phase="' + o[0] + '">' + o[1] + '</button>').join('') +
    '</div></div>' +
    '<div class="filters-group"><span>Tipo</span><div class="row wrap">' +
    [['todas', 'Todas'], ['real', 'Reales'], ['artificial', 'Artificiales']].map(o =>
      '<button class="chip' + (filterKind === o[0] ? ' active' : '') + '" data-filter-kind="' + o[0] + '">' + o[1] + '</button>').join('') +
    '</div></div>' +
    '<div class="filters-group"><span>Estancia</span><div class="row wrap">' +
    '<select id="f-loc" class="chip-select" aria-label="Estancia"><option value="todas">Todas las estancias</option>' +
    locs.map(l => '<option' + (filterLoc === l ? ' selected' : '') + ' value="' + esc(l) + '">' + esc(l) + '</option>').join('') +
    '</select></div></div>' +
    '<div class="filters-group"><span>Vista</span><div class="row wrap">' +
    '<button class="chip' + (plantasMode === 'rejilla' ? ' active' : '') + '" data-mode="rejilla">' + icon('grid_view') + ' Rejilla</button>' +
    '<button class="chip' + (plantasMode === 'plano' ? ' active' : '') + '" data-mode="plano">' + icon('home') + ' Plano de casa</button>' +
    '</div></div>' +
    '<button class="btn secondary identify-btn" data-identify>' + icon('photo_camera') + 'Identificar por foto</button>' +
    '</div></div>';
  if (plantasMode === 'plano') h += planoHTML();
  else {
    const list = filteredPlants();
    h += list.length ? gridHTML(list) : '<div class="card empty">Ninguna planta encaja con ese filtro.</div>';
  }
  h += '<button class="add-btn" data-add style="margin-top:14px">+ Añadir una planta</button>';
  return h;
}
function planoHTML() {
  const t = todayISO();
  const rooms = {};
  alive().forEach(p => {
    const r = p.location || 'Sin ubicación';
    (rooms[r] = rooms[r] || []).push(p);
  });
  const names = Object.keys(rooms);
  if (!names.length) return '<div class="card empty">Añade plantas con ubicación y aquí verás tu casa.</div>';
  return '<div class="plano">' + names.map(r =>
    '<section class="room"><h3>' + (/terraza|exterior|balc/i.test(r) ? '' + icon('wb_cloudy') + ' ' : '' + icon('weekend') + ' ') + esc(r) + '</h3><div class="room-plants">' +
    rooms[r].map(p => {
      const ph = L.phase(p, t);
      return '<button class="room-plant" data-open="' + p.id + '"><span class="room-img">' + plantImg(p, ph) + '</span>' +
        '<span>' + esc(p.name) + (L.isArtificial(p) ? ' · artificial' : '') + '</span><small class="' + ph + '-text">' + phaseLabel(p, ph) + '</small></button>';
    }).join('') + '</div></section>').join('') + '</div>';
}
function semanaHTML() {
  const t = todayISO();
  const season = L.seasonOf(t);
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const day = L.addDays(t, i);
    const items = [];
    alive().forEach(p => {
      if (L.dueDate(p, t) === day || (i === 0 && L.dueDate(p, t) < day)) {
        items.push(L.isArtificial(p)
          ? icon('cleaning_services') + ' Quitar el polvo a ' + esc(p.name)
          : icon('water_drop') + ' Regar ' + esc(p.name));
      }
      L.applicableTaskTypes(p).forEach(k => {
        const d = L.taskDueIn(p.tasks[k], t);
        if (d !== null && ((d === i) || (i === 0 && d < 0))) items.push(icon(L.TASK_TYPES[k].icon) + ' ' + L.TASK_TYPES[k].name + ' ' + esc(p.name));
      });
      const b = L.nextBirthday(p, t);
      if (b && b.date === day) items.push('' + icon('cake') + ' Cumpleaños de ' + esc(p.name) + ' (' + b.years + (b.years === 1 ? ' año' : ' años') + ')');
      const f = L.flowerCountdown(p, t);
      if (f && !f.inSeason && f.date === day) items.push('' + icon('local_florist') + ' Empieza la época de flor de ' + esc(p.name));
    });
    if (i === 0 && aquariumDue()) items.push('' + icon('pool') + ' Cambiar agua del acuario');
    const d = L.parseISO(day);
    rows += '<div class="day' + (i === 0 ? ' today' : '') + '">' +
      '<div class="date-box"><div>' + d.getDate() + '<small>' +
      d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '') + '</small></div></div>' +
      '<p>' + (items.length ? items.join('<br>') : '<span class="muted">Sin cuidados</span>') + '</p></div>';
  }
  const anyReal = alive().some(x => !L.isArtificial(x));
  let h = '<section class="card"><h2>Esta semana</h2><p class="muted small" style="margin:5px 0 8px">' +
    (anyReal ? season.name + ': ' + (season.factor > 1 ? 'en invierno las plantas beben menos, riegos más espaciados.' :
      season.factor < 1 ? 'en verano piden agua más a menudo.' : 'ritmo normal de riego.')
      : 'Las artificiales solo piden que les quites el polvo de las hojas.') + '</p>' + rows + '</section>';
  const upcoming = [];
  alive().forEach(p => {
    const b = L.nextBirthday(p, t);
    if (b && b.inDays <= 60) upcoming.push({ inDays: b.inDays, text: '' + icon('cake') + ' ' + esc(p.name) + ' cumple ' + b.years + (b.years === 1 ? ' año' : ' años') + ' el ' + fmtShort(b.date) });
    const f = L.flowerCountdown(p, t);
    if (f) upcoming.push({ inDays: f.inDays, text: f.inSeason
      ? '' + icon('local_florist') + ' ' + esc(p.name) + ' está en época de floración'
      : '' + icon('local_florist') + ' Floración de ' + esc(p.name) + ' hacia el ' + fmtShort(f.date) + ' (en ' + f.inDays + ' días)' });
  });
  if (upcoming.length) {
    upcoming.sort((a, b) => a.inDays - b.inDays);
    h += '<section class="card"><h2>' + icon('cake') + (alive().some(x => !L.isArtificial(x)) ? ' Cumpleaños y flores' : ' Cumpleaños') + '</h2>' +
      upcoming.map(u => '<p class="alert-line">' + u.text + '</p>').join('') + '</section>';
  }
  return h;
}
function jardinHTML() {
  const t = todayISO();
  const s = L.stats(state.plants, t);
  const medals = L.medals(state.plants, t);
  const memories = state.plants.filter(p => p.archived);
  let h = '<div class="section-head" style="margin-top:2px"><h2 class="section-title">Tu jardín</h2><span>logros y recuerdos</span></div>';
  h += '<section class="card"><h2>' + icon('local_fire_department') + ' Racha sin culpa</h2>' +
    '<p class="big-number">' + s.streak.current + ' <small>días de cuidados seguidos</small></p>' +
    '<p class="muted small">Sin castigos: un día de hueco no rompe tu racha, solo la pausa. ' +
    'Llevas ' + s.careDays + ' días cuidando plantas y tu mejor racha es de ' + s.streak.best + '.</p></section>';
  h += '<section class="card"><h2>' + icon('grass') + ' Medallas hoja</h2><div class="medals">' +
    medals.map(m => '<div class="medal' + (m.earned ? ' earned' : '') + '"><span class="medal-icon">' + icon(m.icon) + '</span>' +
      '<b>' + m.name + '</b><small>' + m.desc + '</small></div>').join('') + '</div></section>';
  h += '<section class="card"><h2>' + icon('favorite') + ' Jardín de recuerdos</h2>' +
    (memories.length ? memories.map(p =>
      '<article class="task"><div class="thumb">' + plantImg(p, 'sana') + '</div>' +
      '<div class="task-info"><h3>' + esc(p.name) + '</h3><p>' + esc(p.memoryNote || 'Siempre en el jardín.') +
      (p.archivedAt ? '<br>Desde el ' + fmtShort(p.archivedAt) : '') + '</p></div>' +
      '<button class="btn secondary" data-restore="' + p.id + '">' + (L.isArtificial(p) ? 'Vuelve a casa' : 'Revive') + '</button></article>').join('')
      : '<p class="muted small">Aquí guardaremos con cariño las plantas que ya no estén, sin borrar su historia.</p>') +
    '</section>';
  h += '<section class="card"><h2>' + icon('save') + ' Copia de seguridad</h2>' +
    '<p class="muted small">Exporta tus plantas e historial a un archivo, o importa una copia anterior. Tus datos solo viven en este móvil.</p>' +
    '<div class="row wrap"><button class="btn secondary" data-export>Exportar copia</button>' +
    '<label class="btn secondary file-label">Importar copia<input type="file" id="importFile" accept="application/json" hidden></label></div></section>';
  h += '<section class="card"><h2>' + icon('photo_camera') + ' Identificación Pl@ntNet</h2>' +
    '<p class="muted small">Identifica plantas por foto con Pl@ntNet: gratis hasta 500 identificaciones al día con tu cuenta. ' +
    'Crea la cuenta y tu clave en <a href="https://my.plantnet.org" target="_blank" rel="noopener">my.plantnet.org</a> y pégala aquí. ' +
    'La clave se guarda solo en este móvil: nunca sale en la copia de seguridad.</p>' +
    '<div class="field"><label for="plantnet-key">Clave Pl@ntNet</label>' +
    '<div class="row"><input id="plantnet-key" type="password" autocomplete="off" placeholder="Pega tu clave" value="' + esc(state.settings.plantnetKey || '') + '" style="flex:1">' +
    '<button class="btn secondary" data-plantnet-show aria-label="Mostrar u ocultar la clave">' + icon('visibility') + '</button></div></div>' +
    '<div class="row wrap"><button class="btn secondary" data-plantnet-save>Guardar clave</button>' +
    (state.settings.plantnetKey ? '<button class="btn secondary" data-plantnet-test>Probar clave</button>' +
    '<button class="btn secondary" data-plantnet-clear>Borrar clave</button>' : '') + '</div>' +
    '<p class="muted small" id="plantnet-status">' + (state.settings.plantnetKey ?
      'Clave guardada en este móvil: ' + L.cleanPlantnetKey(state.settings.plantnetKey).length +
      ' caracteres, termina en …' + esc(L.cleanPlantnetKey(state.settings.plantnetKey).slice(-4)) + '.' :
      'Sin clave, identificar por foto usa solo el comparador visual.') + '</p></section>';
  h += '<section class="card"><h2>' + icon('pets') + ' Modo Kira</h2>' +
    '<p class="muted small">Kira supervisa el jardín. Las plantas peligrosas si las mordisquea van marcadas «Ojo Kira».</p>' +
    '<button class="btn secondary" data-kira-toggle>' + (state.settings.kiraMode ? 'Desactivar modo Kira' : 'Activar modo Kira') + '</button></section>';
  h += '<section class="card"><h2>' + icon('grass') + ' Créditos</h2>' +
    '<p class="muted small">Hojas de la cabecera: ilustración en acuarela verde con contornos dorados de ' +
    '<a href="https://www.magnific.com" target="_blank" rel="noopener">Magnific</a> (Freepik), usada con su licencia gratuita, que pide atribución. ' +
    'En el archivo descargado no constaba el nombre del autor.</p>' +
    '<p class="muted small">Identificación de plantas por foto: Pl@ntNet.</p></section>';
  return h;
}

/* ---------- Ficha de planta: centro de todo lo suyo ---------- */
function detailHTML() {
  const p = byId(detailId);
  if (!p) { detailId = null; return hoyHTML(); }
  const t = todayISO(), ph = L.phase(p, t);
  const sp = L.speciesInfo(p.species) || {};
  const mother = p.motherId ? byId(p.motherId) : null;
  const children = state.plants.filter(x => x.motherId === p.id);
  const b = L.nextBirthday(p, t);
  const fl = L.flowerCountdown(p, t);
  const art = L.isArtificial(p);
  const lightOk = p.lightLevel ? (p.lightLevel >= (sp.light || 2) ? '' + icon('check_circle') + ' Luz suficiente aquí' : '' + icon('warning') + ' Aquí le falta luz') : null;
  let h = '<button class="back" data-back>‹ Volver</button>' +
    '<div class="detail-img" data-detail-img>' + plantImg(p, ph, 'img-fade', true) + '</div>';
  if (p.photo) h += '<div class="real-photo-box"><img src="' + p.photo + '" alt="Foto real de ' + esc(p.name) + '"><span>Foto real</span></div>';
  h += '<div class="row wrap"><span class="pill ' + ph + '">' + phaseLabel(p, ph) + '</span>' + artificialBadge(p) + kiraBadge(p) +
    '<span class="muted">' + dueText(p) + '</span></div>' +
    '<h2 style="font-size:34px;margin:10px 0 0">' + esc(p.name) + '</h2>' +
    '<section class="card speech"><div style="flex:1"><p class="speech-text">«' + esc(plantSpeech(p)) + '»</p></div>' +
    '<button class="btn secondary" data-speak="' + p.id + '" aria-label="Escuchar">' + icon('volume_up') + '</button></section>' +
    thirstBar(p) +
    '<div class="meta-grid">' +
    '<div><span>' + (art && !sp.artificialOnly ? 'Imita a' : 'Especie') + '</span><b>' + esc(sp.name || p.species) + (art && !sp.artificialOnly ? ' (artificial)' : '') + '</b></div>' +
    '<div><span>Ubicación</span><b>' + esc(p.location || '—') + (!art && p.outdoor ? ' ' + icon('wb_cloudy') + '' : '') + '</b></div>' +
    (art
      ? '<div><span>Quitar el polvo</span><b>Cada ' + L.dustFreqOf(p) + ' días</b></div>' +
        '<div><span>Última limpieza</span><b>' + (p.lastDusted === t ? 'Hoy' : p.lastDusted ? fmtDate(p.lastDusted) : '—') + '</b></div>'
      : '<div><span>Riego</span><b>Cada ' + L.effectiveFreq(p, t) + ' días' + (p.seasonal !== false && L.effectiveFreq(p, t) !== p.freq ? ' (' + L.seasonOf(t).name.toLowerCase() + '; base ' + p.freq + ')' : '') + '</b></div>' +
        '<div><span>Agua recomendada</span><b>' + L.recommendedWaterMl(p) + ' ml' + (p.water ? ' · tu ajuste: ' + esc(p.water) : '') + '</b></div>' +
        '<div><span>Luz ideal</span><b>' + (LIGHT_LABEL[sp.light] || '—') + '</b></div>' +
        '<div><span>Último riego</span><b>' + (p.lastWatered === t ? 'Hoy' : fmtDate(p.lastWatered)) + '</b></div>') +
    (b ? '<div><span>Cumpleaños</span><b>' + icon('cake') + ' ' + fmtShort(b.date) + ' (' + b.years + (b.years === 1 ? ' año' : ' años') + ')</b></div>' : '') +
    (fl ? '<div><span>Floración</span><b>' + icon('local_florist') + ' ' + (fl.inSeason ? 'En época de flor' : 'Hacia el ' + fmtShort(fl.date)) + '</b></div>' : '') +
    '</div>';
  if (!p.archived && art) {
    h += '<button class="btn block hold-btn" data-dust="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">' + icon('cleaning_services') + ' Polvo quitado</span></button>' +
      '<p class="muted small" style="text-align:center;margin:6px 0 0">Toca o mantén pulsado cuando le quites el polvo de las hojas</p>';
  } else if (!p.archived) {
    h += '<button class="btn block hold-btn" data-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">Regada · ' + L.recommendedWaterMl(p) + ' ml</span></button>' +
      '<p class="muted small" style="text-align:center;margin:6px 0 0">Toca o mantén pulsado para regar</p>';
  }
  if (!art && ph !== 'sana' && !p.archived) {
    h += '<button class="btn block rescue-btn" data-rescue="' + p.id + '">' + icon('support') + ' Modo rescate</button>';
  }
  h += '<section class="card"><h2>Color del ' + (sp.potKind === 'cesto' ? 'cesto' : 'tiesto') + '</h2>' +
    '<p class="muted small">Elige el color de su ' + (sp.potKind === 'cesto' ? 'cesto de fibra' : 'maceta') + ' y la ilustración se tiñe al momento en toda la app.' +
    (sp.potKind === 'cesto' ? ' El azul esmerilado es el original: cesto de fibra natural sin teñir.' : '') + '</p>' +
    potColorPickerHTML(p.potColor || L.DEFAULT_POT_COLOR, 'data-pot-color-set') + '</section>';
  h += '<div class="actions"><button class="btn secondary" data-edit="' + p.id + '">Editar</button>' +
    (art ? '' : '<button class="btn secondary" data-diagnose="' + p.id + '">' + icon('medical_services') + ' Diagnóstico</button>') + '</div>';
  /* Cuidados programados */
  if (art) {
    h += '<section class="card"><h2>' + icon('cleaning_services') + ' Cuidado de artificial</h2>' +
      '<p class="muted small">Sin riego, abono, poda ni clima: su único cuidado es quitar el polvo de las hojas de plástico ' +
      'con un paño suave seco o apenas húmedo, cada ' + L.dustFreqOf(p) + ' días (puedes cambiarlo al editarla). ' +
      dueText(p) + '.</p></section>';
  } else {
    h += '<section class="card"><h2>' + icon('grass') + ' Cuidados programados</h2>' +
      L.applicableTaskTypes(p).map(k => {
        const tt = L.TASK_TYPES[k], task = p.tasks[k], d = L.taskDueIn(task, t);
        return '<div class="care-row"><span>' + icon(tt.icon) + ' <b>' + tt.name + '</b>' +
          (task.enabled ? '<small>' + (d <= 0 ? 'toca hoy' : 'en ' + d + ' días') + ' · cada ' + task.freq + ' días</small>' : '<small>desactivado</small>') + '</span>' +
          '<span class="row">' +
          (task.enabled ? '<button class="btn secondary small-btn" data-task-done="' + p.id + ':' + k + '">Hecho</button>' : '') +
          '<button class="chip' + (task.enabled ? ' active' : '') + '" data-task-toggle="' + p.id + ':' + k + '">' + (task.enabled ? 'ON' : 'OFF') + '</button></span></div>';
      }).join('') +
      '<p class="muted small">Girar la maceta un cuarto de vuelta cada semana la ayuda a crecer recta. El agua del acuario de Dyralia y Zayd le sienta de maravilla a esta planta si es de las que agradecen nutrientes.</p></section>';
  }
  /* Luz (no aplica al plástico) */
  if (!art) h += '<section class="card"><h2>' + icon('wb_sunny') + ' Luz de su sitio</h2>' +
    '<p class="muted small">Necesita ' + (LIGHT_LABEL[sp.light] || 'luz media') + '. ' +
    (lightOk ? lightOk + ' (medido: nivel ' + p.lightLevel + '/3).' : 'Aún no has medido la luz donde está.') + '</p>' +
    '<button class="btn secondary" data-light="' + p.id + '">Medir luz aquí</button></section>';
  /* Familia y origen */
  h += '<section class="card"><h2>' + icon('nature') + (art ? ' Origen y notas' : ' Familia y origen') + '</h2>' +
    (!art && mother ? '<p>Es esqueje de <button class="link-btn" data-open="' + mother.id + '">' + esc(mother.name) + '</button>.</p>' : '') +
    (!art && children.length ? '<p>Sus esquejes: ' + children.map(c => '<button class="link-btn" data-open="' + c.id + '">' + esc(c.name) + '</button>').join(', ') + '.</p>' : '') +
    '<p class="muted small">' + (p.origin ? 'Origen: ' + esc(p.origin) + '. ' : '') +
    (p.price ? 'Costó ' + esc(p.price) + '. ' : '') + (p.notes ? esc(p.notes) : 'Sin notas todavía: edítala y cuenta su historia.') + '</p>' +
    (art ? '' : '<button class="btn secondary" data-cutting="' + p.id + '">' + icon('nature') + ' Añadir esqueje suyo</button>') + '</section>';
  /* Diario de fotos */
  h += '<section class="card"><h2>' + icon('photo_library') + ' ' + (art ? 'Diario de fotos' : 'Diario de crecimiento') + '</h2>' +
    (p.photos.length ? '<div class="diary">' + p.photos.slice().reverse().map(ph2 =>
      '<figure><img src="' + ph2.src + '" alt=""><figcaption>' + fmtShort(ph2.date) + '</figcaption></figure>').join('') + '</div>'
      : '<p class="muted small">' + (art ? 'Añade fotos fechadas de cómo luce en casa.' : 'Añade fotos fechadas y verás cómo crece.') + '</p>') +
    '<div class="row wrap"><label class="btn secondary file-label">' + icon('photo_camera') + ' Foto real<input type="file" accept="image/*" capture="environment" data-photo-real="' + p.id + '" hidden></label>' +
    '<label class="btn secondary file-label">' + icon('add') + ' Foto al diario<input type="file" accept="image/*" data-photo-diary="' + p.id + '" hidden></label></div></section>';
  /* Línea de vida */
  const life = [];
  (p.history || []).forEach(x => life.push({ date: x.date, icon: 'water_drop', text: 'Riego' }));
  (p.events || []).forEach(e => life.push({ date: e.date, icon: eventIcon(e.type), text: e.text || e.type }));
  (p.photos || []).forEach(x => life.push({ date: x.date, icon: 'photo_library', text: art ? 'Foto' : 'Foto de crecimiento' }));
  if (p.arrivedAt) life.push({ date: p.arrivedAt, icon: 'home', text: 'Llegó a casa' });
  life.sort((a, b2) => a.date < b2.date ? 1 : -1);
  h += '<section class="card"><h2>' + icon('history') + ' Línea de vida</h2>' +
    (life.length ? '<ul class="timeline">' + life.slice(0, 30).map(e =>
      '<li><span class="tl-icon">' + icon(e.icon) + '</span><span>' + esc(e.text) + '</span><small>' + fmtShort(e.date) + '</small></li>').join('') + '</ul>'
      : '<p class="muted small">' + (art ? 'Su historia empezará con la primera limpieza de polvo.' : 'Su historia empezará con el primer riego.') + '</p>') + '</section>';
  /* Etiqueta QR y acciones finales */
  h += '<section class="card"><h2>' + icon('qr_code_2') + ' Etiqueta QR</h2><p class="muted small">Imprime su etiqueta y pégala en la maceta: al escanearla se abre esta ficha.</p>' +
    '<button class="btn secondary" data-qr="' + p.id + '">Ver etiqueta</button></section>';
  h += '<div class="actions">' +
    (p.archived
      ? '<button class="btn secondary" data-restore="' + p.id + '">' + (art ? 'Vuelve a casa' : 'Revive en mi jardín') + '</button>'
      : '<button class="btn secondary" data-archive="' + p.id + '">' + icon('favorite') + ' Al jardín de recuerdos</button>') +
    '<button class="btn danger" data-delete="' + p.id + '">Borrar</button></div>';
  h += '<div class="sim"><b>Simular</b> <span class="muted small">para probar las fases sin esperar</span>' +
    '<div class="row wrap"><button class="btn secondary" data-sim="1">+1 día ' + (art ? 'sin quitar el polvo' : 'sin regar') + '</button>' +
    '<button class="btn secondary" data-sim="7">+7 días</button>' +
    '<button class="btn secondary" data-sim="reset">Reiniciar</button></div></div>';
  return h;
}
function eventIcon(type) {
  return { abono: 'grass', poda: 'content_cut', trasplante: 'yard', limpieza: 'cleaning_services', plagas: 'search', girar: 'autorenew', rescate: 'support', flor: 'local_florist', nota: 'note_alt', diagnostico: 'medical_services', esqueje: 'nature', cumpleanos: 'cake', polvo: 'cleaning_services' }[type] || 'grass';
}

/* ---------- Animación de riego ---------- */
const CAN_SVG = '<svg class="water-can" viewBox="0 0 200 150" aria-hidden="true">' +
  '<defs><linearGradient id="canG" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#9fd0ff"/><stop offset=".55" stop-color="#5b9fe8"/><stop offset="1" stop-color="#2f6fb8"/></linearGradient></defs>' +
  '<path d="M70 55 L18 95 L30 112 L78 82 Z" fill="url(#canG)"/>' +
  '<ellipse cx="22" cy="104" rx="14" ry="9" fill="#2f6fb8" transform="rotate(38 22 104)"/>' +
  '<rect x="72" y="48" width="86" height="78" rx="24" fill="url(#canG)"/>' +
  '<path d="M92 48 a23 23 0 0 1 46 0" fill="none" stroke="#2f6fb8" stroke-width="10" stroke-linecap="round"/>' +
  '<path d="M158 66 q34 14 0 44" fill="none" stroke="#2f6fb8" stroke-width="11" stroke-linecap="round"/>' +
  '<ellipse cx="115" cy="50" rx="30" ry="8" fill="#cfe9ff" opacity=".85"/></svg>';
function wateringAnimation(container, plant, done) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = container ? container.querySelector('img') : null;
  const finish = () => { if (done) done(); };
  if (!container || !img) { finish(); return; }
  recoloredSrc(plant.species, 'sana', plant.potColor).then(sanaSrc => {
    if (reduced) { img.src = sanaSrc; setTimeout(finish, 220); return; }
    const layer = document.createElement('div');
    layer.className = 'water-layer';
    layer.innerHTML = CAN_SVG;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('span');
      d.className = 'drop';
      d.style.left = (30 + Math.random() * 34) + '%';
      d.style.top = (26 + Math.random() * 10) + '%';
      d.style.animationDelay = (0.55 + Math.random() * 0.55) + 's';
      layer.appendChild(d);
    }
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.style.left = (28 + Math.random() * 44) + '%';
      s.style.top = (38 + Math.random() * 34) + '%';
      s.style.animationDelay = (0.8 + Math.random() * 0.6) + 's';
      layer.appendChild(s);
    }
    container.appendChild(layer);
    container.classList.add('watering');
    img.classList.add('img-fade');
    setTimeout(() => { img.style.opacity = '0.25'; img.style.transform = 'scale(.985)'; }, 620);
    setTimeout(() => { img.src = sanaSrc; img.style.opacity = '1'; img.style.transform = 'scale(1)'; }, 980);
    setTimeout(() => { container.classList.remove('watering'); layer.remove(); finish(); }, 1750);
  });
}
let wateringBusy = false;
function waterPlant(id, btn, after) {
  if (wateringBusy) return;
  const p = byId(id); if (!p || L.isArtificial(p)) return;
  wateringBusy = true;
  if (btn) btn.disabled = true;
  const task = btn ? btn.closest('.task') : null;
  const rondaImg = btn ? btn.closest('.modal') : null;
  const container = task ? task.querySelector('.thumb')
    : rondaImg ? rondaImg.querySelector('[data-ronda-img]')
    : $('[data-detail-img]');
  wateringAnimation(container, p, () => {
    p.lastWatered = todayISO(); p.simDays = 0;
    p.history = p.history || []; p.history.push({ date: todayISO() });
    saveState(); wateringBusy = false;
    rescheduleNotifications(true);
    if (after) after();
    else { render(true); toast(p.name + ' regada. Vuelve a estar sana.'); }
  });
}
/* Animación de quitar el polvo: brillos suaves, la planta no se mueve */
function dustAnimation(container, plant, done) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = container ? container.querySelector('img') : null;
  const finish = () => { if (done) done(); };
  if (!container || !img) { finish(); return; }
  recoloredSrc(plant.species, 'sana', plant.potColor).then(cleanSrc => {
    if (reduced) { img.src = cleanSrc; setTimeout(finish, 220); return; }
    const layer = document.createElement('div');
    layer.className = 'water-layer';
    for (let i = 0; i < 12; i++) {
      const sp = document.createElement('span');
      sp.className = 'sparkle';
      sp.style.left = (24 + Math.random() * 52) + '%';
      sp.style.top = (22 + Math.random() * 48) + '%';
      sp.style.animationDelay = (0.15 + Math.random() * 0.7) + 's';
      layer.appendChild(sp);
    }
    container.appendChild(layer);
    container.classList.add('watering');
    img.classList.add('img-fade');
    setTimeout(() => { img.style.opacity = '0.35'; }, 420);
    setTimeout(() => { img.src = cleanSrc; img.style.opacity = '1'; }, 760);
    setTimeout(() => { container.classList.remove('watering'); layer.remove(); finish(); }, 1350);
  });
}
function dustPlant(id, btn, after) {
  if (wateringBusy) return;
  const p = byId(id); if (!p || !L.isArtificial(p)) return;
  wateringBusy = true;
  if (btn) btn.disabled = true;
  const task = btn ? btn.closest('.task') : null;
  const rondaImg = btn ? btn.closest('.modal') : null;
  const container = task ? task.querySelector('.thumb')
    : rondaImg ? rondaImg.querySelector('[data-ronda-img]')
    : $('[data-detail-img]');
  dustAnimation(container, p, () => {
    p.lastDusted = todayISO(); p.simDays = 0;
    addEvent(p, 'polvo', 'Polvo quitado de las hojas');
    saveState(); wateringBusy = false;
    rescheduleNotifications(true);
    if (after) after();
    else { render(true); toast(p.name + ' limpia. Sin una gota de agua.'); }
  });
}
function completeTask(plantId, type) {
  const p = byId(plantId); if (!p || L.isArtificial(p) || !p.tasks[type]) return;
  p.tasks[type].lastDone = todayISO();
  addEvent(p, type, L.TASK_TYPES[type].name + ' hecho');
  saveState(); rescheduleNotifications(true); render(true);
  toast( L.TASK_TYPES[type].name + ' hecho en ' + p.name + '.');
}

/* ---------- Modales ---------- */
function openModal(html) {
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  hydrateImages(root);
  $('.modal-back', root).addEventListener('click', e => { if (e.target.classList.contains('modal-back')) closeModal(); });
  return root;
}
function closeModal() { stopLiveIdentify(); $('#modalRoot').innerHTML = ''; }
function openForm(plant, preset) {
  const isNew = !plant;
  const draft = Object.assign({ name: '', species: 'monstera', location: '', freq: L.SPECIES.monstera.freq, water: '',
        potSize: 'mediana', potColor: L.DEFAULT_POT_COLOR, photo: null, seasonal: true, outdoor: false,
        artificial: false, dustFreq: L.DEFAULT_DUST_FREQ,
        arrivedAt: todayISO(), origin: '', price: '', notes: '', motherId: null }, plant || {}, preset || {});
  draft.artificial = draft.artificial === true || L.isArtificialSpecies(draft.species);
  /* Al abrir Añadir planta sin especie preset, preseleccionada la primera
     de arriba de la rejilla según el filtro (no Monstera por defecto). */
  if (isNew && !(preset && preset.species)) {
    draft.species = L.firstSpeciesSlugForKind(draft.artificial);
    if (!draft.artificial && !(preset && preset.freq)) draft.freq = L.speciesInfo(draft.species).freq;
  }
  draft.dustFreq = L.dustFreqOf(draft);
  /* Nombre por defecto: el de la especie. Solo es personalizado si David
     escribió otro distinto; al cambiar de especie se actualiza solo. */
  let nameCustom = !!(draft.name && draft.name.trim() &&
    draft.name.trim() !== L.speciesInfo(draft.species).name);
  if (!nameCustom) draft.name = L.speciesInfo(draft.species).name;
  const syncDefaultName = () => {
    if (nameCustom) return;
    draft.name = L.speciesInfo(draft.species).name;
    const el = $('#f-name'); if (el) el.value = draft.name;
  };
  const root = openModal(
    '<div class="form-head"><h2>' + (isNew ? 'Añadir una planta' : 'Editar planta') + '</h2>' +
    '<span data-real-only><button type="button" class="camera-btn" data-identify aria-label="Identificar con la cámara" title="Identificar con la cámara">' +
    icon('photo_camera') + '</button></span></div>' +
    '<div class="field"><label>Tipo de planta</label><div class="row wrap" role="radiogroup" aria-label="Tipo de planta">' +
    '<button type="button" class="chip' + (!draft.artificial ? ' active' : '') + '" data-kind-opt="real" role="radio" aria-checked="' + (!draft.artificial) + '">' + icon('grass') + ' Real</button>' +
    '<button type="button" class="chip' + (draft.artificial ? ' active' : '') + '" data-kind-opt="artificial" role="radio" aria-checked="' + draft.artificial + '">' + icon('cleaning_services') + ' Artificial</button>' +
    '</div><small class="muted" id="f-kind-hint"></small></div>' +
    '<div class="field"><label for="f-name">Nombre</label>' +
    '<input id="f-name" value="' + esc(draft.name) + '" placeholder="Ej.: Alocasia" autocomplete="off"></div>' +
    '<div class="field"><label id="f-species-label">Especie</label>' +
    '<div id="f-species-picker">' +
    speciesPickerHTML(draft.species, 'data-species-opt', 'f-species-search', draft.artificial) + '</div></div>' +
    (draft.photo ? '<div class="field"><label>Foto real</label><img class="identify-preview" src="' + draft.photo + '" alt="Foto real"></div>' : '') +
    '<div class="field"><label for="f-location">Ubicación</label>' +
    '<input id="f-location" value="' + esc(draft.location) + '" placeholder="Ej.: Terraza" autocomplete="off"></div>' +
    '<div class="field" data-real-only><label for="f-freq">Regar cada (días, base)</label>' +
    '<input id="f-freq" type="number" min="1" max="90" inputmode="numeric" value="' + draft.freq + '"></div>' +
    '<div class="field" data-artificial-only><label for="f-dust-freq">' + icon('cleaning_services') + ' Quitar el polvo cada (días)</label>' +
    '<input id="f-dust-freq" type="number" min="1" max="90" inputmode="numeric" value="' + draft.dustFreq + '">' +
    '<small class="muted">Su único cuidado: un paño suave por las hojas de plástico. Sin riego ni abono.</small></div>' +
    '<div class="field"><label for="f-pot">Tamaño de maceta</label><select id="f-pot">' +
    [['pequena', 'Pequeña'], ['mediana', 'Mediana'], ['grande', 'Grande']].map(o =>
      '<option value="' + o[0] + '"' + (draft.potSize === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
    '</select><small class="muted" id="f-water-hint"></small></div>' +
    '<div class="field"><label id="f-pot-color-label">Color del tiesto</label>' +
    potColorPickerHTML(draft.potColor || L.DEFAULT_POT_COLOR, 'data-pot-color-opt') + '</div>' +
    '<div class="field" data-real-only><label for="f-water">Cantidad de agua (opcional, si no, la recomendada)</label>' +
    '<input id="f-water" value="' + esc(draft.water) + '" placeholder="Ej.: 500 ml" autocomplete="off"></div>' +
    '<div class="field"><label for="f-arrived">Fecha de llegada (su cumpleaños)</label>' +
    '<input id="f-arrived" type="date" value="' + esc(draft.arrivedAt || todayISO()) + '"></div>' +
    '<div class="field"><label for="f-origin">Origen (de dónde vino, quién la regaló…)</label>' +
    '<input id="f-origin" value="' + esc(draft.origin || '') + '" autocomplete="off"></div>' +
    '<div class="field"><label for="f-price">Precio (opcional)</label>' +
    '<input id="f-price" value="' + esc(draft.price || '') + '" placeholder="Ej.: 12 €" autocomplete="off"></div>' +
    '<div class="field"><label for="f-notes">Notas</label>' +
    '<textarea id="f-notes" rows="2">' + esc(draft.notes || '') + '</textarea></div>' +
    '<label class="check-row" data-real-only><input type="checkbox" id="f-seasonal"' + (draft.seasonal !== false ? ' checked' : '') + '> Ajuste estacional de riego</label>' +
    '<label class="check-row" data-real-only><input type="checkbox" id="f-outdoor"' + (draft.outdoor ? ' checked' : '') + '> Está en exterior (alertas de clima)</label>' +
    '<button class="btn block" id="f-save" style="margin-top:12px">' + (isNew ? 'Añadir planta' : 'Guardar cambios') + '</button>' +
    '<button class="btn secondary block" id="f-cancel" style="margin-top:10px">Cancelar</button>');
  const hint = () => {
    const sp = L.speciesInfo(draft.species);
    $('#f-water-hint').innerHTML = draft.artificial
      ? 'Artificial: sin riego, abono ni luz que medir. Solo quitar el polvo de las hojas cada ' +
        (parseInt($('#f-dust-freq').value, 10) || L.DEFAULT_DUST_FREQ) + ' días.' +
        (sp.toxicKira ? ' ' + icon('pets') + ' Ojo Kira: que no mordisque el plástico.' : ' ' + icon('pets') + ' Segura para Kira.')
      : 'Recomendado para esta especie y maceta: ' +
        L.recommendedWaterMl({ species: draft.species, potSize: $('#f-pot').value }) + ' ml · Luz ideal: ' +
        LIGHT_LABEL[sp.light] +
        (sp.toxicKira ? ' · ' + icon('pets') + ' Ojo Kira si la mordisquea' : ' · ' + icon('pets') + ' Segura para Kira');
    $('#f-kind-hint').textContent = draft.artificial
      ? 'De plástico: Plantapp solo te avisará para quitarle el polvo.'
      : 'Viva: riego, abono y demás cuidados de siempre.';
    $('#f-species-label').textContent = draft.artificial ? 'Especie artificial' : 'Especie';
    $('#f-pot-color-label').textContent = sp.potKind === 'cesto' ? 'Color del cesto' : 'Color del tiesto';
  };
  const renderSpeciesPicker = () => {
    const box = $('#f-species-picker', root);
    box.innerHTML = speciesPickerHTML(draft.species, 'data-species-opt', 'f-species-search', draft.artificial);
    $$('[data-species-opt]', root).forEach(b => b.onclick = () => {
      draft.species = b.dataset.speciesOpt;
      if (L.isArtificialSpecies(draft.species) && !draft.artificial) { draft.artificial = true; syncDefaultName(); applyKind(); return; }
      $$('[data-species-opt]', root).forEach(x => x.classList.toggle('selected', x === b));
      syncDefaultName();
      if (isNew && !draft.artificial) $('#f-freq').value = L.speciesInfo(draft.species).freq;
      hint();
    });
    bindSpeciesSearch(root, 'f-species-search', 'data-species-opt');
    hydrateImages(box);
  };
  const applyKind = () => {
    $$('[data-kind-opt]', root).forEach(b => {
      const on = (b.dataset.kindOpt === 'artificial') === draft.artificial;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $$('[data-real-only]', root).forEach(el => { el.hidden = draft.artificial; });
    $$('[data-artificial-only]', root).forEach(el => { el.hidden = !draft.artificial; });
    renderSpeciesPicker(); /* rejilla filtrada por tipo: solo reales o solo artificiales */
    hint();
  };
  $$('[data-kind-opt]', root).forEach(b => b.onclick = () => {
    draft.artificial = b.dataset.kindOpt === 'artificial';
    /* Al cambiar de tipo, preseleccionada la primera de arriba de la nueva
       lista y nombre por defecto el suyo (si no hay nombre personalizado). */
    draft.species = L.firstSpeciesSlugForKind(draft.artificial);
    syncDefaultName();
    if (!draft.artificial) $('#f-freq').value = L.speciesInfo(draft.species).freq;
    applyKind();
  });
  $('#f-name').oninput = () => {
    const v = $('#f-name').value.trim();
    nameCustom = !!(v && v !== L.speciesInfo(draft.species).name);
  };
  $('#f-dust-freq').oninput = hint;
  applyKind();
  $('#f-pot').onchange = hint;
  $('#f-cancel').onclick = closeModal;
  $$('[data-pot-color-opt]', root).forEach(b => b.onclick = () => {
    draft.potColor = b.dataset.potColorOpt;
    $$('[data-pot-color-opt]', root).forEach(x => {
      x.classList.toggle('selected', x === b);
      x.setAttribute('aria-checked', x === b ? 'true' : 'false');
    });
  });
  const idBtn = $('[data-identify]', root);
  if (idBtn) idBtn.onclick = () => {
    /* Guardar lo tecleado antes de saltar a identificar */
    draft.name = $('#f-name').value; draft.location = $('#f-location').value;
    draft.freq = parseInt($('#f-freq').value, 10) || draft.freq;
    draft.water = $('#f-water').value; draft.potSize = $('#f-pot').value;
    draft.arrivedAt = $('#f-arrived').value; draft.origin = $('#f-origin').value;
    draft.price = $('#f-price').value; draft.notes = $('#f-notes').value;
    draft.seasonal = $('#f-seasonal').checked; draft.outdoor = $('#f-outdoor').checked;
    draft.dustFreq = parseInt($('#f-dust-freq').value, 10) || draft.dustFreq;
    openIdentify((species, photo) => {
      if (species && species !== draft.species && !nameCustom) draft.name = '';
      if (species) draft.species = species;
      if (photo) draft.photo = photo;
      openForm(plant, draft);
    });
  };
  $('#f-save').onclick = () => {
    const name = $('#f-name').value.trim() || L.speciesInfo(draft.species).name;
    const freq = Math.min(90, Math.max(1, parseInt($('#f-freq').value, 10) || L.speciesInfo(draft.species).freq));
    const fields = {
      name, species: draft.species, location: $('#f-location').value.trim(), freq,
      water: $('#f-water').value.trim(), potSize: $('#f-pot').value,
      potColor: draft.potColor || L.DEFAULT_POT_COLOR, photo: draft.photo || null,
      arrivedAt: $('#f-arrived').value || todayISO(), origin: $('#f-origin').value.trim(),
      price: $('#f-price').value.trim(), notes: $('#f-notes').value.trim(),
      seasonal: $('#f-seasonal').checked, outdoor: $('#f-outdoor').checked,
      artificial: draft.artificial === true || L.isArtificialSpecies(draft.species),
      dustFreq: Math.min(90, Math.max(1, parseInt($('#f-dust-freq').value, 10) || L.DEFAULT_DUST_FREQ))
    };
    if (isNew) {
      const np = migratePlant(Object.assign({
        id: 'p-' + Date.now().toString(36), lastWatered: todayISO(), simDays: 0,
        lastDusted: fields.artificial ? todayISO() : null,
        history: fields.artificial ? [] : [{ date: todayISO() }],
        motherId: fields.artificial ? null : (draft.motherId || null)
      }, fields));
      if (np.motherId) addEvent(np, 'esqueje', 'Esqueje de ' + ((byId(np.motherId) || {}).name || 'su madre'));
      state.plants.push(np);
      toast(name + (fields.artificial ? ' añadida. Empieza limpia: polvo en ' + fields.dustFreq + ' días.' : ' añadida.'));
    } else {
      const target = byId(plant.id);
      const wasArtificial = L.isArtificial(target);
      Object.assign(target, fields);
      if (fields.artificial && !wasArtificial) {
        /* Pasa a artificial: empieza limpia hoy, sin borrar su historia */
        target.lastDusted = todayISO(); target.simDays = 0;
      }
      if (!fields.artificial && wasArtificial) {
        /* Vuelve a real: riego de hoy para que no nazca decaída */
        target.lastWatered = todayISO(); target.simDays = 0;
      }
      migratePlant(target);
      toast('Cambios guardados.');
    }
    saveState(); closeModal(); rescheduleNotifications(true); render();
  };
}
/* Identificar con Pl@ntNet: cámara en directo (sin streaming: fotogramas
   espaciados), foto/galería secundaria y comparador visual como último recurso.
   La clave vive solo en localStorage de este móvil. */
let liveId = null;
function stopLiveIdentify() {
  if (!liveId) return;
  liveId.stopped = true;
  if (liveId.timer) clearTimeout(liveId.timer);
  if (liveId.stream) liveId.stream.getTracks().forEach(t => t.stop());
  liveId = null;
}
function dataURLtoBlob(dataURL) {
  const parts = dataURL.split(',');
  const mime = /:(.*?);/.exec(parts[0])[1];
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
function plantnetErrorMessage(status, detail) {
  let base;
  if (status === 429) base = 'Cupo de Pl@ntNet agotado por hoy (la cuenta gratuita da 500 identificaciones al día). Mañana vuelve a funcionar; mientras, puedes usar el comparador visual de abajo.';
  else if (status === 401 || status === 403) base = 'Pl@ntNet no acepta tu clave. Puede estar mal copiada, regenerada (la antigua deja de valer) o con restricción de dominio/IP en tu cuenta de my.plantnet.org.';
  else if (status === 404) base = 'Pl@ntNet no ha reconocido ninguna planta en esa imagen. Acércate más, con buena luz y una hoja o flor bien visible.';
  else if (status === 400) base = 'Pl@ntNet no ha podido leer la imagen. Prueba con otra foto, más nítida.';
  else base = 'Pl@ntNet ha devuelto un error. Inténtalo de nuevo en un rato.';
  return base + ' (HTTP ' + status + (detail ? ' · Pl@ntNet dice: «' + detail + '»' : '') + ')';
}
/* Lee el cuerpo de error de Pl@ntNet para mostrar su mensaje literal,
   sin enseñar nunca la clave aunque viniera en la respuesta. */
function plantnetReadError(r, key) {
  return r.text().then(txt => {
    let detail = '';
    try {
      const j = JSON.parse(txt);
      detail = j.message || j.error || j.detail || j.title || '';
      if (typeof detail !== 'string') detail = JSON.stringify(detail);
    } catch (e) { detail = String(txt || '').trim(); }
    if (key) detail = detail.split(key).join('…');
    detail = detail.replace(/api-key=[^&\s"']+/gi, 'api-key=…').slice(0, 300);
    const err = new Error('plantnet'); err.status = r.status; err.detail = detail;
    return err;
  }).catch(() => { const err = new Error('plantnet'); err.status = r.status; err.detail = ''; return err; });
}
function plantnetIdentify(dataURL, organ) {
  const key = getPlantnetKey(); /* siempre la última guardada, sin caché */
  const form = new FormData();
  form.append('images', dataURLtoBlob(dataURL), 'planta.jpg');
  form.append('organs', organ || 'auto');
  return fetch('https://my-api.plantnet.org/v2/identify/all?api-key=' +
      encodeURIComponent(key) + '&lang=es', { method: 'POST', body: form, cache: 'no-store' })
    .then(r => {
      if (!r.ok) return plantnetReadError(r, key).then(err => { throw err; });
      return r.json();
    })
    .then(json => L.parsePlantNetResults(json));
}
function plantnetTestKey() {
  const key = getPlantnetKey();
  if (!key) return Promise.resolve({ ok: false, message: 'No hay clave guardada todavía.' });
  return fetch('https://my-api.plantnet.org/v2/quota/daily?api-key=' + encodeURIComponent(key),
      { cache: 'no-store' })
    .then(r => {
      if (r.ok) return { ok: true, message: 'La clave vale: Pl@ntNet la acepta (HTTP ' + r.status + '). Ya puedes identificar con la cámara.' };
      return plantnetReadError(r, key).then(err => ({
        ok: false,
        message: err.status === 429
          ? 'La clave vale, pero el cupo de hoy está agotado. (HTTP 429' +
            (err.detail ? ' · Pl@ntNet dice: «' + err.detail + '»' : '') + ')'
          : plantnetErrorMessage(err.status, err.detail)
      }));
    })
    .catch(() => ({ ok: false, message: 'Sin conexión con Pl@ntNet: revisa tu internet y prueba otra vez.' }));
}
function identifyResultsHTML(results) {
  if (!results.length) return '<p class="muted small">Sin candidatas claras. Prueba con otra foto o el comparador visual.</p>';
  return results.map((r, i) => {
    const pct = Math.round(r.score * 100);
    const title = r.commonNames[0] || r.scientificName;
    let action = '';
    if (r.match && r.match.slug) {
      action = '<button type="button" class="btn small-btn" data-id-add="' + i + '">' +
        icon('add') + ' Añadir como ' + esc(L.SPECIES[r.match.slug].name) + '</button>';
    } else if (r.match && r.match.candidates) {
      action = '<span class="muted small">Del catálogo podría ser:</span> ' + r.match.candidates.map(slug =>
        '<button type="button" class="chip" data-id-add-slug="' + slug + '">' + esc(L.SPECIES[slug].name) + '</button>').join(' ');
    } else {
      action = '<button type="button" class="btn secondary small-btn" data-id-add-photo="' + i + '">' +
        icon('photo_camera') + ' Añadir con mi foto real</button>' +
        '<span class="muted small"> No está en el catálogo de 50: se guarda con tu foto.</span>';
    }
    return '<article class="task id-result"><div class="task-info">' +
      '<h3>' + esc(title) + ' <span class="badge">' + pct + '%</span></h3>' +
      '<p><i>' + esc(r.scientificName) + '</i>' + (r.family ? ' · ' + esc(r.family) : '') + '</p>' +
      '<div class="row wrap" style="margin-top:8px">' + action + '</div></div></article>';
  }).join('');
}
function bindIdentifyResults(root, results, photo, onPick) {
  const pick = (slug, withPhoto) => {
    stopLiveIdentify();
    if (onPick) { onPick(slug, withPhoto ? photo : null); return; }
    closeModal();
    openForm(null, { species: slug, name: L.SPECIES[slug].name, freq: L.SPECIES[slug].freq,
      photo: withPhoto ? photo : null });
  };
  $$('[data-id-add]', root).forEach(b => b.onclick = () => pick(results[+b.dataset.idAdd].match.slug, false));
  $$('[data-id-add-slug]', root).forEach(b => b.onclick = () => pick(b.dataset.idAddSlug, false));
  $$('[data-id-add-photo]', root).forEach(b => b.onclick = () => {
    const r = results[+b.dataset.idAddPhoto];
    const name = r.commonNames[0] || r.scientificName;
    if (onPick) { stopLiveIdentify(); onPick(null, photo); return; } /* conserva la especie elegida en el formulario */
    closeModal();
    openForm(null, { species: 'monstera', name, freq: 7, photo,
      notes: 'Identificada con Pl@ntNet: ' + r.scientificName + (r.family ? ' (' + r.family + ')' : '') +
        '. Elige arriba la ilustración que más se le parezca.' });
  });
}
function comparatorHTML() {
  return '<h3 class="id-subtitle">Último recurso: comparador visual</h3>' +
    '<p class="muted small">Esto no identifica nada automáticamente: comparas tú tu planta con las ilustraciones del catálogo y eliges.</p>' +
    speciesPickerHTML(null, 'data-id-pick', 'id-species-search');
}
function bindComparator(root, onPick) {
  bindSpeciesSearch(root, 'id-species-search', 'data-id-pick');
  $$('[data-id-pick]', root).forEach(b => b.onclick = () => {
    stopLiveIdentify();
    if (onPick) onPick(b.dataset.idPick, null);
    else {
      closeModal();
      openForm(null, { species: b.dataset.idPick, name: L.SPECIES[b.dataset.idPick].name,
        freq: L.SPECIES[b.dataset.idPick].freq });
    }
  });
}
function openIdentify(onPick) {
  stopLiveIdentify();
  const hasKey = !!getPlantnetKey();
  if (!hasKey) {
    const root = openModal('<h2>' + icon('photo_camera') + ' Identificar planta</h2>' +
      '<p>Plantapp identifica de verdad con <b>Pl@ntNet</b>, gratis hasta 500 identificaciones al día. ' +
      'Solo necesitas tu cuenta y tu clave gratuitas:</p>' +
      '<p><a href="https://my.plantnet.org" target="_blank" rel="noopener">Crear cuenta gratis en my.plantnet.org</a>, ' +
      'copia tu clave API y pégala aquí. Se guarda solo en este móvil, nunca en copias de seguridad.</p>' +
      '<div class="field"><label for="id-key">Tu clave Pl@ntNet</label>' +
      '<div class="row"><input id="id-key" type="password" autocomplete="off" placeholder="Pega tu clave" style="flex:1">' +
      '<button class="btn secondary" id="id-key-show" aria-label="Mostrar u ocultar la clave">' + icon('visibility') + '</button></div></div>' +
      '<button class="btn block" id="id-key-save">Guardar clave y abrir la cámara</button>' +
      comparatorHTML() +
      '<button class="btn secondary block" id="id-cancel" style="margin-top:12px">Cancelar</button>');
    $('#id-cancel', root).onclick = closeModal;
    const idKey = $('#id-key', root);
    idKey.addEventListener('paste', () => setTimeout(() => { idKey.value = L.cleanPlantnetKey(idKey.value); }, 0));
    $('#id-key-show', root).onclick = () => {
      const show = idKey.type === 'password';
      idKey.type = show ? 'text' : 'password';
      $('#id-key-show', root).innerHTML = icon(show ? 'visibility_off' : 'visibility');
    };
    $('#id-key-save', root).onclick = () => {
      const v = $('#id-key', root).value.trim();
      if (!v) { toast('Pega primero tu clave de Pl@ntNet'); return; }
      setPlantnetKey(v);
      openIdentify(onPick);
    };
    bindComparator(root, onPick);
    return;
  }
  const root = openModal('<h2>' + icon('photo_camera') + ' Identificar planta</h2>' +
    '<p class="muted small">Apunta con la cámara trasera a la planta, como un lector QR: Plantapp mira un fotograma cada pocos segundos con Pl@ntNet (máximo ' +
    L.IDENTIFY_LIVE.maxFrames + ' por sesión para cuidar tu cupo gratuito).</p>' +
    '<div class="live-id"><video id="id-video" autoplay playsinline muted></video>' +
    '<div class="live-overlay" id="id-status">Abriendo la cámara…</div></div>' +
    '<div class="actions"><button class="btn secondary" id="id-use-frame">Usar esta foto</button>' +
    '<button class="btn secondary" id="id-close">Cerrar</button></div>' +
    '<div id="id-results"></div>' +
    '<h3 class="id-subtitle">O con una foto</h3>' +
    '<div class="field"><label for="id-organ">Parte de la planta</label><select id="id-organ">' +
    '<option value="auto">Automático</option><option value="leaf">Hoja</option>' +
    '<option value="flower">Flor</option><option value="fruit">Fruto</option>' +
    '<option value="bark">Corteza / tronco</option></select></div>' +
    '<div class="row wrap">' +
    '<label class="btn secondary file-label">' + icon('photo_camera') + ' Hacer foto<input type="file" accept="image/*" capture="environment" id="id-photo-cam" hidden></label>' +
    '<label class="btn secondary file-label">' + icon('photo_library') + ' De la galería<input type="file" accept="image/*" id="id-photo-gal" hidden></label></div>' +
    '<div id="id-preview" style="margin:12px 0"></div>' +
    comparatorHTML());
  bindComparator(root, onPick);
  const status = txt => { const el = $('#id-status', root); if (el) el.textContent = txt; };
  const showResults = (results, photo, heading) => {
    const box = $('#id-results', root);
    if (!box) return;
    box.innerHTML = '<h3 class="id-subtitle">' + heading + '</h3>' +
      (photo ? '<img class="identify-preview" src="' + photo + '" alt="Foto identificada">' : '') +
      identifyResultsHTML(results);
    bindIdentifyResults(box, results, photo, onPick);
    hydrateImages(box);
  };
  const session = { stream: null, timer: null, busy: false, stopped: false,
    count: 0, bestFrames: [], lastFrame: null, lastResults: null, paused: false };
  liveId = session;
  const captureFrame = () => {
    const v = $('#id-video', root);
    if (!v || !v.videoWidth) return null;
    const scale = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(v.videoWidth * scale);
    c.height = Math.round(v.videoHeight * scale);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82); /* re-codificado: sin EXIF ni GPS */
  };
  const schedule = ms => {
    if (session.stopped || session.paused) return;
    session.timer = setTimeout(scan, ms);
  };
  const pauseWith = msg => {
    session.paused = true;
    status(msg);
  };
  function scan() {
    if (session.stopped || session.paused || session.busy) return;
    const frame = captureFrame();
    if (!frame) { schedule(1000); return; }
    session.busy = true;
    session.count++;
    session.lastFrame = frame;
    status('Buscando planta… (mirada ' + session.count + ' de ' + L.IDENTIFY_LIVE.maxFrames + ')');
    plantnetIdentify(frame, 'auto').then(results => {
      session.busy = false;
      if (session.stopped) return;
      session.lastResults = results;
      const best = results[0] || null;
      session.bestFrames.push(best);
      const decision = L.identifyDecision(session.bestFrames);
      if (decision.accept && best) {
        stopLiveIdentify();
        status('¡La tengo! ' + (best.commonNames[0] || best.scientificName) + ' · ' + Math.round(best.score * 100) + '%');
        showResults(results, frame, 'Planta identificada');
        return;
      }
      if (best) {
        status('Parece ' + (best.commonNames[0] || best.scientificName) + ' (' + Math.round(best.score * 100) +
          '%). Sigue apuntando, un poco más cerca…');
      } else status('Buscando planta… Acércate a una hoja o flor con buena luz.');
      if (session.count >= L.IDENTIFY_LIVE.maxFrames) {
        pauseWith('He mirado ' + session.count + ' veces sin verla clara. Pulsa «Usar esta foto» para quedarte con la mejor candidata, o cierra y prueba con una foto de galería.');
        if (session.lastResults) showResults(session.lastResults, session.lastFrame, 'Mejores candidatas');
        return;
      }
      schedule(L.IDENTIFY_LIVE.intervalMs);
    }).catch(err => {
      session.busy = false;
      if (session.stopped) return;
      if (err && err.status) pauseWith(plantnetErrorMessage(err.status, err.detail));
      else pauseWith('Sin conexión con Pl@ntNet: revisa tu internet. La cámara queda en pausa; puedes cerrar o usar el comparador visual.');
    });
  }
  $('#id-close', root).onclick = closeModal;
  $('#id-use-frame', root).onclick = () => {
    const frame = captureFrame() || session.lastFrame;
    if (!frame) { toast('La cámara aún no está lista'); return; }
    if (session.busy) { toast('Espera a que termine la mirada actual'); return; }
    session.paused = true;
    if (session.timer) clearTimeout(session.timer);
    status('Identificando esta foto…');
    session.busy = true;
    plantnetIdentify(frame, 'auto').then(results => {
      session.busy = false;
      stopLiveIdentify();
      status(results.length ? 'Candidatas para tu foto' : 'Sin candidatas claras en esta foto');
      showResults(results, frame, 'Candidatas');
    }).catch(err => {
      session.busy = false;
      status(err && err.status ? plantnetErrorMessage(err.status, err.detail)
        : 'Sin conexión con Pl@ntNet: revisa tu internet e inténtalo de nuevo.');
    });
  };
  const onManualPhoto = input => {
    const f = input.files[0]; if (!f) return;
    session.paused = true; /* foto manual: el escaneo en directo se pausa */
    if (session.timer) clearTimeout(session.timer);
    readPhoto(f, src => {
      const prev = $('#id-preview', root);
      if (prev) prev.innerHTML = '<img class="identify-preview" src="' + src + '" alt="Tu foto">';
      status('Identificando tu foto…');
      plantnetIdentify(src, $('#id-organ', root).value).then(results => {
        stopLiveIdentify();
        status(results.length ? 'Candidatas para tu foto' : 'Sin candidatas claras en esta foto');
        showResults(results, src, 'Candidatas');
      }).catch(err => {
        status(err && err.status ? plantnetErrorMessage(err.status, err.detail)
          : 'Sin conexión con Pl@ntNet: revisa tu internet e inténtalo de nuevo.');
      });
    }, 1024);
  };
  $('#id-photo-cam', root).onchange = e => onManualPhoto(e.target);
  $('#id-photo-gal', root).onchange = e => onManualPhoto(e.target);
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(stream => {
        if (session.stopped) { stream.getTracks().forEach(t => t.stop()); return; }
        session.stream = stream;
        const v = $('#id-video', root);
        if (v) v.srcObject = stream;
        status('Buscando planta… Apunta a una hoja o flor.');
        schedule(900);
      })
      .catch(() => pauseWith('Sin permiso de cámara. Puedes identificar con una foto de la galería o el comparador visual de abajo.'));
  } else {
    pauseWith('Este dispositivo no ofrece cámara aquí. Identifica con una foto de la galería o el comparador visual.');
  }
}
/* Ronda guiada por estancias */
let ronda = null;
function openRonda() {
  const t = todayISO();
  const due = alive().filter(p => L.isDue(p, t));
  const rooms = {};
  due.forEach(p => { const r = p.location || 'Sin ubicación'; (rooms[r] = rooms[r] || []).push(p); });
  const queue = [];
  Object.keys(rooms).forEach(r => rooms[r].forEach(p => queue.push(p.id)));
  ronda = { queue, i: 0 };
  showRondaStep();
}
function showRondaStep() {
  if (!ronda || ronda.i >= ronda.queue.length) {
    ronda = null;
    openModal('<h2>' + icon('celebration') + ' Ronda terminada</h2><p>Todo hecho, estancia a estancia: riegos y polvos quitados. Kira aprueba la ronda. ' + icon('pets') + '</p>' +
      '<button class="btn block" onclick="document.querySelector(\'#modalRoot\').innerHTML=\'\'">Cerrar</button>');
    render(true);
    return;
  }
  const p = byId(ronda.queue[ronda.i]);
  const art = L.isArtificial(p);
  const root = openModal('<p class="muted small">Ronda guiada · ' + (ronda.i + 1) + ' de ' + ronda.queue.length +
    ' · ' + icon('place') + ' ' + esc(p.location || 'Sin ubicación') + '</p>' +
    '<div class="progress"><i style="width:' + Math.round(ronda.i / ronda.queue.length * 100) + '%"></i></div>' +
    '<div class="detail-img" data-ronda-img style="margin-top:12px">' + plantImg(p, L.phase(p, todayISO()), '', true) + '</div>' +
    '<h2>' + esc(p.name) + (art ? ' ' + artificialBadge(p) : '') + '</h2><p class="speech-text">«' + esc(plantSpeech(p)) + '»</p>' +
    '<p class="muted small">' + (art ? 'Quítale el polvo de las hojas con un paño suave.' : L.recommendedWaterMl(p) + ' ml recomendados') + '</p>' +
    '<button class="btn block hold-btn" data-ronda-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">' +
      (art ? icon('cleaning_services') + ' Polvo quitado, siguiente' : 'Regada, siguiente') + '</span></button>' +
    '<div class="actions"><button class="btn secondary" data-ronda-skip>Saltar</button>' +
    '<button class="btn secondary" data-ronda-end>Terminar ronda</button></div>');
  const rondaBtn = $('[data-ronda-water]', root);
  bindHold(rondaBtn, () => (art ? dustPlant : waterPlant)(p.id, rondaBtn, () => { ronda.i++; showRondaStep(); }),
    art ? 'Quitando el polvo…' : 'Regando…');
  $('[data-ronda-skip]', root).onclick = () => { ronda.i++; showRondaStep(); };
  $('[data-ronda-end]', root).onclick = () => { ronda = null; closeModal(); render(true); };
}
/* Modo rescate */
const RESCUE_STEPS = [
  'Toca la tierra: si está seca como una piedra, riega despacio en dos tandas para que absorba.',
  'Si está encharcada, no riegues: vacía el plato y deja que se airee un día.',
  'Retira hojas muertas o amarillas con tijera limpia; no arranques las verdes.',
  'Ponla en luz indirecta brillante, lejos de radiadores y corrientes.',
  'Nada de abono hasta que brote de nuevo: ahora solo agua y paciencia.',
  'Revisa el envés de las hojas por si hay plaga y limpia con paño húmedo.'
];
function openRescue(id) {
  const p = byId(id);
  if (!p || L.isArtificial(p)) { toast('Es artificial: no necesita rescate, solo quitarle el polvo.'); return; }
  let step = 0;
  const show = () => {
    const root = openModal('<h2>' + icon('support') + ' Modo rescate · ' + esc(p.name) + '</h2>' +
      '<div class="detail-img">' + plantImg(p, L.phase(p, todayISO()), '', true) + '</div>' +
      '<p class="muted small">Paso ' + (step + 1) + ' de ' + RESCUE_STEPS.length + '</p>' +
      '<p class="rescue-step">' + RESCUE_STEPS[step] + '</p>' +
      (step < RESCUE_STEPS.length - 1
        ? '<button class="btn block" id="rescue-next">Hecho, siguiente</button>'
        : '<button class="btn block" id="rescue-done">Rescate completado ' + icon('nature') + '</button>') +
      '<button class="btn secondary block" id="rescue-close" style="margin-top:10px">Cerrar</button>');
    const next = $('#rescue-next', root);
    if (next) next.onclick = () => { step++; show(); };
    const done = $('#rescue-done', root);
    if (done) done.onclick = () => {
      addEvent(p, 'rescate', 'Modo rescate completado');
      if (L.phase(p, todayISO()) !== 'sana') { p.lastWatered = todayISO(); p.simDays = 0; p.history.push({ date: todayISO() }); }
      saveState(); closeModal(); render(true);
      toast('' + p.name + ' en recuperación. Tú puedes.');
    };
    $('#rescue-close', root).onclick = closeModal;
  };
  show();
}
/* Diagnóstico guiado */
const DIAGNOSIS = [
  { id: 'amarillas', label: '' + icon('compost') + ' Hojas amarillas', advice: 'Suele ser exceso de agua o falta de luz. Deja secar la capa superior antes de regar y acércala a luz indirecta.' },
  { id: 'puntas', label: '' + icon('local_fire_department') + ' Puntas secas/marrones', advice: 'Ambiente seco o sales del agua. Pulveriza, aleja de radiadores y de vez en cuando riega con agua reposada o del acuario.' },
  { id: 'manchas', label: '' + icon('healing') + ' Manchas en hojas', advice: 'Puede ser hongo por mojar las hojas o sol directo. Riega la tierra, no la planta, y quita las hojas muy afectadas.' },
  { id: 'caidas', label: '' + icon('heart_broken') + ' Hojas caídas', advice: 'Sed o raíces ahogadas. Toca la tierra: si está seca, riega; si está empapada, espera y vacía el plato.' },
  { id: 'bichos', label: '' + icon('pest_control') + ' Bichitos / telarañas', advice: 'Aísla la planta, limpia hojas con paño y jabón potásico, y repite a la semana. Revisa las vecinas.' },
  { id: 'sin-crecer', label: '' + icon('hourglass_empty') + ' No crece', advice: 'Puede pedir abono, más luz o maceta mayor. En invierno es normal que descanse.' }
];
function openDiagnose(id) {
  const p = byId(id);
  if (!p || L.isArtificial(p)) { toast('Es artificial: sin diagnóstico, solo polvo en las hojas.'); return; }
  const root = openModal('<h2>' + icon('medical_services') + ' Diagnóstico · ' + esc(p.name) + '</h2>' +
    '<p class="muted small">¿Qué le ves? Te doy la causa más probable y qué hacer.</p>' +
    DIAGNOSIS.map(d => '<button class="btn secondary block diag-opt" data-diag="' + d.id + '">' + d.label + '</button>').join('') +
    '<div id="diag-result"></div>' +
    '<button class="btn secondary block" id="diag-close" style="margin-top:12px">Cerrar</button>');
  $('#diag-close', root).onclick = closeModal;
  $$('[data-diag]', root).forEach(b => b.onclick = () => {
    const d = DIAGNOSIS.find(x => x.id === b.dataset.diag);
    $('#diag-result').innerHTML = '<section class="card" style="margin-top:12px"><b>' + d.label + '</b><p>' + d.advice + '</p></section>';
    addEvent(p, 'diagnostico', 'Diagnóstico: ' + d.label.replace(/^\S+\s/, ''));
    saveState();
  });
}
/* Medidor de luz con la cámara */
function openLight(id) {
  const p = byId(id);
  if (!p || L.isArtificial(p)) { toast('Es artificial: la luz no le hace falta.'); return; }
  const sp = L.speciesInfo(p.species) || {};
  const root = openModal('<h2>' + icon('wb_sunny') + ' Medir luz · ' + esc(p.name) + '</h2>' +
    '<p class="muted small">Apunta la cámara hacia donde está la planta (sin tapar el objetivo) y mide. Es una estimación con la cámara, no un luxómetro profesional.</p>' +
    '<video id="light-video" autoplay playsinline muted style="width:100%;border-radius:16px;background:#000"></video>' +
    '<p id="light-result" class="muted small">Necesita ' + (LIGHT_LABEL[sp.light] || 'luz media') + '.</p>' +
    '<button class="btn block" id="light-measure">Medir ahora</button>' +
    '<button class="btn secondary block" id="light-close" style="margin-top:10px">Cerrar</button>');
  let stream = null;
  const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  $('#light-close', root).onclick = () => { stop(); closeModal(); };
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => { stream = s; const v = $('#light-video'); if (v) v.srcObject = s; })
      .catch(() => { const r = $('#light-result'); if (r) r.textContent = 'Sin permiso de cámara: valora a ojo si le da luz indirecta brillante.'; });
  }
  $('#light-measure', root).onclick = () => {
    const v = $('#light-video');
    if (!v || !v.videoWidth) { toast('La cámara aún no está lista'); return; }
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const ctx = c.getContext('2d'); ctx.drawImage(v, 0, 0, 64, 64);
    const data = ctx.getImageData(0, 0, 64, 64).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 16) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    const avg = sum / (data.length / 16);
    const level = avg < 70 ? 1 : avg < 150 ? 2 : 3;
    p.lightLevel = level;
    saveState(); stop();
    const ok = level >= (sp.light || 2);
    $('#light-result').innerHTML = 'Luz medida: nivel ' + level + '/3 (' + LIGHT_LABEL[level] + '). ' +
      (ok ? '' + icon('check_circle') + ' Le basta en este sitio.' : '' + icon('warning') + ' Le falta luz aquí: acércala a una ventana sin sol directo.');
    toast('Luz guardada en la ficha de ' + p.name);
  };
}
/* Etiqueta QR */
function openQR(id) {
  const p = byId(id);
  const root = openModal('<h2>' + icon('qr_code_2') + ' Etiqueta · ' + esc(p.name) + '</h2>' +
    '<div class="qr-label"><div class="qr-plant">' + plantImg(p, 'sana') + '</div>' +
    '<canvas id="qr-canvas" width="220" height="220"></canvas>' +
    '<b>' + esc(p.name) + '</b><small>' + esc((L.speciesInfo(p.species) || {}).name || '') + (L.isArtificial(p) && !L.isArtificialSpecies(p.species) ? ' · artificial' : '') + ' · ' + esc(p.location || '') + '</small>' +
    '<small>plantapp://planta/' + esc(p.id) + '</small></div>' +
    '<p class="muted small">Haz captura o imprime esta etiqueta y pégala en la maceta. Al escanear el QR, Plantapp abre esta ficha.</p>' +
    '<button class="btn secondary block" id="qr-close">Cerrar</button>');
  $('#qr-close', root).onclick = closeModal;
  const canvas = $('#qr-canvas', root);
  try {
    if (window.PlantQR && window.PlantQR.toCanvas) window.PlantQR.toCanvas(canvas, 'plantapp://planta/' + p.id, 220);
    else if (window.PlantQR && window.PlantQR.toDataURL) {
      const img = new Image(); img.src = window.PlantQR.toDataURL('plantapp://planta/' + p.id, 220);
      img.style.width = '220px'; canvas.replaceWith(img);
    } else canvas.outerHTML = '<p class="muted">QR no disponible en esta versión.</p>';
  } catch (e) { canvas.outerHTML = '<p class="muted">No se pudo generar el QR.</p>'; }
}
/* Ciudad para el clima */
function openWeatherCity() {
  const root = openModal('<h2>' + icon('wb_cloudy') + ' Ciudad para el clima</h2>' +
    '<div class="field"><label>Ciudad</label><input id="w-city" value="' + esc(state.settings.city) + '"></div>' +
    '<div class="field"><label>Latitud</label><input id="w-lat" type="number" step="0.0001" value="' + state.settings.lat + '"></div>' +
    '<div class="field"><label>Longitud</label><input id="w-lon" type="number" step="0.0001" value="' + state.settings.lon + '"></div>' +
    '<p class="muted small">Por defecto Salamanca. Si cambias de ciudad, ajusta también las coordenadas.</p>' +
    '<button class="btn block" id="w-save">Guardar</button>' +
    '<button class="btn secondary block" id="w-cancel" style="margin-top:10px">Cancelar</button>');
  $('#w-cancel', root).onclick = closeModal;
  $('#w-save', root).onclick = () => {
    state.settings.city = $('#w-city').value.trim() || 'Salamanca';
    state.settings.lat = parseFloat($('#w-lat').value) || 40.9701;
    state.settings.lon = parseFloat($('#w-lon').value) || -5.6635;
    saveState(); closeModal(); loadWeather(true); render(true);
  };
}
/* Fotos: reducir y guardar local */
function readPhoto(file, cb, maxSide) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = maxSide || 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function speak(p) {
  try {
    const u = new SpeechSynthesisUtterance(plantSpeech(p));
    u.lang = 'es-ES'; u.rate = 1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { toast(plantSpeech(p)); }
}

/* ---------- Eventos ---------- */
function bindHold(btn, fire, holdingLabel) {
  let timer = null, fired = false, holding = false;
  const fill = btn.querySelector('.hold-fill');
  const label = btn.querySelector('.hold-label');
  const originalLabel = label ? label.innerHTML : '';
  const reset = () => {
    holding = false;
    btn.classList.remove('holding');
    if (label) label.innerHTML = originalLabel;
    if (fill) { fill.style.transition = 'width .2s ease'; fill.style.width = '0'; }
  };
  const cancel = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!fired) reset();
  };
  btn.addEventListener('pointerdown', () => {
    if (btn.disabled || wateringBusy) return;
    fired = false; holding = true;
    btn.classList.add('holding');
    if (label) label.textContent = holdingLabel || 'Regando…';
    if (fill) {
      fill.style.transition = 'none'; fill.style.width = '0';
      void fill.offsetWidth;
      fill.style.transition = 'width .9s linear'; fill.style.width = '100%';
    }
    timer = setTimeout(() => {
      timer = null; fired = true;
      if (navigator.vibrate) navigator.vibrate(30);
      fire();
    }, 900);
  });
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (fired) { fired = false; reset(); return; } /* el click tras mantener no repite */
    if (!holding) fire(); /* toque simple o teclado */
    holding = false;
  });
}

/* Arrastrar para reordenar: orden manual fijo, nunca se mueve solo */
function bindDrag(app){
  const items=[...app.querySelectorAll('.plant-card[data-open], .task[data-task]')];
  items.forEach(el=>{
    let timer=null,dragging=false,startY=0,startX=0,parent=el.parentElement;
    el.addEventListener('pointerdown',e=>{
      if(e.target.closest('button') && e.target.closest('button')!==el) return;
      startX=e.clientX; startY=e.clientY;
      timer=setTimeout(()=>{
        dragging=true; el.classList.add('dragging');
        if(navigator.vibrate) navigator.vibrate(30);
        try{el.setPointerCapture(e.pointerId);}catch(_){}
      },350);
    });
    el.addEventListener('pointermove',e=>{
      if(!dragging){ if(Math.abs(e.clientX-startX)>10||Math.abs(e.clientY-startY)>10) clearTimeout(timer); return; }
      e.preventDefault();
      const sibs=[...parent.children].filter(x=>x!==el && (x.classList.contains('plant-card')||x.classList.contains('task')));
      for(const sib of sibs){
        const r=sib.getBoundingClientRect();
        if(e.clientY>r.top && e.clientY<r.bottom && e.clientX>r.left && e.clientX<r.right){
          const after=(e.clientY-r.top)>(r.height/2);
          parent.insertBefore(el, after? sib.nextSibling : sib);
          break;
        }
      }
    });
    const end=e=>{
      clearTimeout(timer);
      if(!dragging) return;
      dragging=false; el.classList.remove('dragging');
      el.dataset.justDragged='1'; setTimeout(()=>delete el.dataset.justDragged,400);
      const ids=[...parent.children].map(x=>x.dataset.open||x.dataset.task).filter(Boolean);
      const ordered=alive(); let idx=0;
      const pos=new Map(ids.map((id,i)=>[id,i]));
      ordered.forEach(p=>{ if(pos.has(p.id)) p.sortOrder=pos.get(p.id)*10; });
      /* plantas no visibles conservan hueco tras las visibles */
      let base=ids.length*10;
      ordered.forEach(p=>{ if(!pos.has(p.id) && p.sortOrder<base) p.sortOrder=base++; });
      saveState();
    };
    el.addEventListener('pointerup',end);
    el.addEventListener('pointercancel',end);
  });
}
function bind(app) {
  $$('[data-open]', app).forEach(el => el.onclick = () => { if(el.dataset.justDragged) return; navigate(view, el.dataset.open); });
  bindDrag(app);
  $$('[data-water]', app).forEach(el => bindHold(el, () => waterPlant(el.dataset.water, el)));
  $$('[data-dust]', app).forEach(el => bindHold(el, () => dustPlant(el.dataset.dust, el), 'Quitando el polvo…'));
  $$('[data-add]', app).forEach(el => el.onclick = () => openForm(null));
  $$('[data-task-done]', app).forEach(el => el.onclick = () => {
    const parts = el.dataset.taskDone.split(':'); completeTask(parts[0], parts[1]);
  });
  $$('[data-task-toggle]', app).forEach(el => el.onclick = () => {
    const parts = el.dataset.taskToggle.split(':');
    const p = byId(parts[0]);
    if (!p || L.isArtificial(p) || !p.tasks[parts[1]]) return;
    p.tasks[parts[1]].enabled = !p.tasks[parts[1]].enabled;
    if (p.tasks[parts[1]].enabled && !p.tasks[parts[1]].since) p.tasks[parts[1]].since = todayISO();
    saveState(); rescheduleNotifications(false); render(true);
  });
  const back = $('[data-back]', app);
  if (back) back.onclick = () => { if (!goBack()) navigate(view, null); };
  const edit = $('[data-edit]', app);
  if (edit) edit.onclick = () => openForm(byId(edit.dataset.edit));
  const del = $('[data-delete]', app);
  if (del) del.onclick = () => {
    const p = byId(del.dataset.delete);
    if (p && confirm('¿Borrar ' + p.name + ' del todo? Si solo ya no está, mejor guárdala en el jardín de recuerdos.')) {
      state.plants = state.plants.filter(x => x.id !== p.id);
      detailId = null; navHistory = [{ view, detailId: null }];
      saveState(); rescheduleNotifications(false); render();
      toast(p.name + ' borrada.');
    }
  };
  $$('[data-sim]', app).forEach(el => el.onclick = () => {
    const p = byId(detailId); if (!p) return;
    if (el.dataset.sim === 'reset') p.simDays = 0;
    else p.simDays = (p.simDays || 0) + parseInt(el.dataset.sim, 10);
    saveState(); render(true);
  });
  const rondaBtn = $('[data-ronda]', app);
  if (rondaBtn) rondaBtn.onclick = openRonda;
  $$('[data-speak]', app).forEach(el => el.onclick = () => speak(byId(el.dataset.speak)));
  const aq = $('[data-aquarium]', app);
  if (aq) aq.onclick = () => {
    state.settings.aquariumLastChange = todayISO();
    saveState(); render(true);
    toast(alive().some(x => !L.isArtificial(x)) ? 'Agua del acuario cambiada. A regar con ella.' : 'Agua del acuario cambiada.');
  };
  const wBtn = $('[data-weather]', app);
  if (wBtn) wBtn.onclick = () => loadWeather(true);
  const wc = $('[data-weather-city]', app);
  if (wc) wc.onclick = openWeatherCity;
  /* Plantas: buscar/filtrar/plano/identificar */
  const filtersToggle = $('[data-filters-toggle]', app);
  if (filtersToggle) filtersToggle.onclick = () => {
    filtersOpen = !filtersOpen;
    filtersToggle.setAttribute('aria-expanded', filtersOpen ? 'true' : 'false');
    const panel = $('#filtersPanel', app);
    if (panel) panel.hidden = !filtersOpen;
  };
  const search = $('#f-search', app);
  if (search) search.oninput = () => {
    filterText = search.value;
    const pos = search.selectionStart;
    render(true);
    const again = $('#f-search');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  };
  $$('[data-filter-phase]', app).forEach(el => el.onclick = () => { filterPhase = el.dataset.filterPhase; render(true); });
  $$('[data-filter-kind]', app).forEach(el => el.onclick = () => { filterKind = el.dataset.filterKind; render(true); });
  const locSel = $('#f-loc', app);
  if (locSel) locSel.onchange = () => { filterLoc = locSel.value; render(true); };
  $$('[data-mode]', app).forEach(el => el.onclick = () => { plantasMode = el.dataset.mode; render(true); });
  const idBtn = $('[data-identify]', app);
  if (idBtn) idBtn.onclick = () => openIdentify(null);
  /* Ficha */
  const rescue = $('[data-rescue]', app);
  if (rescue) rescue.onclick = () => openRescue(rescue.dataset.rescue);
  const diag = $('[data-diagnose]', app);
  if (diag) diag.onclick = () => openDiagnose(diag.dataset.diagnose);
  const light = $('[data-light]', app);
  if (light) light.onclick = () => openLight(light.dataset.light);
  const qr = $('[data-qr]', app);
  if (qr) qr.onclick = () => openQR(qr.dataset.qr);
  const cutting = $('[data-cutting]', app);
  if (cutting) cutting.onclick = () => {
    const mother = byId(cutting.dataset.cutting);
    if (!mother || L.isArtificial(mother)) { toast('De una artificial no salen esquejes.'); return; }
    openForm(null, { species: mother.species, name: 'Esqueje de ' + mother.name, freq: mother.freq,
      location: mother.location, motherId: mother.id, origin: 'Esqueje de ' + mother.name });
  };
  $$('[data-photo-real]', app).forEach(el => el.onchange = () => {
    const f = el.files[0]; if (!f) return;
    readPhoto(f, src => {
      const p = byId(el.dataset.photoReal);
      p.photo = src;
      p.photos.push({ date: todayISO(), src });
      saveState(); render(true); toast('Foto real guardada.');
    });
  });
  $$('[data-photo-diary]', app).forEach(el => el.onchange = () => {
    const f = el.files[0]; if (!f) return;
    readPhoto(f, src => {
      const p = byId(el.dataset.photoDiary);
      p.photos.push({ date: todayISO(), src });
      saveState(); render(true); toast('Foto añadida al diario.');
    });
  });
  const archive = $('[data-archive]', app);
  if (archive) archive.onclick = () => {
    const p = byId(archive.dataset.archive);
    const note = prompt('Un recuerdo para ' + p.name + ' (opcional):', p.memoryNote || '');
    if (note === null) return;
    p.archived = true; p.archivedAt = todayISO(); p.memoryNote = note;
    addEvent(p, 'nota', 'Guardada en el jardín de recuerdos');
    saveState(); navigate('jardin', null);
    toast('' + p.name + ' queda en tu jardín de recuerdos.');
  };
  $$('[data-restore]', app).forEach(el => el.onclick = () => {
    const p = byId(el.dataset.restore);
    p.archived = false; p.simDays = 0;
    if (L.isArtificial(p)) p.lastDusted = todayISO(); else p.lastWatered = todayISO();
    saveState(); render(true); toast('' + p.name + ' vuelve a tu jardín.');
  });
  /* Jardín: copia de seguridad y Kira */
  const exp = $('[data-export]', app);
  if (exp) exp.onclick = () => {
    const blob = new Blob([JSON.stringify(L.sanitizeExport(state), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plantapp-copia-' + todayISO() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Copia exportada.');
  };
  const imp = $('#importFile', app);
  if (imp) imp.onchange = () => {
    const f = imp.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.plants)) throw new Error('formato');
        if (!confirm('Importar ' + data.plants.length + ' plantas? Sustituirá los datos actuales.')) return;
        const keepKey = state.settings.plantnetKey || '';
        state = data;
        state.plants = state.plants.map(migratePlant);
        state.settings = Object.assign(defaultSettings(), state.settings || {});
        state.settings.plantnetKey = keepKey; /* la clave nunca viaja en copias */
        saveState(); rescheduleNotifications(false); render();
        toast('Copia importada.');
      } catch (e) { toast('Ese archivo no es una copia de Plantapp.'); }
    };
    reader.readAsText(f);
  };
  $$('[data-pot-color-set]', app).forEach(el => el.onclick = () => {
    const p = byId(detailId); if (!p) return;
    p.potColor = el.dataset.potColorSet;
    saveState();
    $$('[data-pot-color-set]', app).forEach(x => {
      x.classList.toggle('selected', x === el);
      x.setAttribute('aria-checked', x === el ? 'true' : 'false');
    });
    /* Recolorea al momento todas sus imágenes en pantalla, sin saltos */
    $$('img[data-plant-id="' + p.id + '"]').forEach(img => {
      img.dataset.potColor = p.potColor;
      hydrateOne(img);
    });
    toast('Tiesto de ' + p.name + ': ' + L.potColorById(p.potColor).name.toLowerCase() + '.');
  });
  const pnSave = $('[data-plantnet-save]', app);
  if (pnSave) pnSave.onclick = () => {
    setPlantnetKey($('#plantnet-key', app).value);
    render(true);
    toast(state.settings.plantnetKey ? 'Clave Pl@ntNet guardada solo en este móvil.' : 'Clave borrada.');
  };
  const pnInput = $('#plantnet-key', app);
  if (pnInput) pnInput.addEventListener('paste', () => setTimeout(() => { pnInput.value = L.cleanPlantnetKey(pnInput.value); }, 0));
  const pnTest = $('[data-plantnet-test]', app);
  if (pnTest) pnTest.onclick = () => {
    const inp = $('#plantnet-key', app);
    if (inp && inp.value.trim()) setPlantnetKey(inp.value);
    const st = $('#plantnet-status', app);
    if (st) st.textContent = 'Probando la clave con Pl@ntNet…';
    plantnetTestKey().then(res => { if (st) st.textContent = res.message; toast(res.message); });
  };
  const pnShow = $('[data-plantnet-show]', app);
  if (pnShow) pnShow.onclick = () => {
    const inp = $('#plantnet-key', app);
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    pnShow.innerHTML = icon(show ? 'visibility_off' : 'visibility');
  };
  const pnClear = $('[data-plantnet-clear]', app);
  if (pnClear) pnClear.onclick = () => {
    setPlantnetKey('');
    render(true);
    toast('Clave Pl@ntNet borrada de este móvil.');
  };
  const kira = $('[data-kira-toggle]', app);
  if (kira) kira.onclick = () => {
    state.settings.kiraMode = !state.settings.kiraMode;
    saveState(); render(true);
  };
}
$$('.bottom-nav button').forEach(b => b.onclick = () => navigate(b.dataset.nav, null));
try {
  const appPlugin = capPlugin('App');
  if (appPlugin) {
    appPlugin.addListener('backButton', () => { if (!goBack()) appPlugin.exitApp(); });
    appPlugin.addListener('appUrlOpen', data => {
      const m = /planta\/([\w-]+)/.exec((data && data.url) || '');
      if (m && byId(m[1])) navigate('plantas', m[1]);
    });
  }
} catch (e) { /* web */ }
let touchX = null, touchY = null, touchT = 0;
document.addEventListener('touchstart', e => {
  const t = e.changedTouches[0]; touchX = t.clientX; touchY = t.clientY; touchT = Date.now();
}, { passive: true });
document.addEventListener('touchend', e => {
  if (touchX === null || detailId) return;
  const modal = $('#modalRoot'); if (modal && modal.innerHTML) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchX, dy = t.clientY - touchY;
  touchX = null;
  if (Date.now() - touchT > 600 || Math.abs(dx) < 70 || Math.abs(dy) > 60) return;
  const i = TABS.indexOf(view);
  const next = dx < 0 ? i + 1 : i - 1;
  if (next >= 0 && next < TABS.length) navigate(TABS[next], null);
}, { passive: true });
render();
rescheduleNotifications(false);
updateWidget();
loadWeather(false);
