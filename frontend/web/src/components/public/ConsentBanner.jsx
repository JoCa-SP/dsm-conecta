import { usePrivacy } from '../../context/PrivacyStateContext';

function ConsentBanner() {
  const {
    consent,
    acceptConsent,
    revokeConsent,
    updating,
    error,
  } = usePrivacy();

  if (consent) {
    return (
      <>
        <button
          type="button"
          className="privacy-revoke"
          onClick={revokeConsent}
          disabled={updating}
        >
          {updating ? 'Revogando...' : 'Revogar consentimento'}
        </button>
        {error && (
          <p className="privacy-action-error" role="alert">
            {error}
          </p>
        )}
      </>
    );
  }

  return (
    <aside className="consent-banner" role="dialog" aria-modal="true">
      <div>
        <strong>Privacidade e telemetria</strong>
        <p>
          Podemos registrar interações usando um identificador aleatório e sem
          vinculação a dados pessoais. Você pode consultar ou excluir esses dados.
        </p>
      </div>
      {error && (
        <p className="privacy-action-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" onClick={acceptConsent} disabled={updating}>
        {updating ? 'Salvando...' : 'Aceitar e continuar'}
      </button>
    </aside>
  );
}

export default ConsentBanner;
