import http from 'k6/http';
import { check, fail, sleep } from 'k6';

const API_BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8000/api/v1';

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // sobe para 20 usuários
    { duration: '1m', target: 50 },    // sobe para 50
    { duration: '2m', target: 100 },   // sobe para 100
    { duration: '1m', target: 0 },     // desce
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% das requisições < 500ms
    http_req_failed: ['rate<0.01'],   // menos de 1% de falhas
  },
};

export function setup() {
  const eventoToken = __ENV.EVENTO_TOKEN;
  if (!eventoToken) {
    fail('Defina EVENTO_TOKEN com o token de um evento ativo antes do teste.');
  }
  return { eventoToken };
}

export default function ({ eventoToken }) {
  const sessionId = `k6-${__VU}-${__ITER}-${Date.now()}`;
  const metricas = http.get(`${API_BASE_URL}/metrics/geral`);
  check(metricas, {
    'métricas respondem com 200': (response) => response.status === 200,
    'métricas respondem em menos de 500ms': (response) =>
      response.timings.duration < 500,
  });

  const consentimento = http.post(
    `${API_BASE_URL}/privacidade/consentimento`,
    JSON.stringify({ session_id: sessionId, consentimento: true }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  const consentimentoOk = check(consentimento, {
    'consentimento registrado com 200': (response) => response.status === 200,
  });
  if (!consentimentoOk) return;

  const presenca = http.post(
    `${API_BASE_URL}/presenca/registrar`,
    JSON.stringify({
      evento_token: eventoToken,
      metodo: 'qr',
      session_id: sessionId,
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(presenca, {
    'presença registrada com 201': (response) => response.status === 201,
  });

  sleep(1);
}