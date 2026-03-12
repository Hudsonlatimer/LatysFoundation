const fs = require('fs');
const path = require('path');

// Initial 5 pre-loaded teams
const INITIAL_REGISTRATIONS = [
  {
    "donation_id": "FORE-1738691200000",
    "timestamp": "2026-02-04T10:00:00.000Z",
    "amount": 400,
    "stripe_payment_intent": "pi_test_noah_brunt",
    "team_name": "Noah's Team",
    "captain": { "name": "Noah Brunt", "email": "noah.brunt@example.com" },
    "team_members": [
      { "name": "Liam Walsh", "email": "liam.walsh@example.com" },
      { "name": "Andrew Mitton", "email": "andrew.mitton@example.com" },
      { "name": "Matt Rorabeck", "email": "matt.rorabeck@example.com" }
    ],
    "status": "success"
  },
  {
    "donation_id": "FORE-1738691300000",
    "timestamp": "2026-02-04T10:05:00.000Z",
    "amount": 400,
    "stripe_payment_intent": "pi_test_liam_walsh",
    "team_name": "Liam's Squad",
    "captain": { "name": "Liam Walsh", "email": "liam.walsh@example.com" },
    "team_members": [
      { "name": "Greg Shannon", "email": "greg.shannon@example.com" },
      { "name": "Noah Brunt", "email": "noah.brunt@example.com" },
      { "name": "Andrew Mitton", "email": "andrew.mitton@example.com" }
    ],
    "status": "success"
  },
  {
    "donation_id": "FORE-1738691400000",
    "timestamp": "2026-02-04T10:10:00.000Z",
    "amount": 400,
    "stripe_payment_intent": "pi_test_andrew_mitton",
    "team_name": "Mitton's Crew",
    "captain": { "name": "Andrew Mitton", "email": "andrew.mitton@example.com" },
    "team_members": [
      { "name": "Matt Rorabeck", "email": "matt.rorabeck@example.com" },
      { "name": "Greg Shannon", "email": "greg.shannon@example.com" },
      { "name": "Noah Brunt", "email": "noah.brunt@example.com" }
    ],
    "status": "success"
  },
  {
    "donation_id": "FORE-1738691500000",
    "timestamp": "2026-02-04T10:15:00.000Z",
    "amount": 400,
    "stripe_payment_intent": "pi_test_matt_rorabeck",
    "team_name": "Rorabeck's Foursome",
    "captain": { "name": "Matt Rorabeck", "email": "matt.rorabeck@example.com" },
    "team_members": [
      { "name": "Greg Shannon", "email": "greg.shannon@example.com" },
      { "name": "Liam Walsh", "email": "liam.walsh@example.com" },
      { "name": "Andrew Mitton", "email": "andrew.mitton@example.com" }
    ],
    "status": "success"
  },
  {
    "donation_id": "FORE-1738691600000",
    "timestamp": "2026-02-04T10:20:00.000Z",
    "amount": 400,
    "stripe_payment_intent": "pi_test_greg_shannon",
    "team_name": "Shannon's Squad",
    "captain": { "name": "Greg Shannon", "email": "greg.shannon@example.com" },
    "team_members": [
      { "name": "Noah Brunt", "email": "noah.brunt@example.com" },
      { "name": "Matt Rorabeck", "email": "matt.rorabeck@example.com" },
      { "name": "Liam Walsh", "email": "liam.walsh@example.com" }
    ],
    "status": "success"
  }
];

exports.handler = async (event, context) => {
    try {
        // CORS headers
        const headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Content-Type': 'application/json'
        };

        // Handle CORS preflight
        if (event.httpMethod === 'OPTIONS') {
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({ ok: true })
            };
        }

        // Get password from query params
        const password = event.queryStringParameters?.password;

        // Admin password check
        const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
        if (password !== ADMIN_PASSWORD) {
            return {
                statusCode: 401,
                headers,
                body: JSON.stringify({ error: 'Invalid password' })
            };
        }

        // Try to read registrations.log
        let registrations = [...INITIAL_REGISTRATIONS]; // Start with initial teams
        const logPath = path.join(process.env.LAMBDA_TASK_ROOT || __dirname, '../../registrations.log');

        try {
            if (fs.existsSync(logPath)) {
                const content = fs.readFileSync(logPath, 'utf-8');
                const lines = content.split('\n').filter(line => line.trim() !== '');
                registrations = lines.map(line => JSON.parse(line));
            }
        } catch (e) {
            // If file read fails, use initial teams
            console.log('Using initial registrations:', e.message);
        }

        const totalTeams = registrations.length;
        const spotsRemaining = Math.max(0, 10 - totalTeams);
        const totalRevenue = registrations.reduce((sum, reg) => sum + (reg.amount || 0), 0);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                total_teams: totalTeams,
                spots_remaining: spotsRemaining,
                total_revenue: totalRevenue,
                registrations: registrations
            })
        };
    } catch (error) {
        console.error('Error getting registrations:', error);
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify({ error: 'Failed to get registrations' })
        };
    }
};
