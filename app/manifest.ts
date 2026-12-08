import type { MetadataRoute } from 'next';

// Permite instalar o MedControl na tela inicial do celular, abrindo em tela cheia
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MedControl',
    short_name: 'MedControl',
    description: 'Controle seus medicamentos e receba avisos antes que acabem.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f6f1e7',
    theme_color: '#2b3f14',
    icons: [
      { src: '/icones/icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
