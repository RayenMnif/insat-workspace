// Browsers slow down a background page's own timers to as little as once a minute, but not a worker's.
setInterval(() => postMessage(null), 1000);
