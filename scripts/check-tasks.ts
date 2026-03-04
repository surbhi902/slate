import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTasks() {
    const { data, error } = await supabase
        .from('tasks')
        .select('id, title, description')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error('Error fetching tasks:', error.message);
        return;
    }

    console.log('Latest tasks:');
    console.log(JSON.stringify(data, null, 2));
}

checkTasks();
