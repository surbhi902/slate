import { describe, it, expect, vi } from 'vitest';
import { retryWithBackoff, sanitizeInput, validateTaskData } from './utils';

describe('retryWithBackoff', () => {
    it('should return result on first successful attempt', async () => {
        const fn = vi.fn().mockResolvedValue('success');

        const result = await retryWithBackoff(fn, 3, 100);

        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and succeed on second attempt', async () => {
        const fn = vi.fn()
            .mockRejectedValueOnce(new Error('First failure'))
            .mockResolvedValueOnce('success');

        const result = await retryWithBackoff(fn, 3, 100);

        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should throw error after max retries', async () => {
        const error = new Error('Persistent failure');
        const fn = vi.fn().mockRejectedValue(error);

        await expect(retryWithBackoff(fn, 3, 100)).rejects.toThrow('Persistent failure');
        expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should use exponential backoff delays', async () => {
        const fn = vi.fn()
            .mockRejectedValueOnce(new Error('Fail 1'))
            .mockRejectedValueOnce(new Error('Fail 2'))
            .mockResolvedValueOnce('success');

        const startTime = Date.now();
        await retryWithBackoff(fn, 3, 100);
        const duration = Date.now() - startTime;

        // Should have delays of 100ms and 200ms = 300ms total minimum
        expect(duration).toBeGreaterThanOrEqual(300);
        expect(fn).toHaveBeenCalledTimes(3);
    });
});

describe('sanitizeInput', () => {
    it('should escape HTML special characters', () => {
        const input = '<script>alert("xss")</script>';
        const result = sanitizeInput(input);

        expect(result).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    });

    it('should NOT escape ampersands (safe for normal text)', () => {
        const input = 'Tom & Jerry';
        const result = sanitizeInput(input);

        expect(result).toBe('Tom & Jerry');
    });

    it('should NOT escape single quotes (safe for normal text)', () => {
        const input = "It's a test";
        const result = sanitizeInput(input);

        expect(result).toBe("It's a test");
    });

    it('should NOT escape forward slashes (safe for normal text)', () => {
        const input = 'Date: 12/25/2023';
        const result = sanitizeInput(input);

        expect(result).toBe('Date: 12/25/2023');
    });

    it('should handle empty string', () => {
        const result = sanitizeInput('');

        expect(result).toBe('');
    });

    it('should handle string with no special characters', () => {
        const input = 'Hello World 123';
        const result = sanitizeInput(input);

        expect(result).toBe('Hello World 123');
    });

    it('should escape only dangerous HTML characters', () => {
        const input = '<div class="test">Tom & Jerry\'s R&D: 12/25/2023</div>';
        const result = sanitizeInput(input);

        expect(result).toBe('&lt;div class=&quot;test&quot;&gt;Tom & Jerry\'s R&D: 12/25/2023&lt;/div&gt;');
    });

    it('should preserve common punctuation and symbols', () => {
        const input = "Don't worry & be happy! It's 50/50 @ 3:30 PM.";
        const result = sanitizeInput(input);

        expect(result).toBe("Don't worry & be happy! It's 50/50 @ 3:30 PM.");
    });
});

describe('validateTaskData', () => {
    describe('title validation', () => {
        it('should accept valid title (1-200 characters)', () => {
            const result = validateTaskData({ title: 'Valid Task Title' });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should reject empty title', () => {
            const result = validateTaskData({ title: '' });

            expect(result.valid).toBe(false);
            expect(result.errors.title).toBe('Title must be at least 1 character');
        });

        it('should reject title longer than 200 characters', () => {
            const longTitle = 'a'.repeat(201);
            const result = validateTaskData({ title: longTitle });

            expect(result.valid).toBe(false);
            expect(result.errors.title).toBe('Title must be at most 200 characters');
        });

        it('should accept title with exactly 200 characters', () => {
            const title = 'a'.repeat(200);
            const result = validateTaskData({ title });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should accept title with exactly 1 character', () => {
            const result = validateTaskData({ title: 'a' });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });
    });

    describe('description validation', () => {
        it('should accept valid description (0-2000 characters)', () => {
            const result = validateTaskData({
                title: 'Task',
                description: 'This is a valid description'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should accept empty description', () => {
            const result = validateTaskData({
                title: 'Task',
                description: ''
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should accept null description', () => {
            const result = validateTaskData({
                title: 'Task',
                description: null
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should reject description longer than 2000 characters', () => {
            const longDescription = 'a'.repeat(2001);
            const result = validateTaskData({
                title: 'Task',
                description: longDescription
            });

            expect(result.valid).toBe(false);
            expect(result.errors.description).toBe('Description must be at most 2000 characters');
        });

        it('should accept description with exactly 2000 characters', () => {
            const description = 'a'.repeat(2000);
            const result = validateTaskData({
                title: 'Task',
                description
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });
    });

    describe('status validation', () => {
        it('should accept valid status "todo"', () => {
            const result = validateTaskData({
                title: 'Task',
                status: 'todo'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should accept valid status "in-progress"', () => {
            const result = validateTaskData({
                title: 'Task',
                status: 'in-progress'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should accept valid status "done"', () => {
            const result = validateTaskData({
                title: 'Task',
                status: 'done'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should reject invalid status', () => {
            const result = validateTaskData({
                title: 'Task',
                status: 'invalid-status'
            });

            expect(result.valid).toBe(false);
            expect(result.errors.status).toBe('Status must be one of: todo, in-progress, done');
        });
    });

    describe('combined validation', () => {
        it('should validate all fields together', () => {
            const result = validateTaskData({
                title: 'Valid Task',
                description: 'Valid description',
                status: 'todo'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });

        it('should return multiple errors when multiple fields are invalid', () => {
            const result = validateTaskData({
                title: '',
                description: 'a'.repeat(2001),
                status: 'invalid'
            });

            expect(result.valid).toBe(false);
            expect(result.errors.title).toBeDefined();
            expect(result.errors.description).toBeDefined();
            expect(result.errors.status).toBeDefined();
        });

        it('should handle partial data validation', () => {
            const result = validateTaskData({
                description: 'Just a description'
            });

            expect(result.valid).toBe(true);
            expect(result.errors).toEqual({});
        });
    });
});
