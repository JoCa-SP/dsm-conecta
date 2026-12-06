import { useState } from 'react';
import { getWebSocketUrl } from '../../api/client';
import { useWebSocket } from '../../hooks/useWebSocket';
import { createDemoSensorReadings } from './demoSensorReadings';

function Dashboard() {
  const [leituras] = useState(() => createDemoSensorReadings());
  const { isConnected } = useWebSocket(getWebSocketUrl());

  return (
    <div className="dashboard">
      <h1>📊 Painel Administrativo</h1>
      <div className="status-ws" role="status">
        WebSocket: {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
      </div>
      <section className="sensores" aria-labelledby="leituras-heading">
        <h2 id="leituras-heading">📡 Últimas leituras dos sensores</h2>
        {leituras.map((leitura) => (
          <div className="sensor-item" key={leitura.id}>
            <span>{leitura.sensorId}</span>
            <span>Contagem: {leitura.count}</span>
            <time dateTime={leitura.timestamp}>
              {new Date(leitura.timestamp).toLocaleString('pt-BR')}
            </time>
          </div>
        ))}
      </section>
    </div>
  );
}

export default Dashboard;
