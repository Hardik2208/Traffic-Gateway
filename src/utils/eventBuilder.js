const SERVICE_ROUTE_MAP = {

'/login':'auth',

'/signup':'auth',

'/pay':'payment',

'/refund':'payment',

'/create':'order',

'/status':'order'

};

// --------------------
// PRIORITY MIX
// --------------------
function getPriority(){

const r=Math.random();

if(r<0.03)
return 'CRITICAL';

if(r<0.15)
return 'HIGH';

if(r<0.45)
return 'MEDIUM';

return 'LOW';

}

// --------------------
// INVALID MUTATION
// --------------------
function mutateInvalid(event){

const invalid=[

()=>{
event.priority='SUPER_HIGH';
},

()=>{
event.latency_ms=-100;
},

()=>{
event.endpoint='/fake';
},

()=>{
event.timestamp=
Date.now()+10000000;
},

()=>{
event.service=null;
}

];

const pick=
invalid[
Math.floor(
Math.random()*
invalid.length
)
];

pick();

return event;

}

// --------------------
function resolveService(
endpoint
){

return (

SERVICE_ROUTE_MAP[
endpoint
]

||

'order'

);

}

// --------------------
function buildEvent(
req,
latency,
statusCode=200
){

const now=Date.now();

const endpoint=
req.originalUrl
.replace(
'/api',
''
);

const event={

id:
req.requestId,

timestamp:
now,

service:
resolveService(
endpoint
),

endpoint,

status_code:
statusCode,

latency_ms:
latency,

trace_id:
req.traceId,

retry_count:0,

priority:
getPriority(),

queue_entered_at:
now,

attempt_timestamp:
now,

retry_scheduled_at:
now,

source:
'API_GATEWAY'

};

// --------------------
// SMALL INVALID RATE
// --------------------
const INVALID_RATE=0.03;

if(
Math.random()<
INVALID_RATE
){

return mutateInvalid(
event
);

}

return event;

}

module.exports=
buildEvent;