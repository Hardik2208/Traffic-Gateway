const express =
require('express');

const router =
express.Router();

const {
  processHandler
} = require(
'../controllers/api.controller'
);

// AUTH
router.post(
'/login',
processHandler
);

router.post(
'/signup',
processHandler
);

// PAYMENT
router.post(
'/pay',
processHandler
);

router.post(
'/refund',
processHandler
);

// ORDER
router.post(
'/create',
processHandler
);

router.get(
'/status',
processHandler
);

module.exports =
router;