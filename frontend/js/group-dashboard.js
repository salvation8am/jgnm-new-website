
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupToken = sessionStorage.getItem("groupToken");

const dashboardMessage = document.getElementById("dashboardMessage");

if (!groupToken) {
    window.location.href = "group-login.html";
} else {
    loadGroupDashboard();
}

async function loadGroupDashboard() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/groups/me`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${groupToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load group dashboard.");
        }

        const group = data.group;

        document.getElementById("groupName").textContent = group.groupName;
        document.getElementById("groupId").textContent = group.groupId;
        document.getElementById("groupType").textContent = group.groupType;
        document.getElementById("coordinatorName").textContent = group.coordinatorName;
        document.getElementById("coordinatorEmail").textContent = group.coordinatorEmail;
        document.getElementById("coordinatorPhone").textContent = group.coordinatorPhone;
        document.getElementById("existingMemberCount").textContent = group.existingMemberCount;
        document.getElementById("accountStatus").textContent = group.accountStatus;

        document.getElementById("groupLocation").textContent =
            `${group.lga}, ${group.ward}, ${group.pollingUnit}, ${group.state}`;

        document.getElementById("contactAddress").textContent =
            group.contactAddress;

        sessionStorage.setItem(
            "groupData",
            JSON.stringify(group)
        );

        // Load group membership statistics
        await loadGroupStatistics();

    } catch (error) {
        dashboardMessage.textContent = error.message;

        if (
            error.message.includes("Invalid or expired token") ||
            error.message.includes("not active") ||
            error.message.includes("not found")
        ) {
            sessionStorage.removeItem("groupToken");
            sessionStorage.removeItem("groupData");

            setTimeout(() => {
                window.location.href = "group-login.html";
            }, 2000);
        }
    }
}

// Load group membership statistics
async function loadGroupStatistics() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/group-members`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${groupToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load membership statistics.");
        }

        const members = data.members || [];

        const total = members.length;

        const active = members.filter(member =>
            member.accountStatus === "active"
        ).length;

        const suspended = members.filter(member =>
            member.accountStatus === "suspended"
        ).length;

        document.getElementById("totalGroupMembers").textContent = total;

        document.getElementById("activeGroupMembers").textContent = active;

        document.getElementById("suspendedGroupMembers").textContent = suspended;

    } catch (error) {
        console.error("Statistics error:", error.message);
    }
}

// Group logout
document.getElementById("groupLogoutButton").addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to log out of your group account?"
    );

    if (!confirmLogout) {
        return;
    }

    sessionStorage.removeItem("groupToken");
    sessionStorage.removeItem("groupData");

    window.location.href = "group-login.html";
});

