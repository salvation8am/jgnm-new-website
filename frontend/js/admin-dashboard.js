
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

if (!adminToken) {
    window.location.replace("admin-login.html");
}
// Load Super Admin profile
async function loadAdminProfile() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/me`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile.");
        }

        document.getElementById("adminName").textContent =
            data.admin.fullName;

        document.getElementById("adminEmail").textContent =
            data.admin.email;

        document.getElementById("adminRole").textContent =
            data.admin.role;

    } catch (error) {
        handleAdminError(error);
    }
}

// Load dashboard statistics
async function loadDashboardStatistics() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/stats`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load statistics."
            );
        }

        const stats = data.statistics;

        document.getElementById("totalMembers").textContent =
            stats.totalMembers;

        document.getElementById("totalGroups").textContent =
            stats.totalGroups;

        document.getElementById("activeMembers").textContent =
            stats.activeMembers;

        document.getElementById("suspendedAccounts").textContent =
            stats.suspendedAccounts;

        document.getElementById("totalActivities").textContent =
            data.statistics.totalActivities;

    } catch (error) {
        handleAdminError(error);
    }
}


// Handle authentication errors
function handleAdminError(error) {
    console.error("Dashboard error:", error);

    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminData");

    alert(
        error.message ||
        "Your session has expired. Please log in again."
    );

    window.location.replace("admin-login.html");
}

// Secure Super Admin logout
document.getElementById("adminLogoutButton").addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to log out of the JGNM Super Admin account?"
    );

    if (!confirmLogout) {
        return;
    }

    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminData");

    window.location.replace("admin-login.html");
});


// Manual statistics refresh
const refreshStatsButton = document.getElementById("refreshStatsButton");

refreshStatsButton.addEventListener("click", async () => {
    refreshStatsButton.disabled = true;
    refreshStatsButton.textContent = "Refreshing...";

    await loadDashboardStatistics();

    refreshStatsButton.disabled = false;
    refreshStatsButton.textContent = "Refresh Statistics";
});

// Load dashboard information
loadAdminProfile();
loadDashboardStatistics();

// Refresh statistics every 30 seconds
setInterval(() => {
    loadDashboardStatistics();
}, 30000);