// Cache objects to store fetched data
const projectsCache = {};
const contentCache = {};
const footerCache = {};

// Add event listeners to your language buttons to trigger the change
document.querySelectorAll('.language-switcher').forEach(button => {
    button.addEventListener('click', (event) => {
        const language = event.target.dataset.language;
        const flagSrc = getFlagSource(language);
        changeLanguage(language, flagSrc);
    });
});

// Retrieve the global language from localStorage or fallback to default ('en')
function getGlobalLanguage() {
    return localStorage.getItem('preferredLanguage') || defaultLanguage;
}

// Store the global language in localStorage
function setGlobalLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
}

// Initialize current language based on localStorage or default to 'en'
let currentLanguage = getGlobalLanguage();

// Function to handle language change from the navigation menu
function changeLanguage(language, flagSrc) {
    currentLanguage = language || defaultLanguage; // Default to 'en' if no language is provided

    // Store the selected language globally
    setGlobalLanguage(language);

    // Clear cached data when switching languages
    projectsCache[language] = null;
    contentCache[language] = null;
    footerCache[language] = null;

    // Update the language display and flag
    updateLanguageDisplay(language, flagSrc);

    // Reload content and footer based on selected language
    loadLanguageContent(language);

    location.reload();
}

// Function to update the language display in the navigation menu
function updateLanguageDisplay(language, flagSrc) {
    const currentFlag = document.getElementById('currentFlag');
    const currentLanguageText = document.getElementById('currentLanguageText');

    // Update the flag image and language text
    if (currentFlag) currentFlag.src = flagSrc;
    if (currentLanguageText) currentLanguageText.innerText = getLanguageText(language);
}

// Helper function to get the language name
function getLanguageText(language) {
    switch (language) {
        case 'en': return 'English';
        case 'np': return 'नेपाली';
        case 'nl': return 'Dutch';
        default: return 'English';
    }
}

// Function to return the localized field based on language
function getLocalizedField(project, language) {
    switch (language) {
        case 'en': return project.ShortTitle || 'No Title Available';
        case 'np': return project.Duration || 'सामग्री उपलब्ध छैन';
        case 'nl': return project.Uri || 'Inhoud niet beschikbaar';
        default: return project.ShortTitle || 'No Title Available';
    }
}

// Fetch projects data from the API
async function fetchProjectsData(apiUrl) {
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .catch(error => {
            console.error('Error fetching projects data:', error);
            throw error;
        });
}

// Function to display all projects data in the container
function displayProjects(data, language, searchQuery = '') {
    const projectsContainer = document.getElementById('projectsContainer');
    if (!projectsContainer) {
        console.error('Error: "projectsContainer" not found.');
        return;
    }

    if (!data || data.length === 0) {
        projectsContainer.innerHTML = '<p class="text-warning">No projects available at the moment.</p>';
        return;
    }

    // Filter the data based on the search query
    const filteredData = data.filter(project => {
        const shortTitle = project.ShortTitle || 'No Title Available';
        return shortTitle.toLowerCase().includes(searchQuery.toLowerCase());
    });

    // Generate project items HTML (without individual rows)
    const projectsHTML = filteredData.map(project => {
        const shortTitle = project.ShortTitle || 'No Title Available';
        // Prepend full URL to the image URL
        const imageUrl = "https://astercms.manageprojects.net" + project.PageCmsimages?.[0]?.ImageUrl?.replace(/\\/g, '/');
        const localizedField = getLocalizedField(project, language);

        return `
            <div class="col-lg-4 col-md-6 col-sm-6 grid-item ${localizedField.toLowerCase().replace(/\s+/g, '')}">
                <div class="case-single-item overlay-anim1">
                    <img class="img" src="${imageUrl}" alt="${localizedField}">
                    <div class="case-info">
                        <h4 class="title">
                            <a href="/CNF/ProjectDetail?id=${project.Id}" >${localizedField}</a>
                        </h4>
                    </div>
                </div>
            </div>
        `;
    }).join(''); 



    // Wrap all project items inside a single `.row.image_load`
    projectsContainer.innerHTML = `
        <div class="row image_load">
            ${projectsHTML}
        </div>
    `;
}




