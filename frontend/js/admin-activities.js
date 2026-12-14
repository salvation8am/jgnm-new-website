
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const tableBody = document.getElementById("activitiesTableBody");
const activityCount = document.getElementById("activityCount");
const message = document.getElementById("message");
const refreshButton = document.getElementById("refreshButton");
const exportButton = document.getElementById("exportButton");

const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const filterButton = document.getElementById("filterButton");
const actionFilter = document.getElementById("actionFilter");
const clearFilterButton = document.getElementById("clearFilterButton");

let allActivities = [];
let currentPage = 1;
const activitiesPerPage = 10;
let filteredActivities = [];

const previousPageButton = document.getElementById("previousPageButton");
const nextPageButton = document.getElementById("nextPageButton");
const pageInformation = document.getElementById("pageInformation");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

function formatDate(dateValue) {
    return new Date(dateValue).toLocaleString();
}

// Display activities
function displayActivities(activities) {
    filteredActivities = activities;

    const totalPages = Math.max(
        1,
        Math.ceil(filteredActivities.length / activitiesPerPage)
    );

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    activityCount.textContent =
        `${filteredActivities.length} activities found.`;

    tableBody.innerHTML = "";

    if (filteredActivities.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5">No activities found.</td>
            </tr>
        `;

        pageInformation.textContent = "Page 1 of 1";
        previousPageButton.disabled = true;
        nextPageButton.disabled = true;
        return;
    }

    const startIndex = (currentPage - 1) * activitiesPerPage;

    const pageActivities = filteredActivities.slice(
        startIndex,
        startIndex + activitiesPerPage
    );

    pageActivities.forEach((activity) => {
        const row = document.createElement("tr");

        const values = [
            formatDate(activity.createdAt),
            activity.adminId?.fullName || "Unknown Admin",
            activity.action.replaceAll("_", " "),
            `${activity.targetType}: ${activity.targetName || "Not provided"}`,
            activity.description
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });

    pageInformation.textContent =
        `Page ${currentPage} of ${totalPages}`;

    previousPageButton.disabled = currentPage === 1;
    nextPageButton.disabled = currentPage === totalPages;
}

// Apply date filter
function applyDateFilter() {
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    if (startDate && endDate && startDate > endDate) {
        message.textContent = "The start date cannot be later than the end date.";
        return;
    }

    message.textContent = "";

    const filteredActivities = allActivities.filter((activity) => {
        if (
    actionFilter.value &&
    activity.action !== actionFilter.value
) {
    return false;
}
        const activityDate = new Date(activity.createdAt);

        if (startDate) {
            const start = new Date(`${startDate}T00:00:00`);

            if (activityDate < start) {
                return false;
            }
        }

        if (endDate) {
            const end = new Date(`${endDate}T23:59:59.999`);

            if (activityDate > end) {
                return false;
            }
        }

        return true;
    });

    currentPage = 1;
displayActivities(filteredActivities);
}

// Load activities
async function loadActivities() {
    message.textContent = "";
    activityCount.textContent = "Loading activities...";

    tableBody.innerHTML = `
        <tr>
            <td colspan="5">Loading activities...</td>
        </tr>
    `;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/activities`,
            {
                headers: {
                    Authorization: `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load activities."
            );
        }

        allActivities = data.activities;
        applyDateFilter();

    } catch (error) {
        console.error("Activity loading error:", error);

        message.textContent = error.message;
        activityCount.textContent = "Unable to load activities.";

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">Activity records could not be loaded.</td>
            </tr>
        `;

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminData");
        window.location.replace("admin-login.html");
    }
}

// Previous page
previousPageButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        displayActivities(filteredActivities);
    }
});

// Next page
nextPageButton.addEventListener("click", () => {
    const totalPages = Math.ceil(
        filteredActivities.length / activitiesPerPage
    );

    if (currentPage < totalPages) {
        currentPage++;
        displayActivities(filteredActivities);
    }
});

// Apply filter button
filterButton.addEventListener("click", applyDateFilter);

// Clear filters
clearFilterButton.addEventListener("click", () => {
    startDateInput.value = "";
    endDateInput.value = "";
    actionFilter.value = "";
    message.textContent = "";

    displayActivities(allActivities);
});

// Refresh activities
refreshButton.addEventListener("click", async () => {
    refreshButton.disabled = true;
    refreshButton.textContent = "Refreshing...";

    await loadActivities();

    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh Activities";
});

if (adminToken) {
    loadActivities();
}

// Export activities to CSV
exportButton.addEventListener("click", () => {
    if (filteredActivities.length === 0) {
        message.textContent = "There are no activities to export.";
        return;
    }

    const headers = [
        "Date",
        "Admin",
        "Action",
        "Target Type",
        "Target Name",
        "Description"
    ];

    const rows = filteredActivities.map((activity) => [
        formatDate(activity.createdAt),
        activity.adminId?.fullName || "Unknown Admin",
        activity.action,
        activity.targetType,
        activity.targetName || "Not provided",
        activity.description
    ]);

    const escapeCSV = (value) => {
        return `"${String(value ?? "").replace(/"/g, '""')}"`;
    };

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "JGNM-Admin-Activity-Log.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
});

