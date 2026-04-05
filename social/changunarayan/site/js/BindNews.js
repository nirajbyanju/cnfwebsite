
let currentLanguage = getGlobalLanguage(); // Retrieve initial language from localStorage or fallback to default
let currentPage = 1; // Current page number
let itemsPerPage = 6; // Number of items to display per page

// Retrieve global language from localStorage or fallback to default
function getGlobalLanguage() {
    return localStorage.getItem('preferredLanguage') || defaultLanguage;
}

// Store the global language in localStorage
function setGlobalLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
}

// Function to handle language change from the navigation menu
function changeLanguage(language, flagSrc) {
    setGlobalLanguage(language); // Store the selected language in localStorage
    currentLanguage = getGlobalLanguage(); // Update the global language variable

    console.log("Second :      " + currentLanguage);

    // Update the language display and flag
    updateLanguageDisplay(language, flagSrc);

    // Reload content and footer based on selected language
    loadNews();
    loadContent();
    loadFooterContent();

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
        case 'en':
            return 'English';
        case 'np':
            return 'नेपाली';
        case 'nl':
            return 'Dutch';
        default:
            return 'English';
    }
}

function displayNews(data, searchQuery = '') {
    const newsContainer = document.getElementById('newsContainer');
    if (!newsContainer) {
        console.error('Error: "newsContainer" not found during displayNews execution.');
        return;
    }

    if (!data || data.length === 0) {
        newsContainer.innerHTML = '<p class="text-warning">No news available at the moment.</p>';
        return;
    }

    // Reverse data first to show latest at the top
    const reversedData = data.slice().reverse();

    // Filter after reversing
    const filteredData = reversedData.filter((news) =>
        getLocalizedField(news).toLowerCase().includes(searchQuery.toLowerCase())
    );

    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

    // Generate HTML
    const newsHTML = paginatedData.map((news) => {
        const title = getLocalizedField(news);
        const createdDate = news.CreatedDate ? new Date(news.CreatedDate).toLocaleDateString() : 'Unknown';
        const imageUrl = "https://astercms.manageprojects.net" + news.PageCmsimages?.[0]?.ImageUrl?.replace(/\\/g, '/');
        const publishedText = getLocalizedTextFor('publishedOn');
        const continueReadingText = getLocalizedTextFor('continueReading');

        return `
         <div class="col-lg-4 col-md-6 col-sm-6">
              <article class="blog-single-box">
                  <div class="inner-box">
                      <div class="blog-image">
                          <img src="${imageUrl}" alt="${title}" />
                      </div>
                      <div class="blog-content">
                          <h4 class="title">
                              <p class="truncate-text">
                                <a href="/CNF/NewsDetail?id=${news.Id}">${title}</a>                   
                              </p>
                          </h4>
                          <span class="text-muted d-block">${publishedText}: ${createdDate}</span>
                          <a href="/CNF/NewsDetail?id=${news.Id}" class="continue-reading">${continueReadingText}</a>
                      </div>
                  </div>
              </article>
          </div>
        `;
    }).join('');

    // Pagination
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginationHTML = `
        <ul class="pagination-menu mt-60 vxs-mt-40">
            ${Array.from({ length: totalPages }, (_, i) => {
        const pageNum = i + 1;
        return `<li><a href="#" class="${pageNum === currentPage ? 'current' : ''}" onclick="handlePageClick(${pageNum})">${pageNum}</a></li>`;
    }).join('')}
        </ul>
    `;

    newsContainer.innerHTML = `
        <section class="blog-section space bg-theme3">
            <div class="container">
                <div class="row gx-25 gy-25">${newsHTML}</div>
                ${paginationHTML}
            </div>
        </section>
    `;
}

// Helper to get localized text
function getLocalizedTextFor(key) {
    const translations = {
        en: { publishedOn: 'Published on', continueReading: 'Continue Reading' },
        np: { publishedOn: 'प्रकाशित मिति', continueReading: 'अधिक पढ्नुहोस्' },
        nl: { publishedOn: 'Geplaatst op', continueReading: 'Verder lezen' },
    };
    return translations[currentLanguage]?.[key] || translations['en'][key];
}

// Helper to get localized field
function getLocalizedField(news) {
    switch (currentLanguage) {
        case 'en':
            return news.ShortTitle || 'No Title Available';
        case 'np':
            return news.Duration || 'सामग्री उपलब्ध छैन';
        case 'nl':
            return news.Uri || 'Inhoud niet beschikbaar';
        default:
            return news.ShortTitle || 'No Title Available';
    }
}

// Handle page click
function handlePageClick(pageNum) {
    currentPage = pageNum;
    loadNews();
}

// Fetch news data
function fetchNewsData(apiUrl) {
    return fetch(apiUrl).then((response) => {
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        return response.json();
    });
}

// Load news
function loadNews(searchQuery = '') {
    // const apiUrl = '/Cms/News/NewsReadUser?BranchID=700';

    const apiUrl = `https://astercms.manageprojects.net/Cms/News/NewsReadUser?BranchID=700`;


    fetchNewsData(apiUrl)
        .then((data) => displayNews(data, searchQuery))
        .catch(() => {
            const newsContainer = document.getElementById('newsContainer');
            if (newsContainer) newsContainer.innerHTML = '<p class="text-danger">Failed to load news. Please try again later.</p>';
        });
}

// Load content
function loadContent() {
    // const apiUrl = `/api/PageContentsApi?id=10016&SectionName=news`;

    const apiUrl = 'https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=news';

    fetch(apiUrl)
        .then((response) => response.json())
        .then((data) => {
            const contentContainer = document.getElementById("contentContainer");
            if (contentContainer && Array.isArray(data)) {
                const content = data.map((obj) => {
                    return currentLanguage === 'en' ? obj.LongTitle : currentLanguage === 'np' ? obj.Contents : obj.Contents2 || '';
                }).join('');
                contentContainer.innerHTML = decodeHtml(content);
            }
        });
}

// Load footer content
function loadFooterContent() {
    //const apiUrl = `https://localhost:7024/api/PageContentsApi?id=10016&SectionName=foooter`;


    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=foooter`;
    fetch(apiUrl)
        .then((response) => response.json())
        .then((data) => {
            const footerContainer = document.getElementById("footerContainer");
            data.forEach((obj) => {
                const content = currentLanguage === 'en' ? obj.LongTitle : currentLanguage === 'np' ? obj.Contents : obj.Contents2 || '';
                footerContainer.innerHTML = decodeHtml(content);
            });
        });
}

// Decode HTML entities
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    updateLanguageDisplay(currentLanguage, getFlagSource(currentLanguage)); // Update language and flag on page load
    loadNews();
    loadContent();
    loadFooterContent();
});

// Function to get the flag source based on the language
function getFlagSource(language) {
    switch (language) {
        case 'en':
            return 'assets/images/flags/eng.png';  // Replace with the actual path
        case 'np':
            return 'assets/images/flags/nepali.png';  // Replace with the actual path
        case 'nl':
            return 'assets/images/flags/dutch.png';  // Replace with the actual path
        default:
            return 'assets/images/flags/eng.png';  // Default flag
    }
}
