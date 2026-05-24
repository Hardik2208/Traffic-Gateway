const { Kafka, logLevel } = require('kafkajs');

const {
  KAFKA_BROKER,
  SERVICE_NAME,
  NODE_ENV
} = require('./env');

const kafka = new Kafka({

  clientId: SERVICE_NAME,

  brokers: [KAFKA_BROKER],

  retry: {
    retries: 10,
    initialRetryTime: 300
  },

  logLevel:
    NODE_ENV === 'production'
      ? logLevel.ERROR
      : logLevel.INFO
});

module.exports = kafka;