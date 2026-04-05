import pageModel from "../models/page.model.js";

async function getAllPagesSections(req, res) {
    const { PageSectionType } = req.query;
    const pages = await pageModel.getAllPages({ PageSectionType });
    const serializedPages = JSON.parse(JSON.stringify(pages, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));
    res.json(serializedPages);
}

async function getPageContentImageByPageContentId(req, res) {
    const { id } = req.params;
    const pageContentImage = await pageModel.getPageContentImageByPageContentId(id);
    const serializedPageContentImage = JSON.parse(JSON.stringify(pageContentImage, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));
    res.json(serializedPageContentImage);
}

async function getAllPageContentsByPageSectionType(req, res) {
    const { PageSectionType } = req.query;
    const pageContents = await pageModel.getAllPageContentsByPageSectionType({ PageSectionType });
    const serializedPageContents = JSON.parse(JSON.stringify(pageContents, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));
    res.json(serializedPageContents);
}
async function getPageContentByPageSectionsId(req, res) {
    const { id } = req.params;
    const pageContent = await pageModel.getPageContentByPageSectionsId(id);
    const serializedPageContent = JSON.parse(JSON.stringify(pageContent, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));
    res.json(serializedPageContent);
}


async function createNewPageContentAndSection(req, res) {
    try {
        const { PageSectionType, ShortTitle, MediumTitle, LongTitle, Contents, Contents2, Duration, Uri, StartDate, EndDate } = req.body;

        // 1. Create PageSection (SectionName = ShortTitle)
        const pageSection = await pageModel.createPageSection({
            PageSectionType,
            SectionName: ShortTitle,
            SectionDescription: MediumTitle
        });

        // 2. Create PageContent
        const pageContent = await pageModel.createPageContent({
            PageSectionID: pageSection.PageSectionID,
            ShortTitle,
            MediumTitle,
            LongTitle,
            Contents,
            Contents2,
            Duration,
            Uri,
            StartDate,
            EndDate
        });

        const serialized = JSON.parse(JSON.stringify(pageContent, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
        ));
        res.json({ success: true, data: serialized });
    } catch (err) {
        console.error("Creation error:", err);
        res.status(400).json({ success: false, message: err.message || "Failed to create content" });
    }
}

async function updateContentBySectionId(req, res) {
    try {
        const { id } = req.params;
        const { ShortTitle, MediumTitle, LongTitle, Contents, Contents2, Duration, Uri, StartDate, EndDate } = req.body;

        const pageContent = await pageModel.updatePageContent({
            PageSectionID: id,
            ShortTitle,
            MediumTitle,
            LongTitle,
            Contents,
            Contents2,
            Duration,
            Uri,
            StartDate,
            EndDate
        });

        res.json({ success: true, message: "Updated successfully" });
    } catch (err) {
        console.error("Update error:", err);
        res.status(400).json({ success: false, message: err.message || "Failed to update content" });
    }
}

async function deletePageSection(req, res) {
    try {
        const { id } = req.params;
        await pageModel.deletePageSection(id);
        res.json({ success: true, message: "Deleted successfully" });
    } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ success: false, message: "Failed to delete section" });
    }
}

async function uploadPageContentImage(req, res) {
    try {
        const { PageCmsID } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No image file uploaded" });
        }

        const imageUrl = `/AsterImages/brokers/changunarayan/${req.file.filename}`;

        const pageContentImage = await pageModel.uploadPageContentImage({
            PageCmsID,
            ImageUrl: imageUrl
        });

        // Serialize BigInt to strings for JSON
        const serializedData = JSON.parse(JSON.stringify(pageContentImage, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
        ));

        res.json({ success: true, data: serializedData });
    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ success: false, message: "Failed to upload image" });
    }
}

async function deletePageContentImage(req, res) {
    try {
        const { id } = req.params;
        await pageModel.deletePageContentImage(id);
        res.json({ success: true, message: "Image deleted successfully" });
    } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ success: false, message: "Failed to delete image" });
    }
}


export default { getAllPagesSections, getPageContentByPageSectionsId, getAllPageContentsByPageSectionType, getPageContentImageByPageContentId, createNewPageContentAndSection, updateContentBySectionId, deletePageSection, uploadPageContentImage, deletePageContentImage }

