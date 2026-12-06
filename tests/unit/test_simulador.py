import runpy
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest


SIMULATOR_PATH = Path(__file__).resolve().parents[2] / "iot-simulator" / "simulador.py"


def test_simulator_configures_broker_credentials(monkeypatch):
    simulator = runpy.run_path(str(SIMULATOR_PATH), run_name="simulator_test")
    namespace = simulator["build_client"].__globals__
    client = MagicMock()
    monkeypatch.setitem(namespace, "MQTT_USER", "dsm-conecta")
    monkeypatch.setitem(namespace, "MQTT_PASS", "test-password")

    with patch.object(namespace["mqtt"], "Client", return_value=client):
        namespace["build_client"]()

    client.username_pw_set.assert_called_once_with("dsm-conecta", "test-password")


def test_simulator_rejects_partial_broker_credentials(monkeypatch):
    simulator = runpy.run_path(str(SIMULATOR_PATH), run_name="simulator_test")
    namespace = simulator["build_client"].__globals__
    monkeypatch.setitem(namespace, "MQTT_USER", "dsm-conecta")
    monkeypatch.setitem(namespace, "MQTT_PASS", "")

    with pytest.raises(ValueError, match="MQTT_USER e MQTT_PASS"):
        namespace["build_client"]()
