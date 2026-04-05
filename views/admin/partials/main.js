
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('main-content');
const toggleBtn = document.getElementById('toggle-sidebar');
const toggleIcon = document.getElementById('toggle-icon');

toggleBtn.addEventListener('click', function () {
    if (window.innerWidth > 992) {
        // Desktop: Toggle Fold State Area AREA AREA AREA AREA
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('full-width');

        // Toggle toggle-button icon direction Area AREA AREA AREA AREA
        if (sidebar.classList.contains('collapsed')) {
            toggleIcon.setAttribute('data-lucide', 'chevron-right');
        } else {
            toggleIcon.setAttribute('data-lucide', 'chevron-left');
        }
        lucide.createIcons();
    } else {
        sidebar.classList.toggle('active');
    }
});

let deleteID = null;
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

function openDeleteModal(id) {
    deleteID = id;
    deleteModal.show();
}

document.getElementById('confirmDeleteBtn').addEventListener('click', async function () {
    if (!deleteID) return;

    const btn = this;
    btn.disabled = true;
    btn.textContent = 'Deleting...';

    try {
        const response = await fetch(`/admin/pagesections/${deleteID}`, {
            method: 'DELETE'
        });
        const result = await response.json();

        if (result.success) {
            window.location.reload();
        } else {
            alert("Error: " + result.message);
            btn.disabled = false;
            btn.textContent = 'Yes, Delete';
        }
    } catch (e) {
        console.error("Delete fetch error:", e);
        alert("Failed to delete item.");
        btn.disabled = false;
        btn.textContent = 'Yes, Delete';
    }
});
