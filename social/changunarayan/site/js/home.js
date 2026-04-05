const defaultLanguage = 'en'; // Default language is English

// Function to get the preferred language from localStorage
function getPreferredLanguage() {
    return localStorage.getItem('preferredLanguage') || defaultLanguage;
}

// Function to set the preferred language in localStorage
function setPreferredLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
}

// Function to get the flag source based on the language
function getFlagSource(language) {
    const flags = {
        en: 'social/changunarayan/site/assets/images/flags/eng.png',
        np: 'social/changunarayan/site/assets/images/flags/nepali.png',
        nl: 'social/changunarayan/site/assets/images/flags/dutch.png',
    };
    return flags[language] || flags.en;
}

// Decode HTML entities
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Common function to fetch content and handle responses
async function fetchContent(apiUrl, callback) {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        callback(data);
    } catch (error) {
        console.error(`Error fetching content from ${apiUrl}:`, error);
    }
}

// Function to load footer content
function loadFooterContent(language) {
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=foooter`;

    fetchContent(apiUrl, (data) => {
        const footerContainer = document.getElementById("footerContainer");
        if (footerContainer) {
            const defaultFooterContent = `
                <div class="footer-bottom">
                    <div class="container">
                        <div class="row">
                            <div class="col-md-6">
                                <p class="mb-0">&copy;2024 - All Rights Reserved by 
                                    <a href="home.html">Changunarayan Foundation</a>
                                </p>
                            </div>
                            <div class="col-md-6 text-md-end">
                                <div class="footer-policy">
                                    <p>Powered by : 
                                        <a href="https://asterinnovations.com/">Aster Innovations Pvt. Ltd.</a>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const content = data?.length > 0
                ? decodeHtml(data.map(obj => {
                    if (language === 'en') {
                        return obj.LongTitle || defaultFooterContent;
                    } else if (language === 'np') {
                        return obj.Contents || defaultFooterContent;
                    } else if (language === 'nl') {
                        return obj.Contents2 || defaultFooterContent;
                    }
                    return defaultFooterContent;
                }).join(''))
                : defaultFooterContent;

            footerContainer.innerHTML = content;
        }
    });
}

