document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM fully loaded and parsed');

    const currentLanguage = getGlobalLanguage();
    updateCurrentLanguageUI(currentLanguage);

    const newsId = getQueryParam('id');
    if (!newsId) {
        console.error('No news ID found in the URL.');
        displayError('News not found.');
        return;
    }

    const apiBaseUrl = "https://astercms.manageprojects.net";
    const newsEndpoint = `${apiBaseUrl}/Cms/News/NewsReadUser?BranchID=700&Id=${newsId}`;
    console.log('API Endpoint:', newsEndpoint);

    fetchNewsDetails(newsEndpoint)
        .then((data) => {
            if (data && data.length > 0) {
                console.log('Fetched News Data:', data[0]);
                displayNewsDetails(data[0]);
            } else {
                displayError('No news details found.');
            }
        })
        .catch((error) => {
            console.error('Error fetching news details:', error);
            displayError('Error loading news details. Please try again later.');
        });

    loadFooterContent(currentLanguage);
});

async function fetchNewsDetails(apiUrl) {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching news details:', error);
        throw error;
    }
}

const translations = {
    en: {
        home: "Home",
        news: "News",
        backToNews: "Back to News",
    },
    np: {
        home: "गृहपृष्ठ",
        news: "समाचार",
        backToNews: "समाचारमा फर्कनुहोस्",
    },
    nl: {
        home: "Startpagina",
        news: "Nieuws",
        backToNews: "Terug naar Nieuws",
    },
};

function displayNewsDetails(news) {
    if (!news) {
        displayError('News details not available.');
        return;
    }

    const userLanguage = getGlobalLanguage();
    let contentToDisplay = '';
    let titleToDisplay = '';
    const languageTexts = translations[userLanguage] || translations.en;

    switch (userLanguage) {
        case 'en':
            contentToDisplay = news.LongTitle || '<p>No details available in English.</p>';
            titleToDisplay = news.ShortTitle || 'No title available';
            break;
        case 'np':
            contentToDisplay = news.Contents || '<p>नेपालीमा कुनै विवरण उपलब्ध छैन।</p>';
            titleToDisplay = news.Duration || 'कुनै शीर्षक उपलब्ध छैन';
            break;
        case 'nl':
            contentToDisplay = news.Contents2 || '<p>Geen details beschikbaar in het Nederlands.</p>';
            titleToDisplay = news.Uri || 'Geen titel beschikbaar';
            break;
        default:
            contentToDisplay = '<p>Language not supported.</p>';
            titleToDisplay = 'Language not supported';
    }

    const decodedContent = decodeHtml(contentToDisplay);
    const newsDetailContainer = document.getElementById('newsDetailContainer');
    if (!newsDetailContainer) {
        console.error('newsDetailContainer not found in the DOM.');
        return;
    }

    const imageUrl = "https://astercms.manageprojects.net" + news.PageCmsimages?.[0]?.ImageUrl?.replace(/\\/g, '/');

    newsDetailContainer.innerHTML = `
        <section class="breadcrumb-section">
            <div class="bg bg-image" style="background-image: url(/social/changunarayan/site/assets/images/bg-img/breadcrumb.jpg)"></div>
            <div class="container">
                <div class="title-outer">
                    <div class="page-title">
                        <h5 class="title">${titleToDisplay}</h5>
                        <ul class="page-breadcrumb">
                            <li><a href="home.html">${languageTexts.home}</a></li>
                            <li><a href="news.html">${languageTexts.news}</a></li>                        
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        <section class="news-details space bg-white">
            <div class="container">
                <div class="details__content">
                    <div class="details-image br-10 overflow-hidden mb-30">
                        <img src="${imageUrl || 'assets/images/about/about.jpg'}" alt="${titleToDisplay}">
                    </div>
                    <h3 class="title">${titleToDisplay}</h3>
                    <p class="mb-15">${decodedContent}</p>
                </div>

             <a href="news.html" class="theme-btn bg-dark ml-32">
                <i class="fa-regular fa-arrow-left-long"></i>
                <span class="link-effect">
                    <span class="effect-1">${languageTexts.backToNews}</span>
                    <span class="effect-1">${languageTexts.backToNews}</span>
                </span>
            </a>
            </div>
        </section>                         
    `;
}

function updateCurrentLanguageUI(language) {
    const currentFlag = document.getElementById('currentFlag');
    const currentLanguageText = document.getElementById('currentLanguageText');

    if (currentFlag && currentLanguageText) {
        const flagMap = {
            en: 'assets/images/flags/eng.png',
            np: 'assets/images/flags/nepali.png',
            nl: 'assets/images/flags/dutch.png',
        };

        const languageMap = {
            en: 'English',
            np: 'नेपाली',
            nl: 'Dutch',
        };

        currentFlag.src = flagMap[language] || flagMap['en'];
        currentLanguageText.textContent = languageMap[language] || languageMap['en'];
    }
}

function changeLanguage(language, flagUrl) {
    setGlobalLanguage(language);
    updateCurrentLanguageUI(language);

    const newsId = getQueryParam('id');
    if (newsId) {
        const apiBaseUrl = window.location.origin;
        const newsEndpoint = `${apiBaseUrl}/Cms/News/NewsReadUser?BranchID=700&Id=${newsId}`;
        fetchNewsDetails(newsEndpoint)
            .then((data) => {
                if (data && data.length > 0) {
                    displayNewsDetails(data[0]);
                }
            })
            .catch((error) => console.error('Error fetching news details:', error));
    }
    loadFooterContent(language);
}

function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function getGlobalLanguage() {
    return localStorage.getItem('preferredLanguage') || 'en';
}

function setGlobalLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
}

function decodeHtml(html) {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = html;
    return textArea.value;
}

function loadFooterContent(language) {
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=foooter`;

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Footer Data:', data);
            const footerContainer = document.getElementById("footerContainer");

            if (Array.isArray(data)) {
                let footerContent = '';
                data.forEach(obj => {
                    switch (language) {
                        case 'en': footerContent = obj.LongTitle; break;
                        case 'np': footerContent = obj.Contents; break;
                        case 'nl': footerContent = obj.Url2; break;
                        default: footerContent = obj.LongTitle;
                    }
                });
                footerContainer.innerHTML = decodeHtml(footerContent);
            } else {
                console.error('Unexpected data format:', data);
            }
        })
        .catch(error => console.error('Error loading footer content:', error));
}

