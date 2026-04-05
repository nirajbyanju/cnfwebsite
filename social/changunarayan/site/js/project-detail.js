function getUserLanguage() {
    return localStorage.getItem('preferredLanguage') || 'en';
}

function setUserLanguage(language) {
    localStorage.setItem('preferredLanguage', language);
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

function changeLanguage(language) {
    console.log('Changing language to:', language);
    setUserLanguage(language);
    updateCurrentLanguageUI(language);

    const projectId = getQueryParam('id');
    if (projectId) {
        const apiBaseUrl = "https://astercms.manageprojects.net";
        const projectEndpoint = `${apiBaseUrl}/Cms/Projects/ProjectsReadUser?BranchID=700&Id=${projectId}`;
        fetchProjectDetails(projectEndpoint)
            .then((data) => {
                if (data && data.length > 0) {
                    displayProjectDetails(data[0]);
                }
            })
            .catch((error) => console.error('Error fetching project details:', error));
    }
    loadFooterContent(language);
    location.reload();
}

async function fetchProjectDetails(apiUrl) {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            console.error(`HTTP error! Status: ${response.status}`);
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Fetched API Data:", data);
        return data;
    } catch (error) {
        console.error('Error fetching project details:', error);
        throw error;
    }
}

function displayProjectDetails(project) {
    const preferredLanguage = getUserLanguage();
    let contentToDisplay = '';
    let titleToDisplay = '';
    let projectDetailsLabels = {
        projectDetail: 'Project Details',
        projectTitle: 'Project Title:',
        projectDuration: 'Project Duration:',
        leadOrganization: 'Lead Organization:',
        fundingPartner: 'Funding Partner:',
        breadCrum: 'Completely restore extensive materials interactive solutions.<br/> Progressively myocardinate viral paradigms'
    };

    switch (preferredLanguage) {
        case 'en':
            contentToDisplay = project.LongTitle || '<p>No details available in English.</p>';
            titleToDisplay = project.ShortTitle || 'N/A';
            projectDetailsLabels = {
                projectDetail: 'Project Details',
                projectTitle: 'Project Title:',
                projectDuration: 'Project Duration:',
                leadOrganization: 'Lead Organization:',
                fundingPartner: 'Funding Partner:',
                breadCrum: 'Comprehensive restoration of interactive content solutions.<br/> Advancing innovative approaches dynamically.',
                month: 'month',
                months: 'months',
                backToProjects:'Back to Project'
            };
            break;
        case 'np':
            contentToDisplay = project.Contents || '<p>नेपालीमा कुनै विवरण उपलब्ध छैन।</p>';
            titleToDisplay = project.Duration || 'N/A';
            projectDetailsLabels = {
                projectDetail: 'परियोजना विवरण',
                projectTitle: 'परियोजना शीर्षक:',
                projectDuration: 'परियोजना अवधि:',
                leadOrganization: 'नेतृत्व संस्था:',
                fundingPartner: 'कोष सहयोगी:',
                breadCrum: 'व्यापक सामग्री अन्तरक्रियात्मक समाधानहरूको पूर्ण पुनर्स्थापना। <br /> नवीन दृष्टिकोणहरूलाई गतिशील रूपमा अगाडि बढाउँदै।',
                month: 'महिना',
                months: 'महिनाहरू',
                backToProjects:'परियोजनाहरूमा फर्कनुहोस्'
            };
            break;
        case 'nl':
            contentToDisplay = project.Contents2 || '<p>Geen details beschikbaar in het Nederlands.</p>';
            titleToDisplay = project.Uri || 'N/A';
            projectDetailsLabels = {
                projectDetail: 'Projectdetails',
                projectTitle: 'Project Titel:',
                projectDuration: 'Project Duur:',
                leadOrganization: 'Leidende Organisatie:',
                fundingPartner: 'Financieringspartner:',
                breadCrum: "Volledige restauratie van interactieve inhoudsoplossingen. <br/> Dynamisch innovatieve benaderingen bevorderen.",
                month: 'maand',
                months: 'maanden',
                backToProjects:'Terug naar Projecten'
            };
            break;
        default:
            contentToDisplay = '<p>Language not supported.</p>';
            titleToDisplay = project.ShortTitle || 'N/A';
    }

    const decodedContent = decodeHtml(contentToDisplay);
    const projectDetailContainer = document.getElementById('projectDetailContainer');
    if (!projectDetailContainer) {
        console.error('projectDetailContainer not found in the DOM.');
        return;
    }

    const imageUrl = "https://astercms.manageprojects.net" + project.PageCmsimages?.[0]?.ImageUrl?.replace(/\\/g, '/');

    projectDetailContainer.innerHTML = `
        <section class="breadcrumb-section">
            <div class="bg bg-image" style="background-image: url(/social/changunarayan/site/assets/images/bg-img/breadcrumb.jpg)"></div>
            <div class="container">
                <div class="title-outer">
                    <div class="page-title">
                        <h2>${titleToDisplay}</h2>
                        <ul class="page-breadcrumb">
                            <li><a href="home.html">Home</a></li>
                            <li><a href="project.html">Projects</a></li>
                            <li>${titleToDisplay}</li>
                        </ul>
                    </div>
                    <div class="text">
                        <div class="icon"><i class="icon-arrow-up-right"></i></div>
                        <p>${projectDetailsLabels.breadCrum}</p>
                    </div>
                </div>
            </div>
        </section>

        <section class="project-details space bg-white">
            <div class="container">
                <div class="row gy-30">
                    <div class="col-xl-4 col-lg-4">
                        <div class="project-sidebar">
                            <div class="sidebar-widget">
                                <div class="widget-box project-details-box">
                                    <h4 class="title">${projectDetailsLabels.projectDetail}</h4>
                                    <div class="content">
                                        <ul>
                                            <li><strong>${projectDetailsLabels.projectTitle}</strong> ${titleToDisplay}</li>
                                            <li><strong>${projectDetailsLabels.projectDuration}</strong> ${formatDate(project.StartDate)} - ${formatDate(project.EndDate)} (${calculateProjectMonths(project.StartDate, project.EndDate, projectDetailsLabels)})</li>
                                            <li><strong>${projectDetailsLabels.leadOrganization}</strong> Changunarayan Foundation (CNF)</li>
                                            <li><strong>${projectDetailsLabels.fundingPartner}</strong> ${project.ApprovedBy || 'N/A'}</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-8 col-lg-8">
                        <div class="project-details__content">
                            <div class="details-image br-10 overflow-hidden mb-30">
                                <img src="${imageUrl || 'assets/images/about/about.jpg'}" alt="${titleToDisplay}">
                            </div>
                            <p class="mb-15">${decodedContent}</p>
                        </div>

                                 <a href="project.html" class="theme-btn bg-dark ml-32">
                                    <i class="fa-regular fa-arrow-left-long"></i>
                                    <span class="link-effect">
                                        <span class="effect-1">${projectDetailsLabels.backToProjects}</span>
                                        <span class="effect-1">${projectDetailsLabels.backToProjects}</span>
                                    </span>
                                 </a>

                    </div>
                </div>
            </div>
        </section>


        `;
}

