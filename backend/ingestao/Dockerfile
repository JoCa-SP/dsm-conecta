FROM python:3.10-slim
WORKDIR /app
COPY backend/ingestao/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ingestao/ingestor.py .
COPY docs/contratos/mqtt-schemas/ ./docs/contratos/mqtt-schemas/
CMD ["python", "ingestor.py"]