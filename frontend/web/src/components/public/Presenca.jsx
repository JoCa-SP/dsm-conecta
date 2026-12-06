import { useEffect, useState } from 'react';
import { registrarPresenca } from '../../api/endpoints';
import { usePrivacy } from '../../context/PrivacyStateContext';
import { parseEventQr } from './eventQr';

function Presenca() {
  const [codigo, setCodigo] = useState('');
  const [metodo, setMetodo] = useState('qr');
  const [mensagem, setMensagem] = useState('');
  const [scanning, setScanning] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const { consent, sessionId } = usePrivacy();

  useEffect(() => {
    if (!scanning) return undefined;

    let active = true;
    let scanner;
    import('html5-qrcode')
      .then(({ Html5QrcodeScanner }) => {
        if (!active) return;
        scanner = new Html5QrcodeScanner(
          'qr-reader',
          { fps: 10, qrbox: { width: 240, height: 240 } },
          false,
        );
        scanner.render((decodedText) => {
          try {
            setCodigo(parseEventQr(decodedText));
            setMensagem('QR Code reconhecido. Confirme para registrar presença.');
            setScanning(false);
          } catch (error) {
            setMensagem(error.message);
          }
        }, () => {});
      })
      .catch((error) => {
        console.error('Não foi possível iniciar o leitor de QR:', error);
        setMensagem('Não foi possível iniciar a câmera neste dispositivo.');
        setScanning(false);
      });

    return () => {
      active = false;
      if (scanner) {
        scanner.clear().catch((error) => {
          console.error('Não foi possível encerrar o leitor de QR:', error);
        });
      }
    };
  }, [scanning]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagem('');
    if (!consent) {
      setMensagem('Aceite o consentimento antes de registrar presença.');
      return;
    }

    let payload;
    try {
      payload = {
        evento_token: parseEventQr(codigo),
        metodo,
        session_id: sessionId,
      };
    } catch (error) {
      setMensagem(error.message);
      return;
    }

    if (metodo === 'geolocalizacao') {
      if (!navigator.geolocation) {
        setMensagem('Este dispositivo não oferece suporte à localização.');
        return;
      }
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
          });
        });
        payload.latitude = position.coords.latitude;
        payload.longitude = position.coords.longitude;
      } catch (error) {
        setMensagem(
          error.code === 1
            ? 'Autorize o acesso à localização para continuar.'
            : 'Não foi possível obter a localização. Tente novamente.',
        );
        return;
      }
    }

    setEnviando(true);
    try {
      await registrarPresenca(payload);
      setMensagem('Presença registrada com sucesso!');
      setCodigo('');
    } catch (error) {
      setMensagem(
        error.response?.data?.detail || 'Erro ao registrar presença. Tente novamente.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="presenca">
      <h1>Registro de Presença</h1>
      <p>Leia o QR Code oficial do evento ou informe o token recebido.</p>

      <label htmlFor="metodo-presenca">Forma de validação</label>
      <select
        id="metodo-presenca"
        value={metodo}
        onChange={(event) => setMetodo(event.target.value)}
      >
        <option value="qr">QR Code</option>
        <option value="geolocalizacao">Proximidade por localização</option>
      </select>

      {metodo === 'qr' && (
        <>
          <button type="button" onClick={() => setScanning((active) => !active)}>
            {scanning ? 'Fechar leitor' : 'Ler QR Code com a câmera'}
          </button>
          {scanning && <div id="qr-reader" aria-label="Leitor de QR Code" />}
        </>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="codigo-evento">Token do QR Code</label>
        <input
          id="codigo-evento"
          type="text"
          placeholder="Token ou conteúdo do QR Code"
          value={codigo}
          onChange={(event) => setCodigo(event.target.value)}
          required
        />
        <button type="submit" disabled={enviando}>
          {enviando ? 'Registrando...' : 'Registrar presença'}
        </button>
      </form>

      {mensagem && <p className="mensagem" role="status">{mensagem}</p>}
    </div>
  );
}

export default Presenca;
