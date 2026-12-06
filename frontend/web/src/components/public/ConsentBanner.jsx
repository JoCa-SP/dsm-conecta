import { useState } from 'react';

function ConsentBanner() {
  const [accepted, setAccepted] = useState(false);

  if (accepted) {
    return (
      <p className="privacy-accepted" role="status">
        Aviso de privacidade aceito.
      </p>
    );
  }

  return (
    <aside className="consent-banner" role="dialog" aria-modal="true">
      <div>
        <strong>Privacidade e telemetria</strong>
        <p>
          Podemos registrar interações usando um identificador aleatório e sem vinculação a dados pessoais.
          Você pode consultar ou excluir esses dados.
        </p>
      </div>
      <button type="button" onClick={() => setAccepted(true)}>
        Aceitar e continuar
      </button>
    </aside>
  );
}

export default ConsentBanner;