// Function to load initiatives content
function loadInitiativesContent(language) {
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=ourinitiatives`;

    fetchContent(apiUrl, (data) => {
        const nepaliInitiativesContainer = document.getElementById("NepaliInitiatives");
        const englishInitiativesContainer = document.getElementById("EnglishInitiatives");
        const dutchInitiativesContainer = document.getElementById("DutchInitiatives");

        if (nepaliInitiativesContainer && englishInitiativesContainer && dutchInitiativesContainer) {
            // Hide all containers initially
            nepaliInitiativesContainer.style.display = 'none';
            englishInitiativesContainer.style.display = 'none';
            dutchInitiativesContainer.style.display = 'none';

            if (language === 'en') {
                englishInitiativesContainer.style.display = 'block';
                englishInitiativesContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.LongTitle).join('') || 'No initiatives available in English'
                );
            } else if (language === 'np') {
                nepaliInitiativesContainer.style.display = 'block';
                nepaliInitiativesContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.Contents).join('') || 'नेपालीमा कुनै पहल उपलब्ध छैन'
                );
            } else if (language === 'nl') {
                dutchInitiativesContainer.style.display = 'block';
                dutchInitiativesContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.Contents2).join('') || 'Geen initiatieven beschikbaar in het Nederlands'
                );
            }
        } else {
            console.error("Initiatives containers not found.");
        }
    });
}

// Function to load news content
function loadNewsContent(language, containerId) {
    const apiUrl = `https://astercms.manageprojects.net/Cms/News/NewsReadUser?BranchID=700`;
    const newsContainer = document.getElementById(containerId);

    if (newsContainer) {
        newsContainer.innerHTML = '<div class="loading-indicator">Loading...</div>';
    }

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (newsContainer) {
                const newsContent = data.reverse().slice(0, 3).map(newsItem => createNewsCard(newsItem, language)).join('');

                // Wrap the news cards inside a `row` div for proper alignment
                newsContainer.innerHTML = `
                    <div class="row g-4">
                        ${newsContent}
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error("Error loading news:", error);
            if (newsContainer) {
                newsContainer.innerHTML = '<p>Failed to load news content. Please try again later.</p>';
            }
        });
}


function createNewsCard(newsItem, language) {
    const displayTitle = language === 'nl'
        ? newsItem.Uri || 'Geen titel beschikbaar'
        : newsItem[language === 'np' ? 'Duration' : 'ShortTitle'] || 'No Title';

    const createdDate = newsItem.CreatedDate
        ? new Date(newsItem.CreatedDate).toLocaleDateString()
        : 'Unknown';

    const imageUrl = "https://astercms.manageprojects.net" +newsItem.PageCmsimages?.[0]?.ImageUrl?.replace(/\\/g, '/') || 'default-image.jpg';

    const publishedText = getLocalizedTextFor('publishedOn', language);
    const continueReadingText = getLocalizedTextFor('continueReading', language);

    return `
        <div class="col-lg-4 col-md-6 col-sm-6">
            <article class="blog-single-box">
                <div class="inner-box">
                    <div class="blog-image">
                        <img src="${imageUrl}" alt="${displayTitle}" />
                    </div>
                    <div class="blog-content">
                        <h4 class="title">
                            <p class="truncate-text">
                                <a href="/CNF/NewsDetail?id=${newsItem.Id}">${decodeHtml(displayTitle)}</a>
                            </p>
                        </h4>
                        <span class="text-muted d-block">${publishedText}: ${createdDate}</span>
                        <a href="/CNF/NewsDetail?id=${newsItem.Id}" class="continue-reading">${continueReadingText}</a>
                    </div>
                </div>
            </article>
        </div>`;
}

// Helper to get localized text
function getLocalizedTextFor(key, language) {
    const translations = {
        publishedOn: {
            en: "Published on",
            np: "प्रकाशित मिति",
            nl: "Gepubliceerd op"
        },
        continueReading: {
            en: "Continue Reading",
            np: "पढ्दै जानुहोस्",
            nl: "Lees verder"
        }
    };
    return translations[key]?.[language] || key;
}

// Function to toggle language-specific content visibility
function changeLanguage(language) {
    const currentLanguage = getPreferredLanguage(); // Get stored language

    if (currentLanguage !== language) {
        setPreferredLanguage(language);
        location.reload(); // Reload only if the language is changed
        return; // Prevent further execution after reload
    }

    // Update UI only when the language is NOT changing
    document.getElementById('currentFlag').src = getFlagSource(language);
    document.getElementById('currentLanguageText').innerText =
        language === 'np' ? 'नेपाली' : language === 'nl' ? 'Dutch' : 'English';

    document.getElementById('nepaliContent').style.display = language === 'np' ? 'block' : 'none';
    document.getElementById('englishContent').style.display = language === 'en' ? 'block' : 'none';
    document.getElementById('dutchContent').style.display = language === 'nl' ? 'block' : 'none';

    loadContent(language);
}


// Load all content
function loadContent(language) {

    loadFooterContent(language);
    loadInitiativesContent(language);
    loadTestimonialContent(language);
    loadNewsContent(language, 'newsContainer');
}

// Initialize page content
document.addEventListener('DOMContentLoaded', () => {

    changeLanguage(getPreferredLanguage());
});


// Function to load initiatives content
function loadTestimonialContent(language) {
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=testimonial`;

    fetchContent(apiUrl, (data) => {
        const nepaliTestimonialContainer = document.getElementById("NepaliTestimonial");
        const englishTestimonialContainer = document.getElementById("EnglishTestimonial");
        const dutchTestimonialContainer = document.getElementById("DutchTestimonial");

        if (nepaliTestimonialContainer && englishTestimonialContainer && dutchTestimonialContainer) {
            // Hide all containers initially
            nepaliTestimonialContainer.style.display = 'none';
            englishTestimonialContainer.style.display = 'none';
            dutchTestimonialContainer.style.display = 'none';

            if (language === 'en') {
                englishTestimonialContainer.style.display = 'block';
                englishTestimonialContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.LongTitle).join('') || 'No testimonial available in English'
                );
            } else if (language === 'np') {
                nepaliTestimonialContainer.style.display = 'block';
                nepaliTestimonialContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.Contents).join('') || 'नेपालीमा कुनै पहल उपलब्ध छैन'
                );
            } else if (language === 'nl') {
                dutchTestimonialContainer.style.display = 'block';
                dutchTestimonialContainer.innerHTML = decodeHtml(
                    data.map(obj => obj.Contents2).join('') || 'Geen initiatieven beschikbaar in het Nederlands'
                );
            }
        } else {
            console.error("Testimonial containers not found.");
        }
    });
}
