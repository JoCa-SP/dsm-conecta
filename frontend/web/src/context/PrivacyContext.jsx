import { useState } from 'react';
import {
  registrarConsentimento,
  excluirDadosSessao,
} from '../api/endpoints';
import { PrivacyContext } from './PrivacyStateContext';

const SESSION_KEY = 'dsm_session_id';
const CONSENT_KEY = 'dsm_consentimento';

function createSessionId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `sessao-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function PrivacyProvider({ children }) {
  const [sessionId, setSessionId] = useState(() => {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const created = createSessionId();
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  });
  const [consent, setConsent] = useState(
    () => window.localStorage.getItem(CONSENT_KEY) === 'true',
  );
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const acceptConsent = async () => {
    setError('');
    setUpdating(true);
    try {
      await registrarConsentimento({
        session_id: sessionId,
        consentimento: true,
      });
      window.localStorage.setItem(CONSENT_KEY, 'true');
      setConsent(true);
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(
        typeof detail === 'string' && detail
          || 'Não foi possível registrar o consentimento. Verifique a conexão com a API e tente novamente.',
      );
    } finally {
      setUpdating(false);
    }
  };

  const revokeConsent = async () => {
    setError('');
    setUpdating(true);
    try {
      await excluirDadosSessao(sessionId);
      window.localStorage.removeItem(CONSENT_KEY);
      window.localStorage.removeItem(SESSION_KEY);
      const replacement = createSessionId();
      window.localStorage.setItem(SESSION_KEY, replacement);
      setSessionId(replacement);
      setConsent(false);
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(
        typeof detail === 'string' && detail
          || 'Não foi possível revogar o consentimento. Verifique a conexão com a API e tente novamente.',
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <PrivacyContext.Provider
      value={{
        sessionId,
        consent,
        acceptConsent,
        revokeConsent,
        updating,
        error,
      }}
    >
      {children}
    </PrivacyContext.Provider>
  );
}
