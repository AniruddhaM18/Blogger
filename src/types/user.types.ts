import { z } from "zod";

export const UserSchema = z.object({
    username: z.string().min(3),
    password : z.string().min(3)
});

export const LoginSchema = z.object({
    username : z.string().min(3),
    password: z.string().min(3)
})