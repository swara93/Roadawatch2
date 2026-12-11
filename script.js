
// ========================================
// ROADWATCH - COMPLETE JAVASCRIPT
// ========================================

// Local Storage Keys
const STORAGE_KEY = "roadwatch_reports";

// ========================================
// 1. GET REPORTS FROM LOCAL STORAGE
// ========================================

function getReports() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// ========================================
// 2. SAVE REPORTS
// ========================================

function saveReports(reports) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

// ========================================
// 3. GENERATE UNIQUE ID
// ========================================

function generateReportId() {
    return "RW" + Date.now().toString().slice(-8);
}

// ========================================
// 4. ESCAPE HTML
// ========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// ========================================
// 5. IMAGE PREVIEW
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const imageInput = document.getElementById("issueImage");
    const imagePreview = document.getElementById("imagePreview");

    if (imageInput && imagePreview) {

        imageInput.addEventListener("change", function () {

            const file = this.files[0];

            if (!file) {
                imagePreview.innerHTML = "";
                return;
            }

            if (!file.type.startsWith("image/")) {
                alert("Please select a valid image.");
                this.value = "";
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                alert("Image size must be less than 2 MB.");
                this.value = "";
                imagePreview.innerHTML = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                imagePreview.innerHTML = `
                    <img src="${event.target.result}"
                         alt="Road damage preview"
                         class="preview-image">
                `;
            };

            reader.readAsDataURL(file);
        });
    }

    // ========================================
    // 6. REPORT FORM SUBMISSION
    // ========================================

    const reportForm = document.getElementById("reportForm");

    if (reportForm) {

        reportForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const title = document.getElementById("issueTitle").value.trim();
            const category = document.getElementById("issueCategory").value;
            const description = document.getElementById("issueDescription").value.trim();
            const address = document.getElementById("issueAddress").value.trim();
            const imageInput = document.getElementById("issueImage");

            if (!title || !category || !description || !address) {
                alert("Please fill all required fields.");
                return;
            }

            const file = imageInput.files[0];

            if (file && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
                alert("Please select a valid image smaller than 2 MB.");
                return;
            }

            const saveReport = function (imageData = "") {

                const reports = getReports();

                const newReport = {
                    id: generateReportId(),
                    title: title,
                    category: category,
                    description: description,
                    address: address,
                    image: imageData,
                    latitude: document.getElementById("latitude").value,
                    longitude: document.getElementById("longitude").value,
                    status: "Pending",
                    date: new Date().toLocaleString(),
                    createdAt: Date.now()
                };

                reports.unshift(newReport);

                try {
                    saveReports(reports);
                    alert("Your road issue has been reported successfully!");

                    reportForm.reset();

                    document.getElementById("imagePreview").innerHTML = "";

                    document.getElementById("latitude").value = "";
                    document.getElementById("longitude").value = "";

                    displayUserReports();
                } catch (error) {
                    alert("Unable to save report. Try using a smaller image.");
                }
            };

            if (file) {
                const reader = new FileReader();

                reader.onload = function (event) {
                    saveReport(event.target.result);
                };

                reader.onerror = function () {
                    alert("Unable to read image.");
                };

                reader.readAsDataURL(file);
            } else {
                saveReport();
            }

        });
    }

    // ========================================
    // 7. GET CURRENT LOCATION
    // ========================================

    const locationButton = document.getElementById("getLocation");

    if (locationButton) {

        locationButton.addEventListener("click", function () {

            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser.");
                return;
            }

            locationButton.disabled = true;
            locationButton.textContent = "Getting location...";

            navigator.geolocation.getCurrentPosition(

                function (position) {

                    document.getElementById("latitude").value =
                        position.coords.latitude;

                    document.getElementById("longitude").value =
                        position.coords.longitude;

                    document.getElementById("locationResult").textContent =
                        "Location captured successfully!";

                    locationButton.disabled = false;
                    locationButton.textContent = "Get My Location";
                },

                function (error) {

                    alert("Unable to get location. Please allow location access.");

                    locationButton.disabled = false;
                    locationButton.textContent = "Get My Location";
                },

                {
                    enableHighAccuracy: true,
                    timeout: 10000
                }
            );
        });
    }

    // ========================================
    // 8. LOAD USER REPORTS
    // ========================================

    displayUserReports();

    // ========================================
    // 9. LOAD ADMIN DASHBOARD
    // ========================================

    displayAdminReports();

    // ========================================
    // 10. ADMIN SEARCH
    // ========================================

    const searchInput = document.getElementById("adminSearch");

    if (searchInput) {
        searchInput.addEventListener("input", displayAdminReports);
    }

    // ========================================
    // 11. ADMIN FILTER
    // ========================================

    const statusFilter = document.getElementById("statusFilter");

    if (statusFilter) {
        statusFilter.addEventListener("change", displayAdminReports);
    }

});

