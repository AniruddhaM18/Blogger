import jwt from "jsonwebtoken";
import { type Request, type Response, type NextFunction } from "express";
import { prisma } from "../prisma.js";

const JWT_SECRET = process.env.JWT_SECRET;

interface JwtPayload {
    username : string
}

declare global {
    namespace Express{
        interface Request {
            user?: {
                id: number,
                username: string
            };
        }
    }
}

export const authMiddleware = async (
    req: Request,
    res: Response,
    next : NextFunction
    ) => {
        try{
            //read token from cookies
            const token = req.cookies?.auth_token;
            if(!token){
                return res.json({message: "No token provided"})
            }

            //verify token
            const decoded = jwt.verify(token, JWT_SECRET!) as JwtPayload;

            //find user in db
            const user = await prisma.user.findUnique({
                where: {
                    username : decoded.username
                },
            });

            if(!user) {
                return res.json({message: "Invalid token for user"})
            }

            //attach userInfo to request
            req.user = {
                id : user.id,
                username : user.username
            }
         } catch (error) {
            console.log(error);
            res.json({error: "Unauthorized"})
        }
    };

