import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 50 },   // Ramp up to 50 users
    { duration: '60s', target: 300 },   // Stay at 300 users (target RPS)
    { duration: '30s', target: 0 },     // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<150'], // 95% of requests must complete below 150ms
    http_req_failed: ['rate<0.1'],   // Error rate must be below 10%
    errors: ['rate<0.1'],             // Custom error rate
  },
};

const BASE_URL = 'http://localhost:4000';

export default function () {
  // Test 1: Health check endpoint
  const healthResponse = http.get(`${BASE_URL}/api/health`);
  check(healthResponse, {
    'health check status is 200': (r) => r.status === 200,
    'health check response time < 50ms': (r) => r.timings.duration < 50,
  });
  errorRate.add(healthResponse.status !== 200);
  responseTime.add(healthResponse.timings.duration);

  sleep(0.1);

  // Test 2: Get drills list (cached endpoint)
  const drillsResponse = http.get(`${BASE_URL}/api/drills`);
  check(drillsResponse, {
    'drills list status is 200': (r) => r.status === 200,
    'drills list has data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.drills && data.drills.length > 0;
      } catch (e) {
        return false;
      }
    },
    'drills list response time < 150ms': (r) => r.timings.duration < 150,
  });
  errorRate.add(drillsResponse.status !== 200);
  responseTime.add(drillsResponse.timings.duration);

  sleep(0.1);

  // Test 3: Get specific drill (if we have drill IDs)
  if (drillsResponse.status === 200) {
    try {
      const data = JSON.parse(drillsResponse.body);
      if (data.drills && data.drills.length > 0) {
        const drillId = data.drills[0]._id;
        const drillResponse = http.get(`${BASE_URL}/api/drills/${drillId}`);
        check(drillResponse, {
          'drill detail status is 200': (r) => r.status === 200,
          'drill detail has questions': (r) => {
            try {
              const drillData = JSON.parse(r.body);
              return drillData.drill && drillData.drill.questions;
            } catch (e) {
              return false;
            }
          },
          'drill detail response time < 200ms': (r) => r.timings.duration < 200,
        });
        errorRate.add(drillResponse.status !== 200);
        responseTime.add(drillResponse.timings.duration);
      }
    } catch (e) {
      console.log('Error parsing drills response:', e);
    }
  }

  sleep(0.1);

  // Test 4: Filter drills by difficulty
  const filteredResponse = http.get(`${BASE_URL}/api/drills?difficulty=beginner&limit=10`);
  check(filteredResponse, {
    'filtered drills status is 200': (r) => r.status === 200,
    'filtered drills response time < 200ms': (r) => r.timings.duration < 200,
  });
  errorRate.add(filteredResponse.status !== 200);
  responseTime.add(filteredResponse.timings.duration);

  sleep(0.1);

  // Test 5: Filter drills by tags
  const taggedResponse = http.get(`${BASE_URL}/api/drills?tags=javascript&limit=5`);
  check(taggedResponse, {
    'tagged drills status is 200': (r) => r.status === 200,
    'tagged drills response time < 200ms': (r) => r.timings.duration < 200,
  });
  errorRate.add(taggedResponse.status !== 200);
  responseTime.add(taggedResponse.timings.duration);

  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'k6-performance-report.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function htmlReport(data) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Interview Drills - Performance Test Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; border-radius: 8px; }
          .metric { background: #f8fafc; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
          .threshold-pass { border-left-color: #10b981; }
          .threshold-fail { border-left-color: #ef4444; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
          th { background: #f1f5f9; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🚀 Interview Drills - Performance Test Report</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        
        <div class="metric ${data.metrics.http_req_duration.values.p95 < 150 ? 'threshold-pass' : 'threshold-fail'}">
          <h3>📊 Response Time (95th percentile)</h3>
          <p><strong>${data.metrics.http_req_duration.values.p95.toFixed(2)}ms</strong> (Target: < 150ms)</p>
        </div>
        
        <div class="metric ${data.metrics.http_req_failed.values.rate < 0.1 ? 'threshold-pass' : 'threshold-fail'}">
          <h3>❌ Error Rate</h3>
          <p><strong>${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%</strong> (Target: < 10%)</p>
        </div>
        
        <div class="metric">
          <h3>📈 Test Summary</h3>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Requests</td><td>${data.metrics.http_reqs.values.count}</td></tr>
            <tr><td>Average Response Time</td><td>${data.metrics.http_req_duration.values.avg.toFixed(2)}ms</td></tr>
            <tr><td>Min Response Time</td><td>${data.metrics.http_req_duration.values.min.toFixed(2)}ms</td></tr>
            <tr><td>Max Response Time</td><td>${data.metrics.http_req_duration.values.max.toFixed(2)}ms</td></tr>
            <tr><td>Requests per Second</td><td>${data.metrics.http_reqs.values.rate.toFixed(2)}</td></tr>
          </table>
        </div>
        
        <div class="metric">
          <h3>🎯 Threshold Results</h3>
          <table>
            <tr><th>Threshold</th><th>Status</th></tr>
            <tr><td>95th percentile < 150ms</td><td>${data.metrics.http_req_duration.values.p95 < 150 ? '✅ PASS' : '❌ FAIL'}</td></tr>
            <tr><td>Error rate < 10%</td><td>${data.metrics.http_req_failed.values.rate < 0.1 ? '✅ PASS' : '❌ FAIL'}</td></tr>
          </table>
        </div>
      </body>
    </html>
  `;
}

function textSummary(data, options) {
  const summary = `
🚀 Interview Drills - Performance Test Results
==============================================

📊 Key Metrics:
  • Total Requests: ${data.metrics.http_reqs.values.count}
  • Average Response Time: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms
  • 95th Percentile: ${data.metrics.http_req_duration.values.p95.toFixed(2)}ms
  • Error Rate: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%
  • Requests/sec: ${data.metrics.http_reqs.values.rate.toFixed(2)}

🎯 Threshold Results:
  • 95th percentile < 150ms: ${data.metrics.http_req_duration.values.p95 < 150 ? '✅ PASS' : '❌ FAIL'}
  • Error rate < 10%: ${data.metrics.http_req_failed.values.rate < 0.1 ? '✅ PASS' : '❌ FAIL'}

📈 Performance Grade: ${data.metrics.http_req_duration.values.p95 < 150 && data.metrics.http_req_failed.values.rate < 0.1 ? 'A+' : 'Needs Improvement'}
  `;
  
  return summary;
}