// Load projects and display them
async function loadProjects(language, searchQuery = '') {
    language = language || currentLanguage;

    // Check if data is cached
    if (projectsCache[language]) {
        displayProjects(projectsCache[language], language, searchQuery);
        return;
    }

    //const apiUrl = 'https://localhost:7024/Cms/Projects/ProjectsReadUser?BranchID=700';

    const apiUrl = 'https://astercms.manageprojects.net/Cms/Projects/ProjectsReadUser?BranchID=700';

    try {
        const data = await fetchProjectsData(apiUrl);
        projectsCache[language] = data; // Cache the data
        displayProjects(data, language, searchQuery);
    } catch (error) {
        const projectsContainer = document.getElementById('projectsContainer');
        if (projectsContainer) {
            projectsContainer.innerHTML = '<p class="text-danger">Failed to load projects. Please try again later.</p>';
        }
    }
}

// Load content based on language with caching
async function loadContent(language) {
    if (contentCache[language]) {
        updateContent(contentCache[language], language);
        return;
    }

    //const apiUrl = `https://localhost:7024/api/PageContentsApi?id=10016&SectionName=projects`;

    const apiUrl = 'https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=projects';

    try {
        const data = await fetch(apiUrl).then(response => response.ok ? response.json() : Promise.reject('Failed to load content'));
        contentCache[language] = data; // Cache the content
        updateContent(data, language);
    } catch (error) {
        console.error('Error loading content:', error);
    }


    loadProjects(language);
}

// Load footer content based on language with caching
async function loadFooterContent(language) {
    if (footerCache[language]) {
        updateFooter(footerCache[language], language);
        return;
    }

   // const apiUrl = `https://localhost:7024/api/PageContentsApi?id=10016&SectionName=foooter`;

    const apiUrl = 'https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=foooter';

    try {
        const data = await fetch(apiUrl).then(response => response.ok ? response.json() : Promise.reject('Failed to load footer content'));
        footerCache[language] = data; // Cache the footer content
        updateFooter(data, language);
    } catch (error) {
        console.error('Fetch error for footer:', error);
    }
}

// Helper functions to update content and footer
function updateContent(data, language) {
    const contentContainer = document.getElementById("contentContainer");
    if (contentContainer && Array.isArray(data)) {
        const content = data.map(obj => {
            switch (language) {
                case 'en': return obj.LongTitle || '';
                case 'np': return obj.Contents || '';
                case 'nl': return obj.Contents2 || '';
                default: return obj.LongTitle || '';
            }
        }).join('');
        contentContainer.innerHTML = decodeHtml(content);
    }
}

function updateFooter(data, language) {
    const footerContainer = document.getElementById("footerContainer");
    if (footerContainer && Array.isArray(data)) {
        footerContainer.innerHTML = data.map(obj => {
            switch (language) {
                case 'en': return decodeHtml(obj.LongTitle);
                case 'np': return decodeHtml(obj.Contents);
                case 'nl': return decodeHtml(obj.Contents2);
                default: return decodeHtml(obj.LongTitle);
            }
        }).join('');
    }
}

// Function to decode HTML entities
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Function to get the flag source based on the language
function getFlagSource(language) {
    switch (language) {
        case 'en': return 'assets/images/flags/eng.png';
        case 'np': return 'assets/images/flags/nepali.png';
        case 'nl': return 'assets/images/flags/dutch.png';
        default: return 'assets/images/flags/eng.png';
    }
}

// Load all language content (Projects, Content, Footer) concurrently
async function loadLanguageContent(language) {
    const flagSrc = getFlagSource(language);

    // Set up initial UI with placeholders
    const projectsContainer = document.getElementById('projectsContainer');
    const contentContainer = document.getElementById('contentContainer');
    const footerContainer = document.getElementById('footerContainer');

    if (projectsContainer) projectsContainer.innerHTML = '<p>Loading projects...</p>';
    if (contentContainer) contentContainer.innerHTML = '<p>Loading content...</p>';
    if (footerContainer) footerContainer.innerHTML = '<p>Loading footer...</p>';

    // Use Promise.all to fetch all data concurrently
    await Promise.all([
        loadContent(language),
        loadFooterContent(language)
    ]);

    // After all data is loaded, update the UI language
    updateLanguageDisplay(language, flagSrc);
}

// Initialize the page with the language from localStorage
document.addEventListener('DOMContentLoaded', () => {
    currentLanguage = getGlobalLanguage(); // Get preferred language
    console.log('Initializing with language:', currentLanguage);

    loadLanguageContent(currentLanguage);
});
