import { useEffect, useState } from 'react';
import { getEventos } from '../../api/endpoints';

const EVENTOS_EXEMPLO = [
  { id: 1, titulo: 'Fatec Portas Abertas', data: '2026-09-15', descricao: 'Visita guiada para alunos do ensino médio.' },
  { id: 2, titulo: 'Hackathon DSM', data: '2026-10-20', descricao: 'Maratona de programação com premiação para os melhores projetos.' },
  { id: 3, titulo: 'Processo Seletivo 2027', data: '2026-11-10', descricao: 'Início das inscrições para o vestibular.' },
  { id: 4, titulo: 'Tech Talk: IA e Futuro', data: '2026-12-05', descricao: 'Palestra com especialistas em Inteligência Artificial.' },
];

function formatEventDate(value) {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return date.toLocaleDateString('pt-BR');
}

function Agenda() {
  const [eventos, setEventos] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [usingExamples, setUsingExamples] = useState(false);

  useEffect(() => {
    getEventos()
      .then((res) => {
        if (!Array.isArray(res.data)) {
          throw new TypeError('Resposta inesperada ao carregar eventos');
        }
        if (res.data.length === 0) {
          setEventos(EVENTOS_EXEMPLO);
          setUsingExamples(true);
          return;
        }
        setEventos(res.data);
      })
      .catch(() => {
        setLoadError(true);
        setUsingExamples(true);
        setEventos(EVENTOS_EXEMPLO);
      });
  }, []);

  return (
    <div className="agenda">
      <h1>📅 Agenda de Eventos</h1>
      <p>Fique por dentro dos eventos, prazos e etapas do processo seletivo.</p>

      {eventos.map((ev) => (
        <div key={ev.id} className="evento-card">
          <h3>{ev.titulo}</h3>
          <p>
            <strong>Data:</strong>{' '}
            {formatEventDate(ev.data_criacao || ev.data)}
          </p>
          <p>{ev.corpo || ev.descricao}</p>
        </div>
      ))}
    </div>
  );
}

export default Agenda;