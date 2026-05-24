require('dotenv').config();

function required(name) {

  const value = process.env[name];

  if (!value) {
    throw new Error(
      `❌ Missing env variable: ${name}`
    );
  }

  return value;
}

module.exports = {

  NODE_ENV:
    process.env.NODE_ENV || 'development',

  PORT:
    Number(process.env.PORT || 3000),

  KAFKA_BROKER:
    required('KAFKA_BROKER'),

  KAFKA_TOPIC:
    required('KAFKA_TOPIC'),

  SERVICE_NAME:
    required('SERVICE_NAME'),

  REGION:
    process.env.REGION || 'ap-south-1'
};