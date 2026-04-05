import blogModel from "../models/blog.js";

function getAllBlogs(req, res) {
    const blogs = blogModel.getAllBlogs();
    res.render("blog-list", { blogs });
}

function getBlog(req, res) {
    // 1. Get the blog ID from the URL
    const blogId = req.params.id;

    // 2. Ask the Model for specific blog
    const blog = blogModel.getBlogById(blogId);

    // 3. Check if blog exists
    if (blog) {
        // Send blog to View for display
        res.render('blog-detail', { blog: blog });
    } else {
        // Blog not found
        res.status(404).send('Blog not found!');
    }
}


export default { getAllBlogs, getBlog }