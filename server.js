const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const USERS_FILE = "./data/users.json";
const POSTS_FILE = "./data/posts.json";
const COMMENTS_FILE = "./data/comments.json";

// Home Route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Register User
app.post("/register", (req, res) => {
    let users = JSON.parse(fs.readFileSync(USERS_FILE));

    const newUser = {
        id: Date.now(),
        username: req.body.username,
        email: req.body.email,
        password: req.body.password,
        bio: req.body.bio || "",
        followers: [],
        following: []
    };

    users.push(newUser);

    fs.writeFileSync(
        USERS_FILE,
        JSON.stringify(users, null, 2)
    );

    res.json({
        message: "User Registered Successfully",
        user: newUser
    });
});

// Login User
app.post("/login", (req, res) => {
    let users = JSON.parse(fs.readFileSync(USERS_FILE));

    const user = users.find(
        u =>
            u.email === req.body.email &&
            u.password === req.body.password
    );

    if (user) {
        res.json({
            message: "Login Successful",
            user
        });
    } else {
        res.status(401).json({
            message: "Invalid Credentials"
        });
    }
});

// Get User Profile
app.get("/profile/:username", (req, res) => {
    let users = JSON.parse(fs.readFileSync(USERS_FILE));

    const user = users.find(
        u => u.username === req.params.username
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.json(user);
});

// Create Post
app.post("/post", (req, res) => {
    let posts = JSON.parse(fs.readFileSync(POSTS_FILE));

    const newPost = {
        id: Date.now(),
        user: req.body.user,
        content: req.body.content,
        likes: 0
    };

    posts.push(newPost);

    fs.writeFileSync(
        POSTS_FILE,
        JSON.stringify(posts, null, 2)
    );

    res.json({
        message: "Post Created Successfully",
        post: newPost
    });
});

// Get All Posts
app.get("/posts", (req, res) => {
    let posts = JSON.parse(fs.readFileSync(POSTS_FILE));
    res.json(posts);
});

// Like Post
app.post("/like/:id", (req, res) => {
    let posts = JSON.parse(fs.readFileSync(POSTS_FILE));

    const post = posts.find(
        p => p.id == req.params.id
    );

    if (!post) {
        return res.status(404).json({
            message: "Post not found"
        });
    }

    post.likes++;

    fs.writeFileSync(
        POSTS_FILE,
        JSON.stringify(posts, null, 2)
    );

    res.json({
        message: "Post liked successfully",
        likes: post.likes
    });
});

// Add Comment
app.post("/comment/:id", (req, res) => {
    let comments = JSON.parse(
        fs.readFileSync(COMMENTS_FILE)
    );

    const newComment = {
        id: Date.now(),
        postId: Number(req.params.id),
        user: req.body.user,
        text: req.body.text
    };

    comments.push(newComment);

    fs.writeFileSync(
        COMMENTS_FILE,
        JSON.stringify(comments, null, 2)
    );

    res.json({
        message: "Comment added successfully",
        comment: newComment
    });
});

// Get Comments for Post
app.get("/comments/:id", (req, res) => {
    let comments = JSON.parse(
        fs.readFileSync(COMMENTS_FILE)
    );

    const postComments = comments.filter(
        c => c.postId == req.params.id
    );

    res.json(postComments);
});

// Follow User
app.post("/follow", (req, res) => {
    let users = JSON.parse(
        fs.readFileSync(USERS_FILE)
    );

    const { follower, following } = req.body;

    const followerUser = users.find(
        u => u.username === follower
    );

    const followingUser = users.find(
        u => u.username === following
    );

    if (!followerUser || !followingUser) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    if (!followerUser.following.includes(following)) {
        followerUser.following.push(following);
    }

    if (!followingUser.followers.includes(follower)) {
        followingUser.followers.push(follower);
    }

    fs.writeFileSync(
        USERS_FILE,
        JSON.stringify(users, null, 2)
    );

    res.json({
        message: `${follower} is now following ${following}`
    });
});

// Start Server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});