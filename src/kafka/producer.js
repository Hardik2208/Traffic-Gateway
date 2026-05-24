const { Kafka, logLevel } = require('kafkajs');

const {
  KAFKA_BROKER,
  SERVICE_NAME,
  NODE_ENV
} = require('../config/env');

// ---------------------------------------------
// ENV VALIDATION
// ---------------------------------------------
function validateEnv() {

  if (!KAFKA_BROKER) {

    throw new Error(
      '❌ KAFKA_BROKER is missing'
    );
  }

  if (!SERVICE_NAME) {

    throw new Error(
      '❌ SERVICE_NAME is missing'
    );
  }
}

validateEnv();

console.log(
  `🚀 Initializing Kafka Producer → ${KAFKA_BROKER}`
);

// ---------------------------------------------
// KAFKA INIT
// ---------------------------------------------
const kafka = new Kafka({

  clientId: SERVICE_NAME,

  brokers: [KAFKA_BROKER],

  retry: {
    initialRetryTime: 300,
    retries: 10
  },

  logLevel:
    NODE_ENV === 'production'
      ? logLevel.ERROR
      : logLevel.INFO
});

// ---------------------------------------------
// PRODUCER INSTANCE
// ---------------------------------------------
const producer = kafka.producer({

  allowAutoTopicCreation: false,

  transactionTimeout: 30000,

  idempotent: true,

  maxInFlightRequests: 5
});

// ---------------------------------------------
// INTERNAL STATE
// ---------------------------------------------
let isConnected = false;

// ---------------------------------------------
// UTILS
// ---------------------------------------------
function sleep(ms) {

  return new Promise(resolve =>
    setTimeout(resolve, ms)
  );
}

// ---------------------------------------------
// CONNECT PRODUCER
// ---------------------------------------------
async function connectProducer(
  retries = 5
) {

  if (isConnected) {

    return producer;
  }

  try {

    console.log(
      '⏳ Connecting Kafka Producer...'
    );

    await producer.connect();

    isConnected = true;

    console.log(
      '✅ Kafka Producer Connected'
    );

    return producer;

  } catch (err) {

    console.error(
      `❌ Kafka Connection Failed (${retries} retries left)`
    );

    console.error(err.message);

    if (retries <= 0) {

      console.error(
        '🔥 Producer failed permanently'
      );

      throw err;
    }

    await sleep(3000);

    return connectProducer(retries - 1);
  }
}

// ---------------------------------------------
// PUBLISH EVENT
// ---------------------------------------------
async function publishEvent(
  topic,
  event
) {

  if (!isConnected) {

    throw new Error(
      '❌ Producer not connected'
    );
  }

  if (!topic) {

    throw new Error(
      '❌ Kafka topic missing'
    );
  }

  if (!event || typeof event !== 'object') {

    throw new Error(
      '❌ Invalid event payload'
    );
  }

  if (!event.id) {

    throw new Error(
      '❌ Event id missing'
    );
  }

  try {

    await producer.send({

      topic,

      compression: 1,

      messages: [
        {
          key: event.id,

          value: JSON.stringify(event),

          timestamp: String(Date.now())
        }
      ]
    });

  } catch (err) {

    console.error(
      '🔥 Kafka publish failed'
    );

    console.error({
      topic,
      eventId: event.id,
      error: err.message
    });

    throw err;
  }
}

// ---------------------------------------------
// DISCONNECT PRODUCER
// ---------------------------------------------
async function disconnectProducer() {

  try {

    if (!isConnected) {
      return;
    }

    await producer.disconnect();

    isConnected = false;

    console.log(
      '🛑 Kafka Producer Disconnected'
    );

  } catch (err) {

    console.error(
      '❌ Producer disconnect failed'
    );

    console.error(err.message);
  }
}

// ---------------------------------------------
// GRACEFUL SHUTDOWN
// ---------------------------------------------
async function gracefulShutdown(signal) {

  console.log(
    `⚠️ Received ${signal}`
  );

  await disconnectProducer();

  process.exit(0);
}

process.on(
  'SIGINT',
  () => gracefulShutdown('SIGINT')
);

process.on(
  'SIGTERM',
  () => gracefulShutdown('SIGTERM')
);

// ---------------------------------------------
// EXPORTS
// ---------------------------------------------
module.exports = {
  connectProducer,
  publishEvent,
  disconnectProducer
};
