const {
  publishEvent
} = require('../kafka/producer');

const {
  KAFKA_TOPIC
} = require('../config/env');

async function sendLogEvent(event) {

  if (!event) {
    throw new Error(
      '❌ Event missing'
    );
  }

  await publishEvent(
    KAFKA_TOPIC,
    event
  );
}

module.exports = {
  sendLogEvent
};