// ========================================
// 12. DISPLAY USER REPORTS
// ========================================

function displayUserReports() {

    const reportContainer = document.getElementById("userReports");

    if (!reportContainer) return;

    const reports = getReports();

    if (reports.length === 0) {

        reportContainer.innerHTML = `
            <div class="empty-state">
                <h3>No Reports Found</h3>
                <p>You have not submitted any road issues yet.</p>
            </div>
        `;

        return;
    }

    reportContainer.innerHTML = reports.map(report => `

        <div class="report-card">

            <div class="report-header">
                <h3>${escapeHTML(report.title)}</h3>

                <span class="status ${statusClass(report.status)}">
                    ${escapeHTML(report.status)}
                </span>
            </div>

            <p><strong>ID:</strong> ${escapeHTML(report.id)}</p>

            <p><strong>Category:</strong> ${escapeHTML(report.category)}</p>

            <p><strong>Description:</strong>
                ${escapeHTML(report.description)}
            </p>

            <p><strong>Location:</strong> ${escapeHTML(report.address)}</p>

            <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>

            ${report.image ? `
                <img src="${report.image}"
                     class="report-image"
                     alt="Reported road damage">
            ` : ""}

        </div>

    `).join("");
}

// ========================================
// 13. STATUS CSS CLASS
// ========================================

function statusClass(status) {

    if (status === "Pending") return "pending";

    if (status === "In Progress") return "in-progress";

    if (status === "Resolved") return "resolved";

    return "";
}

// ========================================
// 14. DISPLAY ADMIN REPORTS
// ========================================

function displayAdminReports() {

    const tableBody = document.getElementById("adminReports");

    if (!tableBody) return;

    const reports = getReports();

    // Dashboard Statistics

    const total = reports.length;

    const pending = reports.filter(
        report => report.status === "Pending"
    ).length;

    const progress = reports.filter(
        report => report.status === "In Progress"
    ).length;

    const resolved = reports.filter(
        report => report.status === "Resolved"
    ).length;

    setText("totalReports", total);
    setText("pendingReports", pending);
    setText("progressReports", progress);
    setText("resolvedReports", resolved);

    // Search and Filter

    const searchValue =
        document.getElementById("adminSearch")?.value.toLowerCase() || "";

    const filterValue =
        document.getElementById("statusFilter")?.value || "All";

    const filteredReports = reports.filter(report => {

        const matchesSearch =
            report.title.toLowerCase().includes(searchValue) ||
            report.id.toLowerCase().includes(searchValue) ||
            report.category.toLowerCase().includes(searchValue);

        const matchesStatus =
            filterValue === "All" || report.status === filterValue;

        return matchesSearch && matchesStatus;
    });

    if (filteredReports.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No reports found.</td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = filteredReports.map(report => `

        <tr>

            <td>${escapeHTML(report.id)}</td>

            <td>${escapeHTML(report.title)}</td>

            <td>${escapeHTML(report.category)}</td>

            <td>${escapeHTML(report.address)}</td>

            <td>
                <select
                    class="status-select"
                    onchange="updateReportStatus('${report.id}', this.value)">

                    <option value="Pending"
                        ${report.status === "Pending" ? "selected" : ""}>
                        Pending
                    </option>

                    <option value="In Progress"
                        ${report.status === "In Progress" ? "selected" : ""}>
                        In Progress
                    </option>

                    <option value="Resolved"
                        ${report.status === "Resolved" ? "selected" : ""}>
                        Resolved
                    </option>

                </select>
            </td>

            <td>
                <button class="delete-btn"
                    onclick="deleteReport('${report.id}')">
                    Delete
                </button>
            </td>

        </tr>

    `).join("");
}

// ========================================
// 15. UPDATE REPORT STATUS
// ========================================

function updateReportStatus(id, newStatus) {

    const allowedStatuses = ["Pending", "In Progress", "Resolved"];

    if (!allowedStatuses.includes(newStatus)) return;

    const reports = getReports();

    const updatedReports = reports.map(report => {

        if (report.id === id) {
            return {
                ...report,
                status: newStatus
            };
        }

        return report;
    });

    saveReports(updatedReports);

    displayAdminReports();
    displayUserReports();

    alert("Report status updated successfully!");
}

// ========================================
// 16. DELETE REPORT
// ========================================

function deleteReport(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    const reports = getReports();

    const updatedReports = reports.filter(
        report => report.id !== id
    );

    saveReports(updatedReports);

    displayAdminReports();
    displayUserReports();

    alert("Report deleted successfully!");
}

// ========================================
// 17. SET DASHBOARD TEXT
// ========================================

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }

}

// ========================================
// 18. WELCOME MESSAGE
// ========================================

function showWelcomeMessage() {
    alert("Welcome to RoadWatch!");
}