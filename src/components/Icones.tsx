import type { JSX } from '@solidjs/web';

/** Ícones em SVG inline (traço 2px, 24x24), herdam a cor do texto. */
function Icone(props: { children: JSX.Element; titulo?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden={props.titulo ? undefined : 'true'} role={props.titulo ? 'img' : undefined}>
      {props.titulo && <title>{props.titulo}</title>}
      {props.children}
    </svg>
  );
}

export const IconePainel = () => <Icone><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></Icone>;
export const IconeTcc = () => <Icone><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" /></Icone>;
export const IconeKanban = () => <Icone><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="10" rx="1.5" /><rect x="17" y="4" width="4" height="13" rx="1.5" /></Icone>;
export const IconeAluno = () => <Icone><path d="M22 10 12 5 2 10l10 5 10-5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></Icone>;
export const IconeProfessor = () => <Icone><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></Icone>;
export const IconeCurso = () => <Icone><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></Icone>;
export const IconeDepartamento = () => <Icone><path d="M3 21h18M5 21V8l7-5 7 5v13" /><path d="M9 21v-6h6v6" /></Icone>;
export const IconeUnidade = () => <Icone><path d="M3 10 12 4l9 6" /><path d="M5 10v9M19 10v9M9.5 10v9M14.5 10v9M3 21h18" /></Icone>;
export const IconeBusca = () => <Icone><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icone>;
export const IconeMais = () => <Icone><path d="M12 5v14M5 12h14" /></Icone>;
export const IconeEditar = () => <Icone><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Icone>;
export const IconeLixo = () => <Icone><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></Icone>;
export const IconeSol = () => <Icone><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Icone>;
export const IconeLua = () => <Icone><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Icone>;
export const IconeMenu = () => <Icone><path d="M3 6h18M3 12h18M3 18h18" /></Icone>;
export const IconeUpload = () => <Icone><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5M12 3v12" /></Icone>;
export const IconeDownload = () => <Icone><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></Icone>;
export const IconePdf = () => <Icone><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></Icone>;
export const IconeVazio = () => <Icone><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3M8 11h6" /></Icone>;
export const IconeCheck = () => <Icone><path d="M20 6 9 17l-5-5" /></Icone>;
export const IconeGrafico = () => <Icone><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></Icone>;
export const IconeX = () => <Icone><path d="M18 6 6 18M6 6l12 12" /></Icone>;
export const IconeVoltar = () => <Icone><path d="m15 18-6-6 6-6" /></Icone>;
export const IconeSeta = (props: { para: 'cima' | 'baixo' | 'ambos' }) => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
    {props.para !== 'baixo' && <path d="m7 10 5-5 5 5" opacity={props.para === 'ambos' ? 0.35 : 1} />}
    {props.para !== 'cima' && <path d="m7 14 5 5 5-5" opacity={props.para === 'ambos' ? 0.35 : 1} />}
  </svg>
);
export const IconeEtiqueta = () => <Icone><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1" /></Icone>;

export const IconeStatus = (props: { status: string }) => (
  <Icone>
    <circle cx="12" cy="12" r="9" />
    {props.status === '0' && <circle cx="12" cy="12" r="3.5" fill="currentColor" />}
    {props.status === '1' && <path d="M12 16V8M8.5 11.5 12 8l3.5 3.5" />}
    {props.status === '2' && <path d="m8 12.5 2.8 2.8L16.5 9.5" />}
    {props.status === '3' && <path d="m9 9 6 6M15 9l-6 6" />}
  </Icone>
);
export const IconeChevron = () => <Icone><path d="m9 6 6 6-6 6" /></Icone>;
