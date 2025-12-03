const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== 'SUPER_ADMIN') {
        alert('Access denied. Admin only.');
        window.location.href = 'dashboard.html';
        return;
    }

    document.getElementById('userName').textContent = userData.username || 'Admin';
    loadStatistics();
    loadUsers();
    loadNINRecords();

    document.getElementById('createUserForm')?.addEventListener('submit', createUser);
});

async function loadStatistics() {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/admin/statistics`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            const stats = data.data;
            document.getElementById('totalUsers').textContent = stats.totalUsers;
            document.getElementById('totalNINs').textContent = stats.totalNINRecords;
            document.getElementById('totalVerifications').textContent = stats.totalVerifications;

            const successRate = stats.totalVerifications > 0 
                ? Math.round((stats.successfulVerifications / stats.totalVerifications) * 100) 
                : 0;
            document.getElementById('successRate').textContent = successRate + '%';
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadUsers() {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.data.length > 0) {
            let tableHTML = `
                <table class="table table-striped table-hover">
                    <thead class="table-dark">
                        <tr>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            data.data.forEach(user => {
                const statusBadge = user.is_active 
                    ? '<span class="badge bg-success">Active</span>' 
                    : '<span class="badge bg-danger">Inactive</span>';

                tableHTML += `
                    <tr>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td>${user.first_name} ${user.last_name}</td>
                        <td><span class="badge bg-info">${user.role}</span></td>
                        <td>${statusBadge}</td>
                        <td>
                            <button class="btn btn-sm btn-warning" onclick="editUser(${user.id})">Edit</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                        </td>
                    </tr>
                `;
            });

            tableHTML += `
                    </tbody>
                </table>
            `;

            document.getElementById('usersTable').innerHTML = tableHTML;
        } else {
            document.getElementById('usersTable').innerHTML = '<div class="alert alert-info">No users found.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('usersTable').innerHTML = '<div class="alert alert-danger">Failed to load users.</div>';
    }
}

async function loadNINRecords() {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/admin/nin-records`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.data.length > 0) {
            let tableHTML = `
                <table class="table table-striped table-hover">
                    <thead class="table-dark">
                        <tr>
                            <th>NIN</th>
                            <th>Full Name</th>
                            <th>Date of Birth</th>
                            <th>Status</th>
                            <th>Created</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            data.data.forEach(record => {
                const verifiedBadge = record.verified 
                    ? '<span class="badge bg-success">Verified</span>' 
                    : '<span class="badge bg-warning">Pending</span>';
                const date = new Date(record.created_at).toLocaleDateString();

                tableHTML += `
                    <tr>
                        <td>${record.nin}</td>
                        <td>${record.first_name} ${record.last_name}</td>
                        <td>${new Date(record.date_of_birth).toLocaleDateString()}</td>
                        <td>${verifiedBadge}</td>
                        <td>${date}</td>
                    </tr>
                `;
            });

            tableHTML += `
                    </tbody>
                </table>
            `;

            document.getElementById('ninTable').innerHTML = tableHTML;
        } else {
            document.getElementById('ninTable').innerHTML = '<div class="alert alert-info">No NIN records found.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('ninTable').innerHTML = '<div class="alert alert-danger">Failed to load NIN records.</div>';
    }
}

async function createUser(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const formData = {
        username: document.getElementById('newUsername').value,
        email: document.getElementById('newEmail').value,
        password: document.getElementById('newPassword').value,
        firstName: document.getElementById('newFirstName').value,
        lastName: document.getElementById('newLastName').value,
        roleId: parseInt(document.getElementById('newRole').value)
    };

    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('User created successfully!');
            document.getElementById('createUserForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('createUserModal'));
            modal.hide();
            loadUsers();
            loadStatistics();
        } else {
            alert(data.message || 'Failed to create user');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while creating user.');
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/admin/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            alert('User deleted successfully!');
            loadUsers();
            loadStatistics();
        } else {
            alert(data.message || 'Failed to delete user');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred while deleting user.');
    }
}

function editUser(userId) {
    alert('Edit functionality will be implemented in the next update.');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
