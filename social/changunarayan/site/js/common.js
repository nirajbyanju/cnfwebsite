const defaultLanguage = 'en'; // Default language

// Configuration for all pages and their sections
const pageConfig = {
    home: [{ section: 'Home', containerId: 'contentContainer' }],
    ourinitiatives: [{ section: 'OurInitiatives', containerId: 'initiativesContainer' }],
    contact: [{ section: 'Contact', containerId: 'contentContainer' }],
    foooter: [{ section: 'foooter', containerId: 'footerContainer' }],
    gallery: [{ section: 'Gallery', containerId: 'contentContainer' }],
    about: [{ section: 'about', containerId: 'contentContainer' }]
};

// Retrieve the global language from localStorage or fallback to default
function getGlobalLanguage() {
    return localStorage.getItem('preferredLanguage') || defaultLanguage;
}

// Set the global language in localStorage
function setGlobalLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
}

// Function to fetch data from an API and cache it
async function fetchDataAndCache(apiUrl, cacheDuration = 60 * 1000) {
    const cacheKey = `${apiUrl}_cache`;
    const cachedData = localStorage.getItem(cacheKey);

    if (cachedData) {
        return JSON.parse(cachedData);
    }

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        localStorage.setItem(cacheKey, JSON.stringify(data));

        setTimeout(() => localStorage.removeItem(cacheKey), cacheDuration);

        return data;
    } catch (error) {
        console.error('Error fetching data:', error);
        throw error;
    }
}

// Function to decode HTML entities
function decodeHtml(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}

// Function to load content for a specific section
async function loadSectionContent(section, containerId) {
    const language = getGlobalLanguage();
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=${section}`;

    try {
        const data = await fetchDataAndCache(apiUrl);
        const container = document.getElementById(containerId);

        if (!container) {
            console.error(`Container with id '${containerId}' not found.`);
            return;
        }

        let content = '';
        data.forEach(obj => {
            switch (language) {
                case 'en':
                    content += decodeHtml(obj.LongTitle);
                    break;
                case 'np':
                    content += decodeHtml(obj.Contents);
                    break;
                case 'nl':
                    content += decodeHtml(obj.Contents2);
                    break;
                default:
                    content += decodeHtml(obj.LongTitle);
            }
        });

        container.innerHTML = content;
    } catch (error) {
        console.error(`Error loading content for ${section}:`, error);
    }
}

// Function to load a page template into contentContainer
async function loadContent(pageTemplate) {
    const language = getGlobalLanguage();
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=${pageTemplate}`;

    try {
        const data = await fetchDataAndCache(apiUrl);
        const contentContainer = document.getElementById('contentContainer');

        if (!contentContainer) {
            console.error("Container with id 'contentContainer' not found.");
            return;
        }

        let content = '';
        data.forEach(obj => {
            switch (language) {
                case 'en':
                    content += decodeHtml(obj.LongTitle);
                    break;
                case 'np':
                    content += decodeHtml(obj.Contents);
                    break;
                case 'nl':
                    content += decodeHtml(obj.Contents2);
                    break;
                default:
                    content += decodeHtml(obj.LongTitle);
            }
        });

        contentContainer.innerHTML = content;
    } catch (error) {
        console.error(`Error loading content for ${pageTemplate}:`, error);
    }
}

// Function to load all sections for the current page
function loadPageContent() {
    const currentPage = detectPage();
    const sections = pageConfig[currentPage];

    if (sections) {
        sections.forEach(({ section, containerId }) => {
            loadSectionContent(section, containerId);
        });
    } else {
        console.error(`No configuration found for the current page: ${currentPage}`);
    }
}

// Function to detect the current page
function detectPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop().split('.').shift();
    return page || 'home'; // Default to 'home' if no page is found
}

// Function to change the language
function changeLanguage(language, flagSrc) {
    setGlobalLanguage(language);

    const languageElement = document.getElementById('currentLanguageText');
    const flagElement = document.getElementById('currentFlag');
    if (languageElement && flagElement) {
        languageElement.innerText =
            language === 'en' ? 'English' : language === 'np' ? 'नेपाली' : 'Dutch';
        flagElement.src = flagSrc;
    }

    location.reload();
}

// Load footer content
async function loadFooterContent() {
    const language = getGlobalLanguage();
    const apiUrl = `/admin/pageContents/10279`;

    try {
        const data = await fetchDataAndCache(apiUrl);
        const footerContainer = document.getElementById('footerContainer');
        let footerContent = '';

        data.forEach(obj => {
            switch (language) {
                case 'en':
                    footerContent = obj.LongTitle;
                    break;
                case 'np':
                    footerContent = obj.Contents;
                    break;
                case 'nl':
                    footerContent = obj.Contents2;
                    break;
            }
        });

        footerContainer.innerHTML = decodeHtml(footerContent);
    } catch (error) {
        console.error('Error loading footer content:', error);
    }
}

// Initialize content on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedLanguage = getGlobalLanguage();

    const languageElement = document.getElementById('currentLanguageText');
    const flagElement = document.getElementById('currentFlag');
    if (languageElement && flagElement) {
        const flagPath = '/social/changunarayan/site/assets/images/flags/';
        languageElement.innerText =
            savedLanguage === 'en' ? 'English' : savedLanguage === 'np' ? 'नेपाली' : 'Dutch';
        flagElement.src =
            savedLanguage === 'en'
                ? flagPath + 'eng.png'
                : savedLanguage === 'np'
                    ? flagPath + 'nepali.png'
                    : flagPath + 'dutch.png';
    }

    loadPageContent();
    loadFooterContent();
});
