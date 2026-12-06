FROM python:3.10-slim
WORKDIR /app
COPY iot-simulator/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY iot-simulator/simulador.py .
CMD ["python", "simulador.py"]
