import { Router } from "express";
import blogController from "../controller/blog.controller.js";

const router = Router();

router.get('/', (req, res) => {
    res.render('home');
});

router.get('/about', (req, res) => {
    res.render('about');
})

router.get('/initiatives', (req, res) => {
    res.render('initiatives');
})

router.get('/projects', (req, res) => {
    res.render('projects');
})

router.get('/project', (req, res) => {
    res.redirect('/projects');
})

router.get('/project-detail', (req, res) => {
    res.render('project-detail');
})


router.get('/gallery', (req, res) => {
    res.render('gallery');
})

router.get('/news', (req, res) => {
    res.render('news');
});

router.get('/news-detail', (req, res) => {
    res.render('news-detail');
});

router.get('/contact', (req, res) => {
    res.render('contact');
})

router.get('/blogs', (req, res) => {
    res.redirect('/news');
});

router.get('/news/:id', blogController.getBlog);

router.get('/blog/:id', (req, res) => {
    res.redirect(`/news/${req.params.id}`);
});

export default router;
