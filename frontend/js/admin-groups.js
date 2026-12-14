
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const tableBody = document.getElementById("groupsTableBody");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const loadAllButton = document.getElementById("loadAllButton");
const message = document.getElementById("message");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

// Load registered groups
async function loadGroups(search = "") {
    tableBody.innerHTML =
        `<tr><td colspan="8">Loading groups...</td></tr>`;

    message.textContent = "";

    try {
        const url = new URL(`${API_BASE_URL}/api/admin/groups`);

        if (search) {
            url.searchParams.set("search", search);
        }

        const response = await fetch(url, {
            headers: {
                "Authorization": `Bearer ${adminToken}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load groups.");
        }

        tableBody.innerHTML = "";

        if (data.groups.length === 0) {
            tableBody.innerHTML =
                `<tr><td colspan="8">No groups found.</td></tr>`;
            return;
        }

        data.groups.forEach(group => {
            const row = document.createElement("tr");

            const values = [
                group.groupId,
                group.groupName,
                group.groupType,
                group.coordinatorName,
                group.coordinatorEmail,
                group.coordinatorPhone,
                group.accountStatus
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "Not provided";
                row.appendChild(cell);
            });

           const actionCell = document.createElement("td");

// View Details button
const detailsButton = document.createElement("button");

detailsButton.textContent = "View Details";
detailsButton.style.padding = "8px 12px";
detailsButton.style.marginRight = "5px";
detailsButton.style.border = "none";
detailsButton.style.borderRadius = "5px";
detailsButton.style.cursor = "pointer";
detailsButton.style.background = "#123b75";
detailsButton.style.color = "white";

detailsButton.addEventListener("click", () => {
    window.location.href =
        `admin-group-details.html?id=${encodeURIComponent(group._id)}`;
});

actionCell.appendChild(detailsButton);

const statusButton = document.createElement("button");

            statusButton.textContent =
                group.accountStatus === "active"
                    ? "Suspend"
                    : "Reactivate";

            statusButton.style.padding = "8px 12px";
            statusButton.style.border = "none";
            statusButton.style.borderRadius = "5px";
            statusButton.style.cursor = "pointer";
            statusButton.style.color = "white";

            statusButton.style.background =
                group.accountStatus === "active"
                    ? "#c0392b"
                    : "#218838";

            statusButton.addEventListener("click", () => {
                updateGroupStatus(
                    group._id,
                    group.accountStatus === "active"
                        ? "suspended"
                        : "active"
                );
            });

            actionCell.appendChild(statusButton);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });

        message.textContent =
            `${data.count} group record(s) displayed.`;

        message.style.color = "green";

    } catch (error) {
        tableBody.innerHTML =
            `<tr><td colspan="8">Unable to load groups.</td></tr>`;

        message.textContent = error.message;
        message.style.color = "red";
    }
}

// Suspend or reactivate a group
async function updateGroupStatus(groupId, accountStatus) {
    const action =
        accountStatus === "suspended" ? "suspend" : "reactivate";

    const confirmed = confirm(
        `Are you sure you want to ${action} this group account?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/groups/${encodeURIComponent(groupId)}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    accountStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Group status update failed."
            );
        }

        alert(data.message);

        loadGroups(searchInput.value.trim());

    } catch (error) {
        alert(error.message);
    }
}

// Search groups
searchButton.addEventListener("click", () => {
    loadGroups(searchInput.value.trim());
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        loadGroups(searchInput.value.trim());
    }
});

// Load all groups
loadAllButton.addEventListener("click", () => {
    searchInput.value = "";
    loadGroups();
});

// Initial load
loadGroups();
