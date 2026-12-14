
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupToken = sessionStorage.getItem("groupToken");

const addMemberForm = document.getElementById("addMemberForm");
const addMemberButton = document.getElementById("addMemberButton");
const addMemberMessage = document.getElementById("addMemberMessage");
const membersList = document.getElementById("membersList");
const totalMembers = document.getElementById("totalMembers");
const refreshMembersButton = document.getElementById("refreshMembersButton");
const memberSearchInput = document.getElementById("memberSearchInput");

let allGroupMembers = [];

if (!groupToken) {
    window.location.href = "group-login.html";
} else {
    loadGroupMembers();
}

// Add an existing individual member
addMemberForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const membershipId = document
        .getElementById("membershipId")
        .value.trim();

    addMemberButton.disabled = true;
    addMemberButton.textContent = "Adding...";
    addMemberMessage.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/group-members/add`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${groupToken}`
                },
                body: JSON.stringify({ membershipId })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to add member.");
        }

        addMemberMessage.textContent = data.message;
        addMemberMessage.style.color = "green";

        addMemberForm.reset();

        await loadGroupMembers();

    } catch (error) {
        addMemberMessage.textContent = error.message;
        addMemberMessage.style.color = "red";

    } finally {
        addMemberButton.disabled = false;
        addMemberButton.textContent = "Add Member";
    }
});

// Load members belonging to this group
async function loadGroupMembers() {
    membersList.textContent = "Loading members...";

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
            throw new Error(data.message || "Unable to load members.");
        }

        allGroupMembers = data.members || [];

        totalMembers.textContent =
            `Total Members: ${data.totalMembers}`;

        displayGroupMembers(allGroupMembers);

    } catch (error) {
        membersList.textContent = error.message;
    }
}

// Display members
function displayGroupMembers(members) {
    membersList.replaceChildren();

    if (members.length === 0) {
        membersList.textContent =
            allGroupMembers.length === 0
                ? "No members have been added to this group yet."
                : "No members match your search.";
        return;
    }

    members.forEach(member => {
        const card = document.createElement("div");
        card.className = "member-card";

        if (member.photograph) {
            const photo = document.createElement("img");
            photo.className = "member-photo";
            photo.src = member.photograph;
            photo.alt = "Member photograph";
            card.appendChild(photo);
        }

        const name = document.createElement("h4");
        name.textContent =
            `${member.firstName} ${member.lastName}`;
        card.appendChild(name);

        const details = [
            `Membership ID: ${member.membershipId}`,
            `Email: ${member.email}`,
            `Phone: ${member.phone}`,
            `Status: ${member.accountStatus}`
        ];

        details.forEach(detail => {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            card.appendChild(paragraph);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove Member";
        removeButton.className = "remove-member-button";

        removeButton.addEventListener("click", () => {
            removeGroupMember(member.membershipId, removeButton);
        });

        card.appendChild(removeButton);
        membersList.appendChild(card);
    });
}

// Search members by name, ID, email or phone
memberSearchInput.addEventListener("input", () => {
    const searchTerm = memberSearchInput.value
        .trim()
        .toLowerCase();

    const filteredMembers = allGroupMembers.filter(member => {
        const searchableText = [
            member.firstName,
            member.lastName,
            member.membershipId,
            member.email,
            member.phone
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm);
    });

    displayGroupMembers(filteredMembers);
});

// Remove a member from this group only
async function removeGroupMember(membershipId, button) {
    const confirmed = window.confirm(
        `Are you sure you want to remove member ${membershipId} from this group?`
    );

    if (!confirmed) {
        return;
    }

    button.disabled = true;
    button.textContent = "Removing...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/group-members/remove/${encodeURIComponent(membershipId)}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${groupToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to remove member.");
        }

        alert(data.message);

        await loadGroupMembers();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = "Remove Member";
    }
}

// Refresh member list
refreshMembersButton.addEventListener("click", loadGroupMembers);
