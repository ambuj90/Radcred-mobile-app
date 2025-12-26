const BASE_URL = 'http://localhost:3001/api';

const uniqueEmail = `test${Date.now()}@example.com`;
let authToken = '';

const test = async (name, fn) => {
  try {
    console.log(`\n--- ${name} ---`);
    const result = await fn();
    console.log('Result:', JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    console.error('Error:', error.message);
    return null;
  }
};

const runTests = async () => {
  await test('1. Health Check', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    return res.json();
  });

  await test('2. Register User', async () => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: uniqueEmail,
        password: 'Test1234!',
        name: 'John Doe',
        phone: '+15551234567',
        dateOfBirth: '1990-05-15',
        agreedToTerms: true,
        agreedToPrivacy: true
      })
    });
    const data = await res.json();
    if (data.token) authToken = data.token;
    return data;
  });

  await test('3. Login', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: uniqueEmail,
        password: 'Test1234!'
      })
    });
    const data = await res.json();
    if (data.token) authToken = data.token;
    return data;
  });

  await test('4. Get Profile', async () => {
    const res = await fetch(`${BASE_URL}/users/profile`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    return res.json();
  });

  await test('5. Update Profile', async () => {
    const res = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001'
        },
        employmentType: 'W2_EMPLOYEE',
        annualIncome: 75000
      })
    });
    return res.json();
  });

  await test('6. Add Income', async () => {
    const res = await fetch(`${BASE_URL}/income`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        amount: 6250,
        source: 'W2_SALARY',
        description: 'Monthly salary',
        date: new Date().toISOString(),
        isRecurring: true,
        recurringDay: 15
      })
    });
    return res.json();
  });

  await test('7. Get Income Summary', async () => {
    const res = await fetch(`${BASE_URL}/income/summary`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    return res.json();
  });

  console.log('\n=== All tests completed ===');
};

runTests();
