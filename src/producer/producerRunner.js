const crypto = require('crypto');

const redis = require('redis');

const buildEvent =
require('../utils/eventBuilder');

const {
sendLogEvent
} =
require(
'../services/kafkaProducer.service'
);

// ----------------------
// REDIS
// ----------------------
const redisClient =
redis.createClient({

url:
process.env.REDIS_URL
||
'redis://redis:6379'

});

// ----------------------
async function connectRedis(){

if(
redisClient.isOpen
)
return;

await redisClient.connect();

console.log(
'✅ PRODUCER REDIS CONNECTED'
);

}

// ----------------------
function sleep(ms){

return new Promise(
resolve=>
setTimeout(
resolve,
ms
)
);

}

// ----------------------
// LOAD CONFIG
// ----------------------
async function getProducerState(){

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

return {

enabled:
enabled !== 'false',

rps:
Math.max(
1,
Number(
rps || 1000
)
),

endpoint:
endpoint
||
'/create'

};

}

// ----------------------
// FAKE REQUEST
// ----------------------
function fakeReq(
endpoint
){

const id =
crypto.randomUUID();

return {

requestId:
id,

traceId:
crypto.randomUUID(),

originalUrl:
`/api${endpoint}`

};

}

// ----------------------
// EVENT PUBLISH
// ----------------------
async function publishBatch(
count,
endpoint
){

for(
let i=0;
i<count;
i++
){

try{

const latency =

40 +

Math.floor(
Math.random()*160
);

const req =
fakeReq(
endpoint
);

const event =
buildEvent(
req,
latency,
200
);

await sendLogEvent(
event
);

}
catch(err){

console.error(
'🔥 PRODUCER ERROR:',
err.message
);

}

}

}

// ----------------------
// MAIN LOOP
// ----------------------
async function startProducer(){

await connectRedis();

console.log(
'🚀 INTERNAL PRODUCER STARTED'
);

while(true){

try{

const state =
await getProducerState();

if(
!state.enabled
){

console.log(
'⏸ PRODUCER PAUSED'
);

await sleep(
1000
);

continue;

}

// small fluctuation
const noise =

Math.floor(
Math.random()*200
)-100;

const rate =

Math.max(
1,
state.rps + noise
);

console.log(
`📤 PRODUCER RPS=${rate} endpoint=${state.endpoint}`
);

await publishBatch(
rate,
state.endpoint
);

}
catch(err){

console.error(
'🔥 LOOP ERROR:',
err.message
);

}

await sleep(
1000
);

}

}

module.exports =
startProducer;