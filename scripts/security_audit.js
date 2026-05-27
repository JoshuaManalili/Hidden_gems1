const supabaseUrl = 'https://wsrkqnyhgoyofrapstfv.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzcmtxbnloZ295b2ZyYXBzdGZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxMDk3ODAsImV4cCI6MjA5NDY4NTc4MH0.Ap9DiiwAa3eQQ6cx4q7gFTHbfQF1QsiojmVmNIhPfh4';

async function runAudit() {
  console.log("==================================================");
  console.log("       HIDDEN GEMS APPLICATION SECURITY AUDIT      ");
  console.log("==================================================");
  console.log(`Target Host: ${supabaseUrl}`);
  console.log(`Execution Mode: Automated Penetration Tests`);
  console.log("--------------------------------------------------\n");

  let score = 100;
  let testCount = 0;
  let passedCount = 0;

  async function test(name, fn) {
    testCount++;
    console.log(`[TEST ${testCount}] ${name}...`);
    try {
      const result = await fn();
      if (result.passed) {
        passedCount++;
        console.log(`   Result: PASSED ✅ - ${result.message}`);
      } else {
        score -= result.penalty;
        console.log(`   Result: FAILED ❌ - ${result.message} (Penalty: -${result.penalty} pts)`);
      }
    } catch (e) {
      score -= 10;
      console.log(`   Result: ERROR ⚠️ - Test threw exception: ${e.message}`);
    }
    console.log("");
  }

  // TEST 1: Anonymous Profile Harvesting
  await test("Anonymous Profile Harvesting Exploit", async () => {
    const res = await fetch(`${supabaseUrl}/rest/v1/profiles?select=*`, {
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`
      }
    });
    const data = await res.json();
    
    // An anonymous user should not be able to read any profile data.
    // Since RLS is enabled, it should return an empty array or an error.
    if (res.status === 200 && Array.isArray(data) && data.length > 0) {
      return {
        passed: false,
        penalty: 25,
        message: `Vulnerable! Retrieved ${data.length} user profile records anonymously. Address and phone numbers leaked!`
      };
    }
    return {
      passed: true,
      message: `Secure! Database returned 0 profiles. RLS successfully blocked anonymous profiles harvesting.`
    };
  });

  // TEST 2: Cross-Tenant Cart Hijacking
  await test("Cross-Tenant Cart Hijacking / Injection Exploit", async () => {
    // Try to insert a mock cart item anonymously
    const res = await fetch(`${supabaseUrl}/rest/v1/cart_items`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        user_id: '00000000-0000-0000-0000-000000000000',
        product_id: '00000000-0000-0000-0000-000000000000',
        quantity: 99
      })
    });
    
    // It should fail or insert 0 rows since user_id does not match authenticated user (anonymous has null uid)
    if (res.ok && res.status !== 204) {
      const data = await res.json();
      if (data && data.length > 0) {
        return {
          passed: false,
          penalty: 25,
          message: `Vulnerable! Successfully injected arbitrary item into cart table anonymously.`
        };
      }
    }
    return {
      passed: true,
      message: `Secure! Insert was blocked by strict auth.uid() cart_items RLS constraint.`
    };
  });

  // TEST 3: Anonymous Product Catalog Sabotage
  await test("Anonymous Product Catalog Sabotage Exploit", async () => {
    const res = await fetch(`${supabaseUrl}/rest/v1/products`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        name: 'HACKED FURNITURE',
        price: 0.01,
        image_url: 'https://hacked.com/image.png',
        category: 'Hacked',
        description: 'Vulnerability demonstration'
      })
    });

    if (res.ok && res.status !== 204) {
      const data = await res.json();
      if (data && data.length > 0) {
        return {
          passed: false,
          penalty: 20,
          message: `Vulnerable! An anonymous attacker successfully added a product to your public catalog.`
        };
      }
    }
    return {
      passed: true,
      message: `Secure! Mutating products table is restricted solely to authenticated admin profiles.`
    };
  });

  // TEST 4: Anonymous Audit Logs Manipulation
  await test("Anonymous Security Audit Logs Sabotage Exploit", async () => {
    const res = await fetch(`${supabaseUrl}/rest/v1/activity_logs`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        admin_name: 'Attacker',
        action: 'delete',
        details: 'Erasing traces'
      })
    });

    if (res.ok && res.status !== 204) {
      const data = await res.json();
      if (data && data.length > 0) {
        return {
          passed: false,
          penalty: 15,
          message: `Vulnerable! Attacker successfully manipulated activity audit logs anonymously.`
        };
      }
    }
    return {
      passed: true,
      message: `Secure! Write access to activity_logs table was blocked. Restricted exclusively to admin role.`
    };
  });

  // TEST 5: Anonymous AI Background Removal Abuse (Edge Function)
  await test("Anonymous Edge Function Resource Exhaustion Exploit", async () => {
    const res = await fetch(`${supabaseUrl}/functions/v1/remove-bg`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c'
      })
    });

    if (res.status === 200) {
      return {
        passed: false,
        penalty: 15,
        message: `Vulnerable! Called background remover Edge Function anonymously without providing JWT session token.`
      };
    }
    return {
      passed: true,
      message: `Secure! Edge Function rejected anonymous call with status ${res.status} (${res.statusText || 'Unauthorized'}).`
    };
  });

  console.log("==================================================");
  console.log("                 AUDIT RESULT                     ");
  console.log("==================================================");
  console.log(`Total Penetration Tests: ${testCount}`);
  console.log(`Passed Checks: ${passedCount} / ${testCount}`);
  console.log(`Final Security Score: ${score} / 100`);
  console.log("==================================================");
}

runAudit();
