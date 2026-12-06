export function createDemoSensorReadings(now = new Date(), random = Math.random) {
  return [0, 5, 12].map((minutesAgo, index) => {
    const timestamp = new Date(now.getTime() - minutesAgo * 60_000);
    return {
      id: `demo-${index + 1}`,
      sensorId: `Sensor demonstrativo ${index + 1}`,
      count: 10 + Math.floor(random() * 31),
      timestamp: timestamp.toISOString(),
    };
  });
}
