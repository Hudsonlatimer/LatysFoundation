const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

exports.handler = async (event, context) => {
    // Enable CORS
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, STRATEGY, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers };
    }

    try {
        const { data, error } = await supabase
            .from('merch_inventory')
            .select('*');

        if (error) throw error;

        // Transform into the format the frontend expects
        const inventory = {};
        data.forEach(item => {
            inventory[item.id] = { name: item.name, stock: item.stock };
        });

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(inventory)
        };
    } catch (error) {
        console.error('Inventory Fetch Error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Failed to fetch inventory' })
        };
    }
};
