import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function getAllPages({ PageSectionType }) {
    return await prisma.PageSection.findMany({
        where: {
            BranchID: 700n,
            PageSectionType: PageSectionType
        }
    });
}

async function getAllPageContentsByPageSectionType({ PageSectionType }) {
    return await prisma.PageContent.findMany({
        where: {
            PageSection: {
                BranchID: 700n,
                PageSectionType: PageSectionType
            }
        },
        include: {
            PageSection: {
                select: {
                    PageSectionID: true,
                    SectionCode: true
                }
            },
            PageCMSImage: true
        },
        orderBy: {
            ID: 'desc'
        }
    });
}
async function getPageContentByPageSectionsId(id) {
    return await prisma.PageContent.findMany({
        where: {
            PageSectionID: BigInt(id)
        }
    });
}



async function getPageContentImageByPageContentId(id) {
    if (!id || id === 'undefined') return [];

    return await prisma.PageCMSImage.findMany({
        where: {
            PageCmsID: BigInt(id)
        }
    });
}
async function findPageSection({ PageSectionType, SectionName }) {
    return await prisma.PageSection.findFirst({
        where: {
            BranchID: 700n,
            PageSectionType,
            SectionName
        }
    });
}

async function createPageSection({ PageSectionType, SectionName, SectionDescription }) {
    // Auto-generate SectionCode from SectionName (lowercase, hyphenated)
    const SectionCode = SectionName.toLowerCase().replace(/\s+/g, '');
    return await prisma.PageSection.create({
        data: {
            PageSectionType,
            SectionName,
            SectionDescription: SectionDescription || null,
            SectionCode,
            BranchID: 700n,
            OwnerID: 700n,
            PageID: 10016
        }
    });
}

async function createPageContent(data) {
    const { PageSectionID, ShortTitle, MediumTitle, LongTitle, Contents, Contents2, Duration, Uri, StartDate, EndDate } = data;
    if (!ShortTitle) {
        throw new Error("ShortTitle (English Title) is required");
    }
    return await prisma.PageContent.create({
        data: {
            PageSectionID: BigInt(PageSectionID),
            ShortTitle,
            MediumTitle,
            LongTitle,
            Contents,
            Contents2,
            Duration,
            Uri,
            StartDate: StartDate ? new Date(StartDate) : null,
            EndDate: EndDate ? new Date(EndDate) : null,
            BranchID: 700n,
            OwnerID: 700n,
            PageID: 10016
        }
    });
}
async function updatePageContent(data) {
    const { PageSectionID, ShortTitle, MediumTitle, LongTitle, Contents, Contents2, Duration, Uri, StartDate, EndDate } = data;
    if (!ShortTitle) {
        throw new Error("ShortTitle (English Title) is required");
    }
    return await prisma.PageContent.updateMany({
        where: {
            PageSectionID: BigInt(PageSectionID)
        },
        data: {
            ShortTitle,
            MediumTitle,
            LongTitle,
            Contents,
            Contents2,
            Duration,
            Uri,
            StartDate: StartDate ? new Date(StartDate) : null,
            EndDate: EndDate ? new Date(EndDate) : null,
            UpdatedDate: new Date()
        }
    });
}

async function deletePageSection(id) {
    const pageSectionID = BigInt(id);

    // 1. Find all Content IDs that belong to this section
    const contents = await prisma.PageContent.findMany({
        where: { PageSectionID: pageSectionID },
        select: { ID: true }
    });
    
    // Extract just the IDs into a list (e.g., [40500, 40490, ...])
    const contentIDs = contents.map(c => c.ID);

    // 2. Delete all images where PageCmsID matches any of our Content IDs
    if (contentIDs.length > 0) {
        await prisma.PageCMSImage.deleteMany({
            where: {
                PageCmsID: { in: contentIDs }
            }
        });
    }

    // 3. Delete all Content associated with this section
    await prisma.PageContent.deleteMany({
        where: { PageSectionID: pageSectionID }
    });

    // 4. Finally, delete the Section itself
    return await prisma.PageSection.delete({
        where: { PageSectionID: pageSectionID }
    });
}




async function uploadPageContentImage(data) {
    const { PageCmsID, ImageUrl } = data;
    return await prisma.PageCMSImage.create({
        data: {
            PageCmsID: BigInt(PageCmsID),
            ImageUrl,
            BranchID: 700n,
            OwnerID: 700n
        }
    });
}

async function deletePageContentImage(id) {
    return await prisma.PageCMSImage.delete({
        where: {
            ID: BigInt(id)
        }
    });
}

export default { getAllPages, getPageContentByPageSectionsId, getAllPageContentsByPageSectionType, getPageContentImageByPageContentId, findPageSection, createPageSection, createPageContent, updatePageContent, deletePageSection, uploadPageContentImage, deletePageContentImage }