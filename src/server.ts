import express from "express";
import { prisma } from "./prisma.js";
import dotenv from "dotenv";
import { LoginSchema, UserSchema } from "./types/user.types.js";
import jwt from "jsonwebtoken";
dotenv.config();

const app = express();
app.use(express.json());

const JWT_SECRET : any = process.env.JWT_SECRET

//signup endpoint

app.post("/api/signup" , async (req, res) => {
    try {
        const { username, password } = UserSchema.parse(req.body);

        const existingUser = await prisma.user.findUnique({
            where: { username }
        })
        if(existingUser) {
            return res.json({message: "User already exists"});
        }

        const user = await prisma.user.create({
            data: { username, password }
        })

        const token = jwt.sign({username: user.username}, JWT_SECRET, {
            expiresIn: "1h"
        })

        res.cookie("auth_token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 60*60*1000
        }).json({message: "User created SuccessfullY", token, user})
    } catch(error){
        console.log(error);
        res.json({error: "Couldn't Signup User"})
    }
});

//signin endpoint

app.post("/api/signin", async(req, res ) => {
    try{
        const { username, password } = LoginSchema.parse(req.body);
        
        const user = await prisma.user.findUnique({
            where: { username }
        });
        if(!user || user.password !== password) {
            return res.json({message: "Wrong Credentials"})
        }
        const token = jwt.sign({username : user.username}, JWT_SECRET, {
            expiresIn: "1hr"
        });
        res.cookie("auth_token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 60*60*1000
        }).json({message: "Login Successfull", token, user})

    }catch(err){
        console.log(err);
        res.json({error: "Could not login, badluck"})
    }
})

//create a blog
app.post("/api/blogs", async(req , res) => {
    try{
        const { title, content, authorId } = req.body;
        if(!title || !content ||! authorId) {
            return res.json({message: "Title, authorId, content reqd"});
        }

        const blog = await prisma.blogs.create({
            data: {
                title,
                content,
                authorId
            }
        });
        res.json({message: "Blog Created" , blog});
    }catch(err) {
        console.log(err);
        res.json({message: "Couldnt create blog"});
    }
});

//see all blogs
app.get("/api/blogs/:userId", async(req , res) => {
    try{
        const userId = Number(req.params.userId);
        const blogs = await prisma.blogs.findMany({
            where: {id: userId}
        })
        res.json({message: "All blogs are ", blogs})
    }catch(err) {
        console.log(err);
        res.json({error: "Could not fetch blogs"})
    }
});

//update blog
app.put("/api/blogs/:id", async(req , res) => {
    try {
        const id = Number(req.params.id)
        const { title, content } = req.body;
        const blog = await prisma.blogs.update({
            where: {id},
            data: {
                title,
                content
            }
        });
        res.json({message: "Blog updated Successfully", blog})
    }catch(err) {
        console.log(err);
        res.json({error: "Couldnt update"});
    }
});

//delete blog

app.delete("/api/blogs/:id", async(req , res) => {
    try {
        const blogId = Number(req.params.id);
        const { userId } = req.body;
        const blog = await prisma.blogs.findUnique({
            where: {id : blogId}
        });
        if(!blog) {
            return res.json({message: "Blog not found"})
        }

        if(blog?.authorId !== userId) {
            return res.json({message: "Not your blog, so can't delete"})
        }

        await prisma.blogs.delete({
            where: {id: blogId}
        }); 
        res.json({message: "Blog deleted Successfully"})
    }catch(err) {
        console.log(err);
        res.json({error: "Blog failed at deleting"})
    }
});
