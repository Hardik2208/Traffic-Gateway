function calculateLatency(startTime) {

  if (!startTime) {
    throw new Error(
      '❌ startTime missing'
    );
  }

  return Date.now() - startTime;
}

module.exports = {
  calculateLatency
};