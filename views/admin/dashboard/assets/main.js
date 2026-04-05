
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('main-content');
const toggleBtn = document.getElementById('toggle-sidebar');
const toggleIcon = document.getElementById('toggle-icon');

if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
        if (window.innerWidth > 992) {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('full-width');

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
}

let deleteID = null;
const deleteModalEl = document.getElementById('deleteModal');
if (deleteModalEl) {
    const deleteModal = new bootstrap.Modal(deleteModalEl);

    window.openDeleteModal = function(id) {
        deleteID = id;
        deleteModal.show();
    }

    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', async function () {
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
    }
}
