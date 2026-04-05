let currentPage = 1; // Initialize current page
let itemsPerPage = 6; // <== keep it here

async function fetchGallery(page = currentPage, itemsPerPage = 6) {
    const apiUrl = '/admin/pagecontentimage/20343';
    const baseImageUrl = '/social';

    // Select the gallery container
    const galleryContainer = document.querySelector('#galleryContainer');
    if (!galleryContainer) {
        console.error('Gallery container not found!');
        setTimeout(() => fetchGallery(page, itemsPerPage), 1000); // Retry after 1 second
        return;
    }

    // Show loading spinner
    galleryContainer.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
        </div>`;

    try {
        // Fetch data from API
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Network response was not ok');
        const contents = await response.json();

        // Extract all images from the new data structure
        const images = contents.map(img => img.ImageUrl);

        // Clear previous content
        galleryContainer.innerHTML = "";

        // Create row div
        const rowDiv = document.createElement("div");
        rowDiv.classList.add("row", "g-4");

        // Create gallery wrapper
        const galleryWrapper = document.createElement("div");
        galleryWrapper.classList.add("gallery", "p-4");

        // Loop through images and create the structure for the current page
        const startIndex = (page - 1) * itemsPerPage;
        const paginatedImages = images.slice(startIndex, startIndex + itemsPerPage);
        paginatedImages.forEach((imagePath, index) => {
            const formattedPath = imagePath.replace(/\\/g, '/').replace(/^\.\//, '');

            // Create the image element
            const imgElement = document.createElement("img");
            imgElement.src = `${baseImageUrl}${formattedPath}`;
            imgElement.alt = `Changunarayan Foundation`;
            imgElement.classList.add("h-100", "m-2");
            imgElement.style.cursor = "pointer"; // Make it look clickable

            // Add specific class for wide images
            if (index % 3 === 0) {
                imgElement.classList.add("four-grid-cells");
            } else {
                imgElement.classList.add("wide-images");
            }

            // Add click event to open modal
            imgElement.onclick = function () {
                openModal(imgElement.src);
            };

            // Append the image to the gallery wrapper
            galleryWrapper.appendChild(imgElement);
        });


        // Append everything inside the row
        rowDiv.appendChild(galleryWrapper);

        // Append the row to the gallery container
        galleryContainer.appendChild(rowDiv);

        // Ensure pagination container exists
        createPaginationContainer();

        // Generate pagination controls with custom UI
        generatePaginationControls(images.length, itemsPerPage);

    } catch (error) {
        console.error('Error loading gallery:', error);
        galleryContainer.innerHTML = `
            <div class="alert alert-danger">
                Failed to load gallery. Please try again later.
            </div>`;
    }
}

// Function to create pagination container if it doesn't exist
function createPaginationContainer() {
    let paginationContainer = document.querySelector('#paginationContainer');

    if (!paginationContainer) {
        paginationContainer = document.createElement("div");
        paginationContainer.id = "paginationContainer";
        paginationContainer.classList.add("text-center", "mt-2");

        // Append it after the gallery container
        const galleryContainer = document.querySelector("#galleryContainer");
        if (galleryContainer) {
            galleryContainer.after(paginationContainer);
        }
    }
}

// Generate pagination controls using custom UI
function generatePaginationControls(totalItems, itemsPerPage) {
    const paginationContainer = document.querySelector('#paginationContainer');
    paginationContainer.classList.add('container');
    paginationContainer.classList.add('mb-1');

    if (!paginationContainer) return;

    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

    // Generate the pagination UI
    const paginationHTML = `
        <ul class="pagination-menu mt-60 vxs-mt-40">
            ${Array.from({ length: totalPages }, (_, i) => {
        const pageNum = i + 1;
        return `<li><a href="#" class="${pageNum === currentPage ? 'current' : ''}" onclick="handlePageClick(${pageNum})">${pageNum}</a></li>`;
    }).join('')}
        </ul>
    `;

    paginationContainer.innerHTML = paginationHTML;
}

// Handle page click
function handlePageClick(pageNum) {
    currentPage = pageNum;
    fetchGallery(pageNum, itemsPerPage);
}


function openModal(imageSrc) {
    const modalImage = document.getElementById("modalImage");
    modalImage.src = imageSrc;

    // Show the modal (Bootstrap way)
    const modal = new bootstrap.Modal(document.getElementById("imageModal"));
    modal.show();
}


// Fetch gallery on page load
fetchGallery();
