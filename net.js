// Kleine Verbindungsschicht: öffentlicher MQTT-Broker über WebSocket.
// Host und Gäste müssen denselben Broker und denselben Raum nutzen.
const NET = (() => {
  const P = new URLSearchParams(location.search);
  const BROKERS = {
    hivemq: 'wss://broker.hivemq.com:8884/mqtt',
    emqx: 'wss://broker.emqx.io:8084/mqtt',
  };
  const brokerKey = P.get('b') || 'hivemq';
  const url = P.get('broker') || BROKERS[brokerKey] || BROKERS.hivemq;
  const room = (P.get('r') || 'ash30-k7q2xm').replace(/[^a-z0-9-]/gi, '');
  const base = 'ash30quiz/' + room + '/';
  let client = null;
  const handlers = {};

  function connect(onStatus) {
    client = mqtt.connect(url, {
      clientId: 'a30_' + Math.random().toString(36).slice(2, 10),
      keepalive: 30, reconnectPeriod: 1500, connectTimeout: 8000, clean: true,
    });
    client.on('connect', () => {
      client.subscribe(Object.keys(handlers).map(t => base + t), {qos: 1});
      onStatus && onStatus(true);
    });
    client.on('reconnect', () => onStatus && onStatus(false));
    client.on('offline', () => onStatus && onStatus(false));
    client.on('close', () => onStatus && onStatus(false));
    client.on('message', (topic, payload, packet) => {
      const t = topic.slice(base.length);
      let data; try { data = JSON.parse(payload.toString()); } catch (e) { return; }
      handlers[t] && handlers[t](data, packet);
    });
  }
  function on(topic, fn) { handlers[topic] = fn; }
  function send(topic, data, retain) {
    if (!client) return;
    client.publish(base + topic, JSON.stringify(data), {qos: 1, retain: !!retain});
  }
  return {connect, on, send, room, brokerKey, url};
})();
