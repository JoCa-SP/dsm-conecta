# Relatório do Ensaio de Carga – DSM Conecta

> **Status: histórico, não validado para a API atual.** O script e o fluxo de
> presença mudaram desde este ensaio. Execute novamente o teste antes de usar
> estes números como evidência de desempenho.

**Data:** 01/09/2026  
**Ferramenta:** k6  
**Objetivo:** Avaliar a escalabilidade e o desempenho do sistema sob carga simulada de 100 usuários simultâneos.

## Cenário de teste
- **Duração:** 4 minutos e 30 segundos.
- **Usuários virtuais:** 1 → 100 (rampa de crescimento).
- **Requisições por usuário:** 2 (GET `/metrics/geral` + POST `/presenca/registrar`).
- **Total de iterações:** 13.017.

## Resultados

| Métrica | Valor |
| :--- | :--- |
| Requisições totais | 26.034 |
| Taxa de sucesso dos checks | 95,51% |
| Taxa de erro (HTTP) | 6,72% |
| Latência média | 52,19 ms |
| Latência p(95) | 120,64 ms |
| Latência máxima | 1,05 s |

### Análise dos thresholds

- ✅ `http_req_duration`: p(95) = 120,64 ms **(dentro do limite de 500 ms)**.
- ❌ `http_req_failed`: taxa de erro = 6,72% **(acima do limite de 1%)**.

### Observações
- As falhas ocorreram principalmente nas requisições POST `/presenca/registrar`, possivelmente devido a:
  - Concorrência no banco de dados (duplicidade de chave ou timeout).
  - Validação do campo `metodo` ou `evento_id` inexistente.
- A latência manteve-se dentro do esperado mesmo com 100 VUs simultâneos.
- O script usado neste ensaio envia `evento_id` e espera HTTP 200 para presença.
  A API atual exige consentimento e `evento_token`, e retorna HTTP 201; portanto,
  este ensaio não mede corretamente o fluxo atual.

## Conclusão
O p(95) histórico ficou abaixo do limite definido, mas a taxa de erro excedeu o
threshold de 1%. Como o payload usado também diverge do contrato atual, não é
possível concluir a partir deste relatório que a versão atual atende ao cenário
de carga.

---

**Próximos passos:** Reexecutar `load-test.js` com um evento ativo, `EVENTO_TOKEN`
e uma base de teste, depois substituir este relatório pelos resultados válidos.