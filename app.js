import express from "express"
import mainRoutes from "./routes/main.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express()

// Body parsing middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Setup view engine to render HTML
app.set('view engine', 'ejs');
app.set('views', './views');

// Static files
app.use('/social', express.static('social'));
app.use('/dashboard-assets', express.static('views/admin/dashboard'));

// Use the separate route files
app.use('/', mainRoutes);
app.use('/', userRoutes);

// Redirects are handled within mainRoutes
const port = process.env.PORT || 3003;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})


export default app;


