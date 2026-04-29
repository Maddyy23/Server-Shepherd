/**
 * Generates mock log data for testing
 */
export function generateMockLog(isError = Math.random() > 0.7) {
  const timestamp = new Date().toLocaleString();
  const statusCode = isError ? 500 : 200;
  const method = ['GET', 'POST', 'PUT', 'DELETE'][Math.floor(Math.random() * 4)];
  const endpoints = [
    '/api/users',
    '/api/products',
    '/api/orders',
    '/api/auth/login',
    '/api/payments',
    '/api/dashboard',
  ];
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  
  const errorMessages = [
    'Internal Server Error',
    'Database connection failed',
    'Timeout error',
    'Memory limit exceeded',
    'Service unavailable',
  ];
  
  const successMessages = [
    'Request processed successfully',
    'Data retrieved',
    'Operation completed',
    'User authenticated',
  ];
  
  const message = isError 
    ? `${timestamp} - ${method} ${endpoint} - ${statusCode} - ${errorMessages[Math.floor(Math.random() * errorMessages.length)]}`
    : `${timestamp} - ${method} ${endpoint} - ${statusCode} - ${successMessages[Math.floor(Math.random() * successMessages.length)]}`;

  return {
    id: Date.now() + Math.random(),
    timestamp,
    message,
    status: isError ? 'error' : 'healthy',
  };
}

/**
 * Generates multiple mock logs
 */
export function generateMockLogs(count = 10, errorRate = 0.3) {
  return Array.from({ length: count }, () => 
    generateMockLog(Math.random() < errorRate)
  );
}

/**
 * Initial sheep data for testing
 */
export function generateInitialSheep(count = 5) {
  return Array.from({ length: count }, (_, index) => ({
    id: Date.now() + index,
    status: Math.random() > 0.7 ? 'error' : 'healthy',
    x: index * 100 + 50,
    acknowledged: false,
  }));
}