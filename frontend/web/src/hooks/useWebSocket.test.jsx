import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useWebSocket } from './useWebSocket';

class MockWebSocket {
  static instances = [];

  constructor(url) {
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  close() {
    this.onclose?.();
  }
}

function ConnectionStatus() {
  const { isConnected } = useWebSocket('wss://api.example.test/ws');
  return <span>{isConnected ? 'connected' : 'disconnected'}</span>;
}

describe('useWebSocket', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    MockWebSocket.instances = [];
  });

  it('reconnects after the server closes the connection and stops on unmount', () => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', MockWebSocket);
    const { unmount } = render(<ConnectionStatus />);

    expect(MockWebSocket.instances).toHaveLength(1);
    act(() => MockWebSocket.instances[0].onclose());
    expect(screen.getByText('disconnected')).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    expect(MockWebSocket.instances).toHaveLength(2);

    unmount();
    act(() => vi.advanceTimersByTime(3000));
    expect(MockWebSocket.instances).toHaveLength(2);
  });
});
