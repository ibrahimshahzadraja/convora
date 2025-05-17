import {z} from 'zod';

export const createChatSchema = z.object({
    chatname: z.string().min(6, {message: 'Chatname must be at least 6 characters long.'}).max(20, {message: 'Chatname must be at most 20 characters long.'}),
    password: z.string().min(8, {message: 'Password must be at least 8 characters long.'}).max(20, {message: 'Password must be at most 20 characters long.'}),
});