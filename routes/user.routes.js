import { Router } from "express";
import userController from "../controller/user.controller.js";
import pageController from "../controller/page.controller.js";
import { verifyToken, redirectIfAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../config/multer.js";

const router = Router();

router.get("/admin/login", redirectIfAuthenticated, (req, res) => {
    res.render("admin/login");
});

router.post("/admin/login", userController.login);

router.get("/admin/dashboard", verifyToken, (req, res) => {
    res.render("admin/dashboard/dashboard");
});

router.get("/admin/news", verifyToken, (req, res) => {
    res.render("admin/dashboard/news");
});

router.get("/admin/projects", verifyToken, (req, res) => {
    res.render("admin/dashboard/projects");
});

router.get("/admin/form", verifyToken, (req, res) => {
    res.render("admin/dashboard/form", { id: req.query.id, type: req.query.type });
});

router.get("/admin/logout", verifyToken, userController.logout);
router.get("/admin/pagesections", pageController.getAllPagesSections);
router.get("/admin/pagecontentsByPageSectionType", pageController.getAllPageContentsByPageSectionType);
router.post("/admin/pagecontentsByPageSectionType", verifyToken, pageController.createNewPageContentAndSection);
router.get("/admin/pagecontents/:id", pageController.getPageContentByPageSectionsId);
router.put("/admin/pagecontents/:id", verifyToken, pageController.updateContentBySectionId);
router.delete("/admin/pagesections/:id", verifyToken, pageController.deletePageSection);
router.get("/admin/pagecontentimage/:id", pageController.getPageContentImageByPageContentId);
router.post("/admin/pagecontentimage", verifyToken, upload.single('image'), pageController.uploadPageContentImage);
router.delete("/admin/pagecontentimage/:id", verifyToken, pageController.deletePageContentImage);

export default router;
