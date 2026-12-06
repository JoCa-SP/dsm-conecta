import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  criarEvento,
  listarEventosDisponiveis,
} from '../../api/endpoints';

function formatarData(valor) {
  return new Date(valor).toLocaleString('pt-BR');
}

function obterDetalheErro(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  return 'Não foi possível concluir a operação. Tente novamente.';
}

function EventosAdmin() {
  const qrContainer = useRef(null);
  const [eventos, setEventos] = useState([]);
  const [eventoCriado, setEventoCriado] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erroLista, setErroLista] = useState('');
  const [erroFormulario, setErroFormulario] = useState('');

  useEffect(() => {
    let ativo = true;
    listarEventosDisponiveis()
      .then(({ data }) => {
        if (ativo) setEventos(data);
      })
      .catch((error) => {
        if (ativo) setErroLista(obterDetalheErro(error));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErroFormulario('');
    setEventoCriado(null);

    if (!inicio || !fim || new Date(fim) <= new Date(inicio)) {
      setErroFormulario('O encerramento deve ser posterior ao início.');
      return;
    }

    if ((latitude === '') !== (longitude === '')) {
      setErroFormulario('Informe latitude e longitude juntas ou deixe ambas vazias.');
      return;
    }

    setEnviando(true);
    try {
      const dados = {
        titulo: titulo.trim(),
        inicio: new Date(inicio).toISOString(),
        fim: new Date(fim).toISOString(),
      };
      if (latitude !== '' && longitude !== '') {
        dados.latitude = Number(latitude);
        dados.longitude = Number(longitude);
      }

      const { data } = await criarEvento(dados);
      if (!data?.qr_token) {
        throw new Error('A API não retornou o token QR do evento.');
      }
      setEventoCriado(data);
      setEventos((atuais) => [
        data,
        ...atuais.filter((item) => item.id !== data.id),
      ]);
      setTitulo('');
      setInicio('');
      setFim('');
      setLatitude('');
      setLongitude('');
    } catch (error) {
      setErroFormulario(
        error.response ? obterDetalheErro(error) : error.message,
      );
    } finally {
      setEnviando(false);
    }
  };

  const baixarQrCode = () => {
    const svg = qrContainer.current?.querySelector('svg');
    if (!svg || !eventoCriado) return;

    const conteudo = new XMLSerializer().serializeToString(svg);
    const arquivo = new Blob([conteudo], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qr-evento-${eventoCriado.id}.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="admin-eventos">
      <Link to="/admin" className="admin-eventos-voltar">
        Voltar ao painel
      </Link>
      <h1>Gerenciar eventos</h1>
      <p>Cadastre um evento e baixe o QR Code para validar as presenças.</p>

      <form className="admin-eventos-form" onSubmit={handleSubmit}>
        <label htmlFor="evento-titulo">Nome do evento</label>
        <input
          id="evento-titulo"
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          maxLength={200}
          required
        />

        <div className="admin-eventos-datas">
          <div>
            <label htmlFor="evento-inicio">Início</label>
            <input
              id="evento-inicio"
              type="datetime-local"
              value={inicio}
              onChange={(event) => setInicio(event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="evento-fim">Encerramento</label>
            <input
              id="evento-fim"
              type="datetime-local"
              value={fim}
              onChange={(event) => setFim(event.target.value)}
              required
            />
          </div>
        </div>

        <fieldset>
          <legend>Localização (opcional)</legend>
          <p>Defina as coordenadas para limitar a validação por proximidade a 150 m.</p>
          <div className="admin-eventos-datas">
            <div>
              <label htmlFor="evento-latitude">Latitude</label>
              <input
                id="evento-latitude"
                type="number"
                min="-90"
                max="90"
                step="any"
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="evento-longitude">Longitude</label>
              <input
                id="evento-longitude"
                type="number"
                min="-180"
                max="180"
                step="any"
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Criando evento...' : 'Criar evento e gerar QR'}
        </button>
        {erroFormulario && (
          <p className="mensagem erro" role="alert">{erroFormulario}</p>
        )}
      </form>

      {eventoCriado && (
        <section className="evento-qr-gerado" aria-labelledby="qr-evento-titulo">
          <h2 id="qr-evento-titulo">QR Code de {eventoCriado.titulo}</h2>
          <div
            className="evento-qr-imagem"
            ref={qrContainer}
            role="img"
            aria-label={`QR Code de presença: ${eventoCriado.titulo}`}
          >
            <QRCodeSVG
              value={`dsmconecta:event:${eventoCriado.qr_token}`}
              size={256}
              level="M"
              aria-hidden="true"
            />
          </div>
          <p>Este QR Code contém o token privado do evento. Compartilhe apenas com os participantes.</p>
          <button type="button" onClick={baixarQrCode}>
            Baixar QR Code (SVG)
          </button>
        </section>
      )}

      <section className="admin-eventos-lista" aria-labelledby="eventos-lista-titulo">
        <h2 id="eventos-lista-titulo">Eventos próximos e em andamento</h2>
        {carregando && <p>Carregando eventos...</p>}
        {erroLista && <p className="mensagem erro" role="alert">{erroLista}</p>}
        {!carregando && !erroLista && eventos.length === 0 && (
          <p>Nenhum evento próximo ou em andamento.</p>
        )}
        {eventos.map((evento) => (
          <article className="admin-evento-item" key={evento.id}>
            <h3>{evento.titulo}</h3>
            <p>Início: {formatarData(evento.inicio)}</p>
            <p>Encerramento: {formatarData(evento.fim)}</p>
          </article>
        ))}
      </section>
    </section>
  );
}

export default EventosAdmin;
