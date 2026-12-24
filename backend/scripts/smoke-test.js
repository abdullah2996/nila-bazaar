// Quick check that a running Nila Bazaar API works.
//   node scripts/smoke-test.js                       (tests http://localhost:3000, full test)
//   BASE_URL=https://my-api.onrender.com node scripts/smoke-test.js --readonly
// --readonly does not create any data (used after deploying).
const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const readonly = process.argv.includes('--readonly');
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* not json */ }
  return { status: res.status, json };
}

function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
  if (!ok) failed++;
}

async function waitForServer() {
  // a free cloud server can need about a minute to wake up
  for (let i = 1; i <= 40; i++) {
    try {
      const res = await fetch(BASE + '/');
      if (res.ok) return;
    } catch { /* not ready */ }
    console.log(`waiting for ${BASE} ... (${i}/40)`);
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`Server at ${BASE} did not answer in time`);
}

(async () => {
  await waitForServer();

  const home = await call('GET', '/');
  check('GET / is healthy', home.status === 200 && home.json?.success === true);

  const products = await call('GET', '/products');
  check('GET /products returns the shop products', products.status === 200 && products.json?.data?.length >= 10, `(${products.json?.data?.length} products)`);

  const noToken = await call('GET', '/cart');
  check('GET /cart without a token is 401', noToken.status === 401);

  const login = await call('POST', '/auth/login', { body: { email: 'customer@nilabazaar.pk', password: process.env.DEMO_CUSTOMER_PASSWORD || 'Customer@12345' } });
  const token = login.json?.data?.tokens?.accessToken;
  check('POST /auth/login works for the demo customer', login.status === 201 && !!token);

  const me = await call('GET', '/auth/me', { token });
  check('GET /auth/me returns the customer', me.json?.data?.role === 'customer');

  const wrongRole = await call('POST', '/products', { token, body: {} });
  check('customer cannot create a product (403)', wrongRole.status === 403);

  if (!readonly) {
    const add = await call('POST', '/cart/items', { token, body: { productId: 3, quantity: 1 } });
    check('POST /cart/items adds to the cart', add.status === 201 && add.json?.data?.count >= 1);

    const order = await call('POST', '/orders', {
      token,
      body: { name: 'Smoke Test', phone: '0300-1234567', address: 'House 1, Test Street', city: 'Lahore', payment: 'cod' },
    });
    check('POST /orders places an order', order.status === 201 && order.json?.data?.status === 'Placed', `(order ${order.json?.data?.id})`);

    const cartAfter = await call('GET', '/cart', { token });
    check('cart is empty after the order', cartAfter.json?.data?.items?.length === 0);
  }

  console.log(failed === 0 ? '\nALL CHECKS PASSED' : `\n${failed} CHECK(S) FAILED`);
  process.exit(failed === 0 ? 0 : 1);
})().catch((err) => {
  console.error('FAIL ', err.message);
  process.exit(1);
});
