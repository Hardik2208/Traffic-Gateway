const app = require('./app');

const {
  PORT
} = require('./config/env');

const startProducer =
require(
'./producer/producerRunner'
);

const {
  connectProducer,
  disconnectProducer
} = require('./kafka/producer');

const redis =
require(
'redis'
);

const redisClient =
redis.createClient({

url:
process.env.REDIS_URL
||
'redis://redis:6379'

});

let server;

// ----------------------
// REDIS INIT
// ----------------------
async function initProducerDefaults(){

if(
!redisClient.isOpen
){

await redisClient.connect();

console.log(
'✅ Gateway Redis connected'
);

}

const enabled =
await redisClient.get(
'producer:enabled'
);

const rps =
await redisClient.get(
'producer:rps'
);

const endpoint =
await redisClient.get(
'producer:endpoint'
);

if(
enabled===null
){

await redisClient.set(
'producer:enabled',
'true'
);

}

if(
rps===null
){

await redisClient.set(
'producer:rps',
'1000'
);

}

if(
endpoint===null
){

await redisClient.set(
'producer:endpoint',
'/create'
);

}

console.log(
'🚀 Producer defaults ready'
);

}

// ----------------------
// START SERVER
// ----------------------
async function startServer() {

  try {

    // Kafka
    await connectProducer();

    // Redis defaults
    await initProducerDefaults();

    // Internal producer
    startProducer();

    console.log(
      '📤 Internal producer started'
    );

    // HTTP server
    server = app.listen(
      PORT,
      () => {

        console.log(
          `🚀 Traffic Gateway running on port ${PORT}`
        );

      }
    );

  } catch (err) {

    console.error(
      '🔥 Server startup failed'
    );

    console.error(
      err
    );

    process.exit(
      1
    );

  }
}

// ----------------------
// SHUTDOWN
// ----------------------
async function shutdown(
signal
) {

  console.log(
    `⚠️ Received ${signal}`
  );

  try {

    if (
      server
    ) {

      await new Promise(
        resolve =>
          server.close(
            resolve
          )
      );

    }

    await disconnectProducer();

    if(
      redisClient.isOpen
    ){

      await redisClient.quit();

    }

    console.log(
      '🛑 Gateway shutdown complete'
    );

    process.exit(
      0
    );

  } catch (err) {

    console.error(
      '❌ Graceful shutdown failed'
    );

    console.error(
      err.message
    );

    process.exit(
      1
    );

  }
}

// ----------------------
// SIGNALS
// ----------------------
process.on(
'SIGINT',
() =>
shutdown(
'SIGINT'
)
);

process.on(
'SIGTERM',
() =>
shutdown(
'SIGTERM'
)
);

// ----------------------
startServer();