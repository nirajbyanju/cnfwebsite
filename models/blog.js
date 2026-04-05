const blogs = [
    {
        id: 1,
        title: "Blog 1",
        content: "Content 1",
        author: "Author 1"
    },
    {
        id: 2,
        title: "Blog 2",
        content: "Content 2",
        author: "Author 2"
    },
    {
        id: 3,
        title: "Blog 3",
        content: "Content 3",
        author: "Author 3"
    }
]

// Function to get all blogs
function getAllBlogs() {
    return blogs;  // Return all blogs
}

function getBlogById(id) {
    return blogs.find(blog => blog.id == id);  
}

export default { getAllBlogs, getBlogById }