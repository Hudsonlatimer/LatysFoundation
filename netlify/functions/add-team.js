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
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const data = JSON.parse(event.body);
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        if (data.password !== adminPassword) {
            return {
                statusCode: 401,
                body: JSON.stringify({ error: 'Invalid password' })
            };
        }

        // Read current registrations - start with initial teams
        let registrations = [...INITIAL_REGISTRATIONS];
        const logPath = path.join(process.env.LAMBDA_TASK_ROOT || __dirname, '../../registrations.log');

        try {
            if (fs.existsSync(logPath)) {
                const content = fs.readFileSync(logPath, 'utf-8');
                const lines = content.split('\n').filter(line => line.trim() !== '');
                registrations = lines.map(line => JSON.parse(line));
            }
        } catch (e) {
            console.log('Using initial registrations for add-team');
        }

        if (registrations.length >= 10) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Tournament is full (10 teams max)' })
            };
        }

        // Create new team entry
        const newTeam = {
            donation_id: 'FORE-' + Date.now(),
            timestamp: new Date().toISOString(),
            amount: 400,
            stripe_payment_intent: 'admin_added_' + Date.now(),
            team_name: data.team_name,
            captain: {
                name: data.captain_name,
                email: data.captain_email
            },
            team_members: data.team_members || [],
            status: 'success'
        };

        // Try to append to registrations log
        let writeSuccess = false;
        try {
            fs.appendFileSync(logPath, JSON.stringify(newTeam) + '\n');
            writeSuccess = true;
            console.log('Team saved to registrations.log');
        } catch (e) {
            console.log('Could not write to registrations.log:', e.message);
            console.log('Team data (not persisted):', newTeam);
        }

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: true,
                team: newTeam,
                persisted: writeSuccess,
                message: writeSuccess ? 'Team added successfully' : 'Team added (note: data may not persist in serverless environment)'
            })
        };
    } catch (error) {
        console.error('Error adding team:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to add team' })
        };
    }
};
