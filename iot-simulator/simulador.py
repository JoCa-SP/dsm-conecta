import json
import os
import random
import time
from datetime import datetime, timezone

import paho.mqtt.client as mqtt

BROKER_HOST = os.getenv("MQTT_HOST", "localhost")
BROKER_PORT = int(os.getenv("MQTT_PORT", 1883))
MQTT_USER = os.getenv("MQTT_USER", "")
MQTT_PASS = os.getenv("MQTT_PASS", "")
INTERVAL_SECONDS = float(os.getenv("SIMULATOR_INTERVAL_SECONDS", 5))
TOPICO_CONTAGEM = "dsm/prod/totem/sensor/contagem"
TOPICO_STATUS = "dsm/prod/totem/status"


def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print("✅ Conectado ao broker MQTT")
        client.publish(TOPICO_STATUS, "online", qos=1, retain=True)
    else:
        print(f"❌ Falha na conexão, código: {reason_code}")


def on_disconnect(client, userdata, disconnect_flags, reason_code, properties):
    print("⚠️ Desconectado do broker")


def build_client():
    if bool(MQTT_USER) != bool(MQTT_PASS):
        raise ValueError("MQTT_USER e MQTT_PASS devem ser configurados juntos")

    client = mqtt.Client(callback_api_version=mqtt.CallbackAPIVersion.VERSION2)
    if MQTT_USER:
        client.username_pw_set(MQTT_USER, MQTT_PASS)
    client.on_connect = on_connect
    client.on_disconnect = on_disconnect
    client.will_set(TOPICO_STATUS, "offline", qos=1, retain=True)
    return client


def main():
    if INTERVAL_SECONDS <= 0:
        raise ValueError("SIMULATOR_INTERVAL_SECONDS deve ser maior que zero")

    client = build_client()
    client.connect(BROKER_HOST, BROKER_PORT, 60)
    client.loop_start()

    contador = 0
    try:
        while True:
            contador += random.randint(1, 5)
            payload = {
                "sensor_id": "totem-01",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "contagem": contador
            }
            client.publish(TOPICO_CONTAGEM, json.dumps(payload), qos=1)
            print(f"📤 Publicado: {payload}")
            time.sleep(INTERVAL_SECONDS)
    except KeyboardInterrupt:
        print("⏹️ Encerrando simulador...")
    finally:
        client.publish(TOPICO_STATUS, "offline", qos=1, retain=True).wait_for_publish(
            timeout=2
        )
        client.disconnect()
        client.loop_stop()


if __name__ == "__main__":
    main()
