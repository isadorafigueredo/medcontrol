'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

/**
 * Compartilha um texto com amigos. No celular abre o menu de compartilhamento
 * do sistema (WhatsApp, Telegram, SMS...); no computador abre o WhatsApp.
 */
export function BotaoCompartilhar({
  texto,
  rotulo = 'Compartilhar',
  className = 'btn-secundario',
}: {
  texto: string;
  rotulo?: string;
  className?: string;
}) {
  const [copiado, setCopiado] = useState(false);

  async function compartilhar() {
    const celular = typeof navigator !== 'undefined' && /Android|iPhone|iPad/i.test(navigator.userAgent);
    if (celular && navigator.share) {
      try {
        await navigator.share({ text: texto });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return; // pessoa cancelou
      }
    }
    // Sem 'noopener' no window.open: com ele o navegador sempre devolve null e o app achava que a janela foi bloqueada
    const janela = window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank');
    if (janela) janela.opener = null;
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 3000);
    }
  }

  return (
    <button type="button" onClick={compartilhar} className={className}>
      {copiado ? <Check className="h-5 w-5" aria-hidden /> : <Share2 className="h-5 w-5" aria-hidden />}
      {copiado ? 'Mensagem copiada' : rotulo}
    </button>
  );
}
