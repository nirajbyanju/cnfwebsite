const menuDataNepali = [
  { Text: "गृहd", Link: "/" },
  { Text: "हाम्रो बारेमा", Link: "/about" },
  { Text: "हाम्रो पहल", Link: "/initiatives" },
  { Text: "ग्यालेरी", Link: "/gallery" },
  { Text: "समाचार", Link: "/news" },
  { Text: "परियोजनाहरू", Link: "/projects" },
];

const menuDataDutch = [
  { Text: "Thuis", Link: "/" },
  { Text: "Over ons", Link: "/about" },
  { Text: "Onze Initiatieven", Link: "/initiatives" },
  { Text: "Galerij", Link: "/gallery" },
  { Text: "Nieuws", Link: "/news" },
  { Text: "Projecten", Link: "/projects" },
];

function getCurrentLanguage() {
  return localStorage.getItem("preferredLanguage") || "en";
}

function cleanLink(link) {
  if (!link || link === "#" || link === "javascript:void(0)") return "#";

  let l = link.toLowerCase();
  if (l === "home.html" || l === "cnfhome" || l === "/") return "/";
  if (l === "about.html" || l === "cnfabout" || l === "/about") return "/about";
  if (
    l === "ourinitiatives.html" ||
    l === "cnfinitiatives" ||
    l === "/initiatives"
  )
    return "/initiatives";
  if (l === "cnfnews" || l === "news.html" || l === "/news" || l === "/blogs")
    return "/news";
  if (l === "cnfgallery" || l === "gallery.html" || l === "/gallery")
    return "/gallery";
  if (
    l === "cnfprojects" ||
    l === "projects.html" ||
    l === "/projects" ||
    l === "/project"
  )
    return "/projects";

  // Clean extensions but preserve full URLs
  if (!link.startsWith("http")) {
    link = link.replace(/\.html$/i, "");
    // Ensure leading slash
    if (!link.startsWith("/")) {
      link = "/" + link;
    }
  }

  return link;
}

function createMenuItem(item) {
  if (
    item.Text === "Contact" ||
    item.Text === "foooter" ||
    item.Text === "Testimonial"
  ) {
    return null;
  }

  const cleanedLink = cleanLink(item.Link);
  const li = document.createElement("li");
  li.className =
    item.Children && item.Children.length > 0 ? "menu-item-has-children" : "";

  const a = document.createElement("a");
  a.href = cleanedLink;
  a.textContent = item.Text || "";

  var currentPath = window.location.pathname.toLowerCase();

  // Remove trailing slash for comparison
  const normalizedPath = currentPath.replace(/\/+$/, "") || "/";
  const linkPath = cleanedLink.toLowerCase().replace(/\/+$/, "") || "/";

  if (normalizedPath === linkPath) {
    li.classList.add("active");
  }

  li.appendChild(a);

  if (item.Children && item.Children.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "sub-menu";
    item.Children.forEach((child) => {
      const childMenuItem = createMenuItem(child);
      if (childMenuItem) {
        ul.appendChild(childMenuItem);
      }
    });
    li.appendChild(ul);
  }

  return li;
}

async function createMenuWithLocalizedData(menuSelector) {
  const menuElement = document.querySelector(menuSelector);

  if (!menuElement) {
    console.error(`Menu element not found: ${menuSelector}`);
    return;
  }

  try {
    const languageMenuItem = menuSelector.includes("mobile")
      ? null
      : menuElement.querySelector(".menu-item-has-children.language");

    menuElement.innerHTML = "";

    const currentLanguage = getCurrentLanguage();

    let menuData;
    switch (currentLanguage) {
      case "np":
        menuData = menuDataNepali;
        console.log("Using Nepali menu data");
        break;
      case "nl":
        menuData = menuDataDutch;
        console.log("Using Dutch menu data");
        break;
      default:
        try {
          const response = await fetch(
            "/admin/pagesections?PageSectionType=MENU"
          );

          const apiData = await response.json();
          
          menuData = apiData
            .sort((a, b) => a.DisplayOrder - b.DisplayOrder)
            .map((item) => ({
              Text: item.SectionName,
              Link: item.SectionDescription,
            }));
          console.log("menuData", menuData);
        } catch (error) {
          console.error(
            "Failed to fetch menu data from API, using fallback data"
          );
          menuData = [
            { Text: "Home", Link: "/" },
            { Text: "About", Link: "/about" },
            { Text: "Our Initiatives", Link: "/initiatives" },
            { Text: "Gallery", Link: "/gallery" },
            { Text: "News", Link: "/news" },
            { Text: "Projects", Link: "/projects" },
          ];
        }
        console.log("Using English menu data");
        break;
    }

    menuData.forEach((item) => {
      console.log(item);
      const menuItem = createMenuItem(item);
      console.log(menuItem);
      if (menuItem) {
        menuElement.appendChild(menuItem);
      }
    });

    if (languageMenuItem && !menuSelector.includes("mobile")) {
      menuElement.appendChild(languageMenuItem);
    }

    if (menuSelector.includes("mobile")) {
      const mobileLanguageItem = document.createElement("li");
      mobileLanguageItem.className = "menu-item-has-children";

      const langText =
        currentLanguage === "en"
          ? "English"
          : currentLanguage === "np"
          ? "नेपाली"
          : "Dutch";
      const flagSrc =
        currentLanguage === "en"
          ? "eng.png"
          : currentLanguage === "np"
          ? "nepali.png"
          : "dutch.png";

      mobileLanguageItem.innerHTML = `
                <a href="#">
                    <img src="/social/changunarayan/site/assets/images/flags/${flagSrc}" alt="${langText}" />
                    ${langText}
                </a>
                <ul class="sub-menu">
                    <li>
                        <a href="#" onclick="changeLanguage('en', '/social/changunarayan/site/assets/images/flags/eng.png')">
                            <img src="/social/changunarayan/site/assets/images/flags/eng.png" alt="English" /> English
                        </a>
                    </li>
                    <li>
                        <a href="#" onclick="changeLanguage('np', '/social/changunarayan/site/assets/images/flags/nepali.png')">
                            <img src="/social/changunarayan/site/assets/images/flags/nepali.png" alt="Nepali" /> नेपाली
                        </a>
                    </li>
                    <li>
                        <a href="#" onclick="changeLanguage('nl', '/social/changunarayan/site/assets/images/flags/dutch.png')">
                            <img src="/social/changunarayan/site/assets/images/flags/dutch.png" alt="Dutch" /> Dutch
                        </a>
                    </li>
                </ul>
            `;

      menuElement.appendChild(mobileLanguageItem);
    }

    console.log(`Menu created successfully for ${menuSelector}`);
  } catch (error) {
    console.error(`Error creating menu for ${menuSelector}:`, error);
  }
}

async function createMobileMenu() {
  await createMenuWithLocalizedData(".mobile-menu .navigation");
  console.log("Mobile menu created");
}

async function createMenu() {
  await createMenuWithLocalizedData(".nav-menu .main-menu ul.navigation");
  console.log("Main menu created");
}

if (typeof window.originalChangeLanguage === "undefined") {
  window.originalChangeLanguage = window.changeLanguage;
  window.changeLanguage = function (language, flagSrc) {
    window.originalChangeLanguage(language, flagSrc);
  };
}

console.log("Current path:", window.location.pathname);
