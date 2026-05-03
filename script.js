// Initialize application
let students = [];
let filteredStudents = [];
let editingId = null;

// DOM Elements
const studentForm = document.getElementById('studentForm');
const fullNameInput = document.getElementById('fullName');
const studentIdInput = document.getElementById('studentId');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const courseInput = document.getElementById('course');
const gpaInput = document.getElementById('gpa');
const studentsContainer = document.getElementById('studentsContainer');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const recordCountElement = document.getElementById('recordCount');
const notificationElement = document.getElementById('notification');

// Load students from localStorage on page load
window.addEventListener('DOMContentLoaded', () => {
    loadStudentsFromStorage();
    displayStudents();
});

// Form submission
studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addOrUpdateStudent();
});

// Search functionality
searchInput.addEventListener('input', (e) => {
    filterStudents(e.target.value);
});

// Clear search
clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    filteredStudents = [...students];
    displayStudents();
});

/**
 * Add or update a student
 */
function addOrUpdateStudent() {
    const fullName = fullNameInput.value.trim();
    const studentId = studentIdInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const course = courseInput.value.trim();
    const gpa = parseFloat(gpaInput.value);

    // Validation
    if (!fullName || !studentId || !email || !course || isNaN(gpa)) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    if (gpa < 0 || gpa > 4) {
        showNotification('GPA must be between 0 and 4.0', 'error');
        return;
    }

    // Check for duplicate Student ID (if adding new)
    if (!editingId && students.some(s => s.id === studentId)) {
        showNotification('Student ID already exists', 'error');
        return;
    }

    if (editingId) {
        // Update existing student
        const index = students.findIndex(s => s.id === editingId);
        if (index !== -1) {
            students[index] = {
                id: editingId,
                fullName,
                studentId,
                email,
                phone,
                course,
                gpa,
                createdAt: students[index].createdAt,
                updatedAt: new Date().toISOString()
            };
            showNotification('Student updated successfully!', 'success');
            editingId = null;
        }
    } else {
        // Add new student
        const newStudent = {
            id: Date.now().toString(),
            fullName,
            studentId,
            email,
            phone,
            course,
            gpa,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        students.push(newStudent);
        showNotification('Student added successfully!', 'success');
    }

    // Reset form and save
    resetForm();
    saveStudentsToStorage();
    filteredStudents = [...students];
    displayStudents();
}

/**
 * Edit a student
 */
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    // Fill form with student data
    fullNameInput.value = student.fullName;
    studentIdInput.value = student.studentId;
    studentIdInput.disabled = true; // Disable ID editing
    emailInput.value = student.email;
    phoneInput.value = student.phone;
    courseInput.value = student.course;
    gpaInput.value = student.gpa;

    editingId = id;

    // Update button text
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.textContent = 'Update Student';

    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Delete a student
 */
function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== id);
        filteredStudents = filteredStudents.filter(s => s.id !== id);
        saveStudentsToStorage();
        displayStudents();
        showNotification('Student deleted successfully!', 'info');
    }
}

/**
 * Filter students based on search input
 */
function filterStudents(searchTerm) {
    const term = searchTerm.toLowerCase().trim();

    if (!term) {
        filteredStudents = [...students];
    } else {
        filteredStudents = students.filter(student =>
            student.fullName.toLowerCase().includes(term) ||
            student.studentId.toLowerCase().includes(term)
        );
    }

    displayStudents();
}

/**
 * Display students
 */
function displayStudents() {
    const displayList = filteredStudents.length > 0 ? filteredStudents : students;

    if (displayList.length === 0) {
        studentsContainer.innerHTML = '<p class="no-students">No students found. Add one to get started!</p>';
        recordCountElement.textContent = 'Total Students: 0';
        return;
    }

    studentsContainer.innerHTML = displayList.map(student => createStudentCard(student)).join('');
    recordCountElement.textContent = `Total Students: ${students.length}`;

    // Attach event listeners to buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => editStudent(btn.dataset.id));
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteStudent(btn.dataset.id));
    });
}

/**
 * Create a student card HTML
 */
function createStudentCard(student) {
    const gpaClass = student.gpa >= 3.5 ? 'gpa-high' : student.gpa >= 3.0 ? 'gpa-medium' : 'gpa-low';

    return `
        <div class="student-card">
            <div class="card-header">
                <div class="card-name">${escapeHtml(student.fullName)}</div>
                <div class="card-id">ID: ${escapeHtml(student.studentId)}</div>
            </div>
            <div class="card-body">
                <div class="card-info">
                    <span class="info-label">Email:</span>
                    <span class="info-value">${escapeHtml(student.email)}</span>
                </div>
                <div class="card-info">
                    <span class="info-label">Phone:</span>
                    <span class="info-value">${student.phone ? escapeHtml(student.phone) : 'N/A'}</span>
                </div>
                <div class="card-info">
                    <span class="info-label">Course:</span>
                    <span class="info-value">${escapeHtml(student.course)}</span>
                </div>
                <div class="card-info">
                    <span class="info-label">GPA:</span>
                    <span class="gpa-badge ${gpaClass}">${student.gpa.toFixed(2)}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="btn-edit" data-id="${student.id}">✏️ Edit</button>
                <button class="btn-delete" data-id="${student.id}">🗑️ Delete</button>
            </div>
        </div>
    `;
}

/**
 * Reset form
 */
function resetForm() {
    studentForm.reset();
    editingId = null;
    studentIdInput.disabled = false;
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.textContent = 'Add Student';
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    notificationElement.textContent = message;
    notificationElement.className = `notification ${type} show`;

    setTimeout(() => {
        notificationElement.classList.remove('show');
    }, 3000);
}

/**
 * Save students to localStorage
 */
function saveStudentsToStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

/**
 * Load students from localStorage
 */
function loadStudentsFromStorage() {
    const data = localStorage.getItem('students');
    if (data) {
        try {
            students = JSON.parse(data);
            filteredStudents = [...students];
        } catch (error) {
            console.error('Error loading students from localStorage:', error);
            students = [];
            filteredStudents = [];
        }
    }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
