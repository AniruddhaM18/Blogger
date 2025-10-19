import express from "express";
import { prisma } from "./prisma.js";
import { LoginSchema, UserSchema } from "./types/user.types.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

const JWT_SECRET : any = process.env.JWT_SECRET;

//user signup 
app.post("api/signup" , async(req, res ) => {
    try {
        const { username, password } = UserSchema.parse(req.body);
        
        const existingUser = await prisma.user.findUnique({
            where: { username }
        });
        if(existingUser) {
            return res.json({message: "User Already exists"})
        }
        const user = await prisma.user.create({
            data: {
                username,
                password
            }
        });
        const token = jwt.sign({username: user.username}, JWT_SECRET, {
            expiresIn: "1hr"
        });
        res.cookie("auth_token" , token , {
            httpOnly: true,
            secure: true,
            maxAge: 60 * 60 * 1000
        }).json({message: "User created Successfully", token , user})
    } catch(error) {
        console.log(error);
        res.json({error: "Couldn't create user"})
    }
})

//user signin
app.post("/api/signin", async(req, res) => {
   try {
    const { username, password } = LoginSchema.parse(req.body);
    
    const user = await prisma.user.findUnique({
        where: {
            username
        }
    });
    if(!user || user.password !== password) {
        return res.json({message: "Invalid Credential"})
    }
    const token = jwt.sign({username}, JWT_SECRET , {
        expiresIn : "1hr"
    }); 
    return res.cookie("auth_token", token, {
        httpOnly: true,
        secure: true,
        maxAge: 3600000
    }).json({message: "Login SuccessFull" , user});

   } catch (error) {
    console.log(error);
    res.json({error: "Internet Server Error"});
   }
});


//create a blog
app.post("/api/blogs/", async(req, res) => {
    const { title , content, authorId } = req.body;
    if(!title || !content || !authorId) 
        return res.json({message: "AuthorId, title & Content should be provided"});

    try {
         const blog = await prisma.blogs.create({
        data: {
            authorId,
            title,
            content
        }
    });
    res.json(blog);
    } catch {
        res.json({error: "Couldn't create blog"});
    }
});

//see all blogs 
app.get("/api/blogs/:userId", async(req , res) => {
    const userId = Number(req.params.userId);
    const blogs = await prisma.blogs.findMany({
        where: { id: userId }
    });
    res.json({message: "Blogs of User " , userId , " : " :  blogs})
});


//update blogs
app.put("/api/blogs/:id", async(req , res) => {
    const id = Number(req.params.id);
    const {title, content} = req.body;

    try {
        const blog = await prisma.blogs.update({
            where : {id},
            data: {
                title,
                content
            }
        });
        res.json({message: "Updated Blog : ", blog})
    } catch {
        res.json({error: "Couldn't update blog"});
    }
});

//delete blog
app.delete("/api/delete/:id", async(req, res) => {
    const blogId = Number(req.params.id);
    const { userId } = req.body; 
        try {
        
        const blog = await prisma.blogs.findUnique({
            where: {id : blogId}
        });

        if(!blog) {
            res.json({error: "Blog not found"});
        }

        if(blog?.authorId !== userId){
            res.json({message: "Not your blog, so cant delete"})
        }

        await prisma.blogs.delete({
            where: { id : blogId }
        });
        res.json({message : "Blog Deleted Successfully"});

    } catch {
        res.json({error: "Error deleting blog"});
    }
});


app.listen(3000 , ()=> console.log("Server running @Port: 3000"));



