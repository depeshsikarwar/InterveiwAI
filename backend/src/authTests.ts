import http from 'node:http';
import { app } from './index.js';

function request(
  server: http.Server,
  method: string,
  path: string,
  token?: string,
  body?: any
): Promise<{ status: number; json: any }> {
  return new Promise((resolve, reject) => {
    const addr = server.address() as any;
    const payload = body ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      },
      res => {
        let data = '';
        res.on('data', chunk => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 0, json: JSON.parse(data || '{}') });
          } catch {
            resolve({ status: res.statusCode || 0, json: {} });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runAuthTests() {
  process.env.NODE_ENV = 'test';
  const server = app.listen(0);

  try {
    console.log('🔐 Running Automated RBAC, IDOR & Multi-Role Authorization Tests...\n');

    // 1. Unauthenticated access rejected with 401
    const unauth = await request(server, 'GET', '/api/admin/overview');
    if (unauth.status !== 401) throw new Error(`Expected 401 for unauth, got ${unauth.status}`);
    console.log('   ✅ [1/7] Unauthenticated request to /api/admin/overview rejected (401)');

    // Login as Student, Placement Officer (MIT), Placement Officer (IITB), Mentor (Multi-role), Admin
    const studentLogin = await request(server, 'POST', '/api/auth/login', undefined, {
      email: 'aarav.sharma@mitwpu.edu.in',
      password: 'Student@123'
    });
    const studentToken = studentLogin.json.data.token;

    const tpoMitLogin = await request(server, 'POST', '/api/auth/login', undefined, {
      email: 'tpo.head@mitwpu.edu.in',
      password: 'Placement@123'
    });
    const tpoMitToken = tpoMitLogin.json.data.token;

    const tpoIitbLogin = await request(server, 'POST', '/api/auth/login', undefined, {
      email: 'tpo.iitb@iitb.ac.in',
      password: 'Placement@123'
    });
    const tpoIitbToken = tpoIitbLogin.json.data.token;

    const mentorLogin = await request(server, 'POST', '/api/auth/login', undefined, {
      email: 'prof.deshmukh@mitwpu.edu.in',
      password: 'Mentor@123'
    });
    const mentorToken = mentorLogin.json.data.token;

    const adminLogin = await request(server, 'POST', '/api/auth/login', undefined, {
      email: 'admin@interviewos.org',
      password: 'Admin@123'
    });
    const adminToken = adminLogin.json.data.token;

    // 2. Student cannot access college administration
    const studToCollege = await request(server, 'GET', '/api/placement/analytics', studentToken);
    if (studToCollege.status !== 403) throw new Error(`Expected 403 for student->college, got ${studToCollege.status}`);
    console.log('   ✅ [2/7] Student blocked from college administration (403)');

    // 3. Student IDOR check: cannot access another student's passport
    const studIdor = await request(server, 'GET', '/api/passport/usr_student_2', studentToken);
    if (studIdor.status !== 403) throw new Error(`Expected 403 for student IDOR, got ${studIdor.status}`);
    console.log('   ✅ [3/7] Student IDOR blocked from accessing another student passport (403)');

    // 4. Mentor cannot access unassigned student records
    const mentorUnassigned = await request(server, 'GET', '/api/passport/usr_student_2', mentorToken);
    if (mentorUnassigned.status !== 403) throw new Error(`Expected 403 for mentor->unassigned, got ${mentorUnassigned.status}`);
    const mentorAssigned = await request(server, 'GET', '/api/mentor/students', mentorToken);
    if (mentorAssigned.status !== 200 || mentorAssigned.json.data.some((s: any) => s.id === 'usr_student_2')) {
      throw new Error('Mentor /students returned unassigned students');
    }
    console.log('   ✅ [4/7] Mentor restricted to assigned students only (403 on unassigned)');

    // 5. Placement Officer cannot access another college's records
    const crossCollege = await request(server, 'GET', '/api/placement/analytics?collegeId=mit-pune-engineering', tpoIitbToken);
    if (crossCollege.status !== 403) throw new Error(`Expected 403 for cross-college access, got ${crossCollege.status}`);
    const ownCollege = await request(server, 'GET', '/api/placement/analytics?collegeId=mit-pune-engineering', tpoMitToken);
    if (ownCollege.status !== 200) throw new Error(`Expected 200 for own college, got ${ownCollege.status}`);
    console.log('   ✅ [5/7] Placement Officer cross-college access blocked (403); own college allowed (200)');

    // 6. Non-admin users cannot access platform administration
    for (const [label, tok] of [['Student', studentToken], ['Placement Officer', tpoMitToken], ['Mentor', mentorToken]]) {
      const res = await request(server, 'GET', '/api/admin/overview', tok);
      if (res.status !== 403) throw new Error(`Expected 403 for ${label}->admin, got ${res.status}`);
    }
    const adminOk = await request(server, 'GET', '/api/admin/overview', adminToken);
    if (adminOk.status !== 200) throw new Error(`Expected 200 for admin, got ${adminOk.status}`);
    console.log('   ✅ [6/7] Non-admin users blocked from platform admin (403); Admin allowed (200)');

    // 7. Multi-role user can switch only between authorized workspaces
    const badSwitch = await request(server, 'POST', '/api/auth/switch-role', mentorToken, { targetRole: 'admin' });
    if (badSwitch.status !== 403) throw new Error(`Expected 403 for unauthorized role switch, got ${badSwitch.status}`);

    const goodSwitch = await request(server, 'POST', '/api/auth/switch-role', mentorToken, { targetRole: 'placement_officer' });
    if (goodSwitch.status !== 200 || goodSwitch.json.data.user.role !== 'placement_officer') {
      throw new Error('Authorized role switch to placement_officer failed');
    }
    // Switch back to mentor so seed user state stays clean
    await request(server, 'POST', '/api/auth/switch-role', goodSwitch.json.data.token, { targetRole: 'mentor' });
    console.log('   ✅ [7/7] Multi-role workspace switching enforced by backend (authorized 200, unauthorized 403)');

    // 8. Persistent Role-Scoped Settings & Secret Isolation Tests
    const updateStudSettings = await request(server, 'PUT', '/api/settings', studentToken, {
      theme: 'light',
      preferredLanguage: 'Hindi',
      practiceReminders: false
    });
    if (updateStudSettings.status !== 200) throw new Error('Student settings save failed');

    const getStudSettings = await request(server, 'GET', '/api/settings', studentToken);
    if (
      getStudSettings.json.data.settings.preferredLanguage !== 'Hindi' ||
      getStudSettings.json.data.settings.theme !== 'light' ||
      getStudSettings.json.data.settings.practiceReminders !== false
    ) {
      throw new Error('Student settings did not persist');
    }
    // Reset student settings back to defaults
    await request(server, 'PUT', '/api/settings', studentToken, { theme: 'dark', preferredLanguage: 'English', practiceReminders: true });

    const studToAdminSecret = await request(server, 'POST', '/api/admin/settings/provider-key', studentToken, {
      provider: 'gemini',
      apiKey: 'AIzaSyTestSecretKey12345'
    });
    if (studToAdminSecret.status !== 403) throw new Error('Student should be blocked from admin provider key update');

    const adminKeyUpdate = await request(server, 'POST', '/api/admin/settings/provider-key', adminToken, {
      provider: 'gemini',
      apiKey: 'AIzaSyTestSecretKey12345'
    });
    if (adminKeyUpdate.status !== 200 || !adminKeyUpdate.json.data.providerKeysConfigured.gemini) {
      throw new Error('Admin provider key update failed');
    }
    const adminSettingsCheck = await request(server, 'GET', '/api/settings', adminToken);
    if (JSON.stringify(adminSettingsCheck.json).includes('AIzaSyTestSecretKey12345')) {
      throw new Error('Secret API key was leaked in GET /api/settings response!');
    }
    console.log('   ✅ [8/8] Role-scoped settings persisted & provider secrets strictly isolated from frontend');

    console.log('\n✨ ALL 8 AUTHORIZATION & SETTINGS PERSISTENCE TESTS PASSED!\n');
  } finally {
    server.close();
  }
}

runAuthTests().catch(err => {
  console.error('❌ Auth test failed:', err);
  process.exit(1);
});