function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function decodeHtml(html) {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = html;
    return textArea.value;
}

function formatDate(date) {
    const options = { year: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
}

function loadFooterContent(language = getUserLanguage()) {
    const apiUrl = `https://astercms.manageprojects.net/api/PageContentsApi?id=10016&SectionName=foooter`;

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const footerContainer = document.getElementById("footerContainer");
            if (!footerContainer) {
                console.error('Footer container element not found in DOM.');
                return;
            }

            if (Array.isArray(data) && data.length > 0) {
                const footerContent = data.map(obj => {
                    switch (language) {
                        case 'np':
                            return obj.Contents || '';
                        case 'nl':
                            return obj.Contents2 || '';
                        default:
                            return obj.LongTitle || '';
                    }
                }).join('');

                footerContainer.innerHTML = decodeHtml(footerContent);
            } else {
                console.error('Unexpected data format:', data);
                footerContainer.innerHTML = '<p>Error loading footer content. Please try again later.</p>';
            }
        })
        .catch(error => {
            console.error('Error loading footer content:', error);
            const footerContainer = document.getElementById("footerContainer");
            if (footerContainer) {
                footerContainer.innerHTML = '<p>Error loading footer content. Please try again later.</p>';
            }
        });
}

document.addEventListener('DOMContentLoaded', function () {
    const preferredLanguage = getUserLanguage();
    console.log('Preferred Language:', preferredLanguage);

    updateCurrentLanguageUI(preferredLanguage);

    document.querySelectorAll('.language-switcher').forEach(button => {
        button.addEventListener('click', (event) => {
            const newLanguage = event.target.dataset.language;
            changeLanguage(newLanguage);
        });
    });

    const projectId = getQueryParam('id');
    if (projectId) {
        const apiBaseUrl = "https://astercms.manageprojects.net";
        const projectEndpoint = `${apiBaseUrl}/Cms/Projects/ProjectsReadUser?BranchID=700&Id=${projectId}`;
        fetchProjectDetails(projectEndpoint)
            .then((data) => {
                if (Array.isArray(data) && data.length > 0) {
                    displayProjectDetails(data[0]);
                }
            })
            .catch((error) => {
                console.error('Error fetching project details:', error);
                const projectDetailContainer = document.getElementById('projectDetailContainer');
                if (projectDetailContainer) {
                    projectDetailContainer.innerHTML = '<p>Error loading project details. Please try again later.</p>';
                }
            });
    }

    loadFooterContent();
});

function calculateProjectMonths(startDate, endDate, projectDetailsLabels) {
    if (!startDate || !endDate) return 'N/A';

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) return 'Invalid Date';

    // Calculate the difference in months more accurately
    let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());


    if (end.getDate() < start.getDate()) {
        months--;
    }

    // Ensure we don't get negative months and handle same-month projects
    const totalMonths = Math.max(1, months + 1); // +1 to include the current month

    return totalMonths === 1 ? `1 ${projectDetailsLabels.month}` : `${totalMonths} ${projectDetailsLabels.months}`;
}

// Alternative version that shows more precise duration including days
function calculateProjectDurationDetailed(startDate, endDate, projectDetailsLabels) {
    if (!startDate || !endDate) return 'N/A';

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) return 'Invalid Date';

    // Calculate total days
    const timeDiff = end.getTime() - start.getTime();
    const totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24));

    // Calculate months and remaining days
    const months = Math.floor(totalDays / 30.44); // Average days per month
    const remainingDays = Math.round(totalDays % 30.44);

    if (months === 0) {
        return `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`;
    } else if (remainingDays === 0) {
        return months === 1 ? `1 ${projectDetailsLabels.month}` : `${months} ${projectDetailsLabels.months}`;
    } else {
        const monthText = months === 1 ? projectDetailsLabels.month : projectDetailsLabels.months;
        const dayText = remainingDays === 1 ? 'day' : 'days';
        return `${months} ${monthText}, ${remainingDays} ${dayText}`;
    }
}