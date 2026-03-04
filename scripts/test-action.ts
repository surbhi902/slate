import { createTask } from '../lib/actions/tasks';
import { getServerSession } from 'next-auth';
import { validateAuth } from '../lib/utils';
import { supabaseAdmin } from '../lib/supabase';

// We can't easily mock next-auth in a plain script for a Server Action.
// Let's just create a test function that mimics createTask exactly:

import { sanitizeInput } from '../lib/utils';

async function mockCreateTask(title: string, description: string) {
    const sanitizedTitle = sanitizeInput(title);
    const sanitizedDescription = description ? sanitizeInput(description) : null;

    return {
        original: { title, description },
        sanitized: { sanitizedTitle, sanitizedDescription }
    };
}

console.log(mockCreateTask("Test / task", "This is a / test with & and ' and \" and < >"));
