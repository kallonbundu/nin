const API_URL = 'http://localhost:5000/api';

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }

    const userData = JSON.parse(user);
    document.getElementById('userName').textContent = userData.username || 'User';

    // Load verification logs on page load
    loadVerificationLogs();

    // Setup navigation
    setupNavigation();

    // Setup forms
    setupForms();
});

function setupNavigation() {
    document.querySelectorAll('.list-group-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all items
            document.querySelectorAll('.list-group-item').forEach(i => {
                i.classList.remove('active');
            });

            // Add active class to clicked item
            item.classList.add('active');

            // Hide all sections
            document.querySelectorAll('.section-content').forEach(section => {
                section.classList.add('d-none');
            });

            // Show selected section
            const section = item.getAttribute('data-section');
            const sectionElement = document.getElementById(`${section}-section`);
            if (sectionElement) {
                sectionElement.classList.remove('d-none');
                if (section === 'logs') {
                    loadVerificationLogs();
                }
            }
        });
    });
}

function setupForms() {
    // Verify NIN form
    document.getElementById('verifyForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nin = document.getElementById('nin').value;
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const dateOfBirth = document.getElementById('dateOfBirth').value;

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_URL}/nin/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ nin, firstName, lastName, dateOfBirth })
            });

            const data = await response.json();

            const resultDiv = document.getElementById('verifyResult');
            if (data.verified) {
                resultDiv.innerHTML = `
                    <div class="alert alert-success">
                        <h5>✓ Verification Successful</h5>
                        <p><strong>NIN:</strong> ${data.data.nin}</p>
                        <p><strong>Name:</strong> ${data.data.first_name} ${data.data.last_name}</p>
                        <p><strong>Date of Birth:</strong> ${new Date(data.data.date_of_birth).toLocaleDateString()}</p>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div class="alert alert-danger">
                        <h5>✗ Verification Failed</h5>
                        <p>The provided information does not match our records.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error:', error);
            document.getElementById('verifyResult').innerHTML = `
                <div class="alert alert-danger">An error occurred. Please try again.</div>
            `;
        }
    });

    // Search NIN form
    document.getElementById('searchForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nin = document.getElementById('searchNin').value;
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${API_URL}/nin/search/${nin}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            const resultDiv = document.getElementById('searchResult');

            if (response.ok) {
                const record = data.data;
                resultDiv.innerHTML = `
                    <div class="alert alert-info">
                        <h5>NIN Record Found</h5>
                        <table class="table">
                            <tr>
                                <th>NIN:</th>
                                <td>${record.nin}</td>
                            </tr>
                            <tr>
                                <th>Full Name:</th>
                                <td>${record.first_name} ${record.middle_name || ''} ${record.last_name}</td>
                            </tr>
                            <tr>
                                <th>Date of Birth:</th>
                                <td>${new Date(record.date_of_birth).toLocaleDateString()}</td>
                            </tr>
                            <tr>
                                <th>Gender:</th>
                                <td>${record.gender || 'N/A'}</td>
                            </tr>
                            <tr>
                                <th>Phone:</th>
                                <td>${record.phone_number || 'N/A'}</td>
                            </tr>
                            <tr>
                                <th>Email:</th>
                                <td>${record.email || 'N/A'}</td>
                            </tr>
                        </table>
                    </div>
                `;
            } else {
                resultDiv.innerHTML = `
                    <div class="alert alert-warning">
                        <h5>No Record Found</h5>
                        <p>${data.message}</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error:', error);
            document.getElementById('searchResult').innerHTML = `
                <div class="alert alert-danger">An error occurred. Please try again.</div>
            `;
        }
    });
}

async function loadVerificationLogs() {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_URL}/nin/logs`, {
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
                            <th>Type</th>
                            <th>Status</th>
                            <th>Date & Time</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            data.data.forEach(log => {
                const date = new Date(log.timestamp);
                const statusBadge = log.status === 'SUCCESS' 
                    ? `<span class="badge bg-success">${log.status}</span>` 
                    : `<span class="badge bg-danger">${log.status}</span>`;

                tableHTML += `
                    <tr>
                        <td>${log.nin}</td>
                        <td>${log.verification_type}</td>
                        <td>${statusBadge}</td>
                        <td>${date.toLocaleString()}</td>
                    </tr>
                `;
            });

            tableHTML += `
                    </tbody>
                </table>
            `;

            document.getElementById('logsTable').innerHTML = tableHTML;
        } else {
            document.getElementById('logsTable').innerHTML = `
                <div class="alert alert-info">No verification logs yet.</div>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('logsTable').innerHTML = `
            <div class="alert alert-danger">Failed to load logs.</div>
        `;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
