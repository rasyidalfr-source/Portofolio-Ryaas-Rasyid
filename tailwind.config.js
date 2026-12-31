// Konfigurasi tema Tailwind CSS (warna & tipografi)
if (typeof tailwind !== 'undefined') tailwind.config = {
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F0',
        'ivory-dark': '#F2EDE3',
        navy: '#132A23',
        'navy-light': '#1D3B31',
        orange: '#D96B27',
        'orange-hover': '#B8561B',
        sage: '#4A5D56',
        'sage-light': '#CBE3D8',
        acid: '#F2B84B',
        borderline: '#D4CEC0',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
};
