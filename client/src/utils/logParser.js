export function parseLogLine(line) {
  const isError = line.includes('500') || line.toLowerCase().includes('error') || line.includes('ERROR:');
  const parts = line.split(' - ');
  
  return {
    id: Date.now() + Math.random(),
    timestamp: parts[0] || extractTimestamp(line),
    message: line,
    status: isError ? 'error' : 'healthy',
  };
}

function extractTimestamp(line){
  const match = line.match(/\[([\d-]+\s[\d:]+)\]/);
  if (match){
    return match [1];
  }

  return new Date().toISOString();
}