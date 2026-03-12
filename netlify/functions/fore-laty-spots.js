const { createClient } = require('@supabase/supabase-js');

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

        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

        let spotsTaken = 5; // Fallback to initial 5 teams
        let totalSpots = 10;

        if (supabaseUrl && supabaseAnonKey) {
            const supabase = createClient(supabaseUrl, supabaseAnonKey);

            const { count, error } = await supabase
                .from('fore_laty_registrations')
                .select('*', { count: 'exact' });

            if (!error && count !== null) {
                spotsTaken = count;
            } else if (error) {
                console.log('Supabase count error, using fallback:', error.message);
            }
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                spots_taken: spotsTaken,
                total_spots: totalSpots,
                spots_remaining: Math.max(0, totalSpots - spotsTaken)
            })
        };
    } catch (error) {
        console.error('Error getting spots:', error);
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify({ error: 'Failed to get spots count' })
        };
    }
};
