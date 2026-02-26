/**
 * Attendance Tracker - Static SPA Logic
 */

// --- State Management ---
const state = {
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
    students: JSON.parse(localStorage.getItem('students')) || [
        { id: '1', name: 'Santhosh Venkat', registerNumber: '2021001', section: 'A', attendancePercentage: 85, attendanceHistory: {}, marks: { tamil: 90, english: 85, maths: 95, java: 88, nme: 92 } },
        { id: '2', name: 'John Doe', registerNumber: '2021002', section: 'A', attendancePercentage: 70, attendanceHistory: {}, marks: { tamil: 70, english: 75, maths: 65, java: 60, nme: 72 } },
        { id: '3', name: 'Jane Smith', registerNumber: '2021003', section: 'B', attendancePercentage: 92, attendanceHistory: {}, marks: { tamil: 95, english: 92, maths: 88, java: 94, nme: 90 } }
    ],
    currentView: 'dashboard',
    darkMode: localStorage.getItem('theme') === 'dark',
    attendanceDate: new Date().toISOString().split('T')[0],
    attendanceSection: 'A',
    selectedStudents: new Set(),
    reportMonth: new Date().toISOString().slice(0, 7),
    reportSection: 'All'
};

// --- Initialization ---
function init() {
    lucide.createIcons();
    applyTheme();
    updateAuthUI();
    
    if (state.currentUser) {
        showApp();
        navigateTo('dashboard');
    } else {
        showAuth();
        showView('login');
    }

    setupEventListeners();
}

// --- UI Transitions ---
function showAuth() {
    document.getElementById('auth-container').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function showApp() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
}

function showView(viewId) {
    const views = ['login', 'signup'];
    views.forEach(v => {
        const el = document.getElementById(`${v}-view`);
        if (v === viewId) {
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });
}

function navigateTo(viewId) {
    state.currentView = viewId;
    const views = ['dashboard', 'students', 'attendance', 'reports'];
    
    views.forEach(v => {
        const el = document.getElementById(`view-${v}`);
        const nav = document.getElementById(`nav-${v}`);
        
        if (v === viewId) {
            el.classList.remove('hidden');
            nav.classList.add('bg-primary/10', 'text-primary', 'font-medium');
            nav.classList.remove('text-slate-600', 'dark:text-slate-400');
        } else {
            el.classList.add('hidden');
            nav.classList.remove('bg-primary/10', 'text-primary', 'font-medium');
            nav.classList.add('text-slate-600', 'dark:text-slate-400');
        }
    });

    // Refresh view data
    renderView(viewId);
    
    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
        document.getElementById('sidebar').classList.add('-translate-x-full');
    }
}

function renderView(viewId) {
    switch (viewId) {
        case 'dashboard': renderDashboard(); break;
        case 'students': renderStudents(); break;
        case 'attendance': renderAttendance(); break;
        case 'reports': renderReports(); break;
    }
    lucide.createIcons();
}

// --- Auth Logic ---
function updateAuthUI() {
    // Any UI updates needed for auth state
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    // Simple simulation
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user || (email === 'admin@example.com' && password === 'password')) {
        const loggedInUser = user || { name: 'Admin User', email };
        state.currentUser = loggedInUser;
        localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        showApp();
        navigateTo('dashboard');
    } else {
        errorEl.textContent = 'Invalid email or password';
        errorEl.classList.remove('hidden');
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const errorEl = document.getElementById('signup-error');

    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === email)) {
        errorEl.textContent = 'Email already exists';
        errorEl.classList.remove('hidden');
        return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    state.currentUser = { name, email };
    localStorage.setItem('currentUser', JSON.stringify(state.currentUser));
    showApp();
    navigateTo('dashboard');
}

function logout() {
    state.currentUser = null;
    localStorage.removeItem('currentUser');
    showAuth();
    showView('login');
}

// --- Student Logic ---
function renderStudents() {
    const grid = document.getElementById('students-grid');
    const searchTerm = document.getElementById('students-search').value.toLowerCase();
    const section = document.getElementById('filter-section').value;
    const sortBy = document.getElementById('sort-by').value;

    let filtered = state.students.filter(s => 
        (s.name.toLowerCase().includes(searchTerm) || s.registerNumber.includes(searchTerm)) &&
        (section === 'All' || s.section === section)
    );

    filtered.sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'registerNumber') return a.registerNumber.localeCompare(b.registerNumber);
        if (sortBy === 'attendance') return b.attendancePercentage - a.attendancePercentage;
        return 0;
    });

    grid.innerHTML = filtered.map(s => `
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                        <i data-lucide="user" class="w-6 h-6"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-slate-900 dark:text-white line-clamp-1">${s.name}</h3>
                        <p class="text-xs text-slate-500 dark:text-slate-400 font-mono">${s.registerNumber}</p>
                    </div>
                </div>
                <div class="flex gap-1">
                    <button onclick="editStudent('${s.id}')" class="p-1.5 text-slate-400 hover:text-primary hover:bg-primary-light/20 rounded-full transition-colors">
                        <i data-lucide="edit" class="w-4 h-4"></i>
                    </button>
                    <button onclick="deleteStudent('${s.id}')" class="p-1.5 text-slate-400 hover:text-error hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
            <div class="space-y-2">
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500 dark:text-slate-400">Attendance</span>
                    <span class="font-semibold ${s.attendancePercentage >= 75 ? 'text-success' : 'text-error'}">${s.attendancePercentage}%</span>
                </div>
                <div class="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div class="h-full rounded-full ${s.attendancePercentage >= 75 ? 'bg-success' : 'bg-error'}" style="width: ${s.attendancePercentage}%"></div>
                </div>
            </div>
            <div class="pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-between text-xs text-slate-500">
                <span>Section ${s.section}</span>
                <span>ID: ${s.id.slice(0, 8)}</span>
            </div>
        </div>
    `).join('');
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-20 text-center text-slate-500">No students found.</div>';
    }
}

function openStudentModal(studentId = null) {
    const modal = document.getElementById('student-modal');
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('student-form');
    
    backdrop.classList.remove('hidden');
    modal.classList.remove('hidden');
    
    if (studentId) {
        const s = state.students.find(s => s.id === studentId);
        title.textContent = 'Edit Student';
        document.getElementById('student-id').value = s.id;
        document.getElementById('student-name').value = s.name;
        document.getElementById('student-reg').value = s.registerNumber;
        document.getElementById('student-section').value = s.section;
    } else {
        title.textContent = 'Add New Student';
        form.reset();
        document.getElementById('student-id').value = '';
    }
    lucide.createIcons();
}

function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
    document.getElementById('student-modal').classList.add('hidden');
}

function saveStudent(e) {
    e.preventDefault();
    const id = document.getElementById('student-id').value;
    const name = document.getElementById('student-name').value;
    const registerNumber = document.getElementById('student-reg').value;
    const section = document.getElementById('student-section').value;

    if (id) {
        const index = state.students.findIndex(s => s.id === id);
        state.students[index] = { ...state.students[index], name, registerNumber, section };
    } else {
        const newStudent = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            registerNumber,
            section,
            attendancePercentage: 0,
            attendanceHistory: {},
            marks: { tamil: 0, english: 0, maths: 0, java: 0, nme: 0 }
        };
        state.students.push(newStudent);
    }

    saveData();
    closeModal();
    renderStudents();
}

function editStudent(id) {
    openStudentModal(id);
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        state.students = state.students.filter(s => s.id !== id);
        saveData();
        renderStudents();
    }
}

// --- Attendance Logic ---
function renderAttendance() {
    const list = document.getElementById('attendance-list');
    const searchTerm = document.getElementById('attendance-search').value.toLowerCase();
    const date = state.attendanceDate;
    const section = state.attendanceSection;

    document.getElementById('attendance-date-display').textContent = `Mark attendance for ${new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
    document.getElementById('attendance-date-picker').value = date;
    document.getElementById('attendance-section-select').value = section;

    const sectionStudents = state.students.filter(s => 
        s.section === section && 
        (s.name.toLowerCase().includes(searchTerm) || s.registerNumber.includes(searchTerm))
    );

    list.innerHTML = sectionStudents.map(s => {
        const isPresent = s.attendanceHistory[date] !== false; // Default to present if not marked
        return `
            <div onclick="toggleAttendance('${s.id}')" class="flex items-center justify-between p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${!isPresent ? 'bg-red-50 dark:bg-red-900/10' : ''}">
                <div class="flex items-center gap-3 sm:gap-4">
                    <div onclick="event.stopPropagation(); toggleSelection('${s.id}')" class="p-1">
                        <input type="checkbox" ${state.selectedStudents.has(s.id) ? 'checked' : ''} class="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary">
                    </div>
                    <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm ${isPresent ? 'bg-success' : 'bg-error'}">
                        ${s.name.charAt(0)}
                    </div>
                    <div class="min-w-0">
                        <p class="font-medium text-slate-900 dark:text-white text-sm truncate">${s.name}</p>
                        <p class="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">${s.registerNumber}</p>
                    </div>
                </div>
                <div class="flex-shrink-0">
                    <i data-lucide="${isPresent ? 'check-circle' : 'x-circle'}" class="${isPresent ? 'text-success' : 'text-error'} w-6 h-6"></i>
                </div>
            </div>
        `;
    }).join('');

    if (sectionStudents.length === 0) {
        list.innerHTML = '<div class="p-12 text-center text-slate-500 text-sm">No students found in this section.</div>';
    }

    updateAttendanceStats(sectionStudents, date);
}

function toggleAttendance(id) {
    const student = state.students.find(s => s.id === id);
    const date = state.attendanceDate;
    const currentlyPresent = student.attendanceHistory[date] !== false;
    student.attendanceHistory[date] = !currentlyPresent;
    
    calculateAttendancePercentage(student);
    saveData();
    renderAttendance();
}

function updateAttendanceStats(students, date) {
    const present = students.filter(s => s.attendanceHistory[date] !== false).length;
    const absent = students.length - present;
    document.getElementById('present-count').textContent = present;
    document.getElementById('absent-count').textContent = absent;
}

function toggleSelection(id) {
    if (state.selectedStudents.has(id)) {
        state.selectedStudents.delete(id);
    } else {
        state.selectedStudents.add(id);
    }
    updateBulkActionsUI();
    renderAttendance();
}

function updateBulkActionsUI() {
    const bulkActions = document.getElementById('bulk-actions');
    if (state.selectedStudents.size > 0) {
        bulkActions.classList.remove('hidden');
    } else {
        bulkActions.classList.add('hidden');
    }
}

function markBulk(isPresent) {
    state.selectedStudents.forEach(id => {
        const student = state.students.find(s => s.id === id);
        if (student) {
            student.attendanceHistory[state.attendanceDate] = isPresent;
            calculateAttendancePercentage(student);
        }
    });
    state.selectedStudents.clear();
    updateBulkActionsUI();
    saveData();
    renderAttendance();
}

document.getElementById('select-all-attendance').addEventListener('change', (e) => {
    const section = state.attendanceSection;
    const date = state.attendanceDate;
    const searchTerm = document.getElementById('attendance-search').value.toLowerCase();
    
    const sectionStudents = state.students.filter(s => 
        s.section === section && 
        (s.name.toLowerCase().includes(searchTerm) || s.registerNumber.includes(searchTerm))
    );

    if (e.target.checked) {
        sectionStudents.forEach(s => state.selectedStudents.add(s.id));
    } else {
        sectionStudents.forEach(s => state.selectedStudents.delete(s.id));
    }
    updateBulkActionsUI();
    renderAttendance();
});

function calculateAttendancePercentage(student) {
    const history = Object.values(student.attendanceHistory);
    if (history.length === 0) {
        student.attendancePercentage = 100;
        return;
    }
    const presentCount = history.filter(v => v !== false).length;
    student.attendancePercentage = Math.round((presentCount / history.length) * 100);
}

function changeDate(days) {
    const d = new Date(state.attendanceDate);
    d.setDate(d.getDate() + days);
    state.attendanceDate = d.toISOString().split('T')[0];
    renderAttendance();
}

function saveAndNext() {
    changeDate(1);
}

// --- Dashboard Logic ---
function renderDashboard() {
    const total = state.students.length;
    const avg = total > 0 ? Math.round(state.students.reduce((acc, s) => acc + s.attendancePercentage, 0) / total) : 0;

    document.getElementById('stat-total-students').textContent = total;
    document.getElementById('stat-avg-attendance').textContent = `${avg}%`;

    const table = document.getElementById('dashboard-student-table');
    const searchTerm = document.getElementById('dashboard-search').value.toLowerCase();
    
    const filtered = state.students.filter(s => 
        s.name.toLowerCase().includes(searchTerm) || s.registerNumber.includes(searchTerm)
    ).slice(0, 10);

    table.innerHTML = filtered.map(s => `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <td class="p-4 font-medium text-slate-900 dark:text-white text-sm">${s.name}</td>
            <td class="p-4 text-slate-500 dark:text-slate-400 font-mono text-xs sm:text-sm">${s.registerNumber}</td>
            <td class="p-4 text-slate-500 dark:text-slate-400 text-sm hidden sm:table-cell">${s.section}</td>
            <td class="p-4">
                <span class="px-2 py-1 rounded-full text-[10px] sm:text-xs font-medium ${s.attendancePercentage >= 75 ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'}">
                    ${s.attendancePercentage}%
                </span>
            </td>
        </tr>
    `).join('');
}

// --- Reports Logic ---
function renderReports() {
    const table = document.getElementById('report-table-body');
    const month = state.reportMonth;
    const section = state.reportSection;
    const searchTerm = document.getElementById('report-search').value.toLowerCase();

    document.getElementById('report-month-display').textContent = `Attendance summary for ${new Date(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
    document.getElementById('report-month-picker').value = month;
    document.getElementById('report-section-select').value = section;

    const filtered = state.students.filter(s => 
        (section === 'All' || s.section === section) &&
        (s.name.toLowerCase().includes(searchTerm) || s.registerNumber.includes(searchTerm))
    );

    table.innerHTML = filtered.map(s => {
        const stats = getMonthlyStats(s, month);
        return `
            <tr class="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td class="p-4 text-slate-900 dark:text-slate-200 font-mono text-[10px] sm:text-sm">${s.registerNumber}</td>
                <td class="p-4 font-medium text-slate-900 dark:text-white text-xs sm:text-sm">${s.name}</td>
                <td class="p-4 text-slate-600 dark:text-slate-400 text-xs sm:text-sm hidden sm:table-cell">${s.section}</td>
                <td class="p-4 font-medium text-success text-xs sm:text-sm">${stats.present}</td>
                <td class="p-4 font-medium text-error text-xs sm:text-sm">${stats.absent}</td>
                <td class="p-4">
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-xs sm:text-sm ${stats.percentage < 75 ? 'text-error' : 'text-success'}">${stats.percentage}%</span>
                        <div class="w-12 sm:w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden hidden xs:block">
                            <div class="h-full rounded-full ${stats.percentage < 75 ? 'bg-error' : 'bg-success'}" style="width: ${stats.percentage}%"></div>
                        </div>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function getMonthlyStats(student, monthStr) {
    let present = 0;
    let absent = 0;
    Object.entries(student.attendanceHistory).forEach(([date, isPresent]) => {
        if (date.startsWith(monthStr)) {
            if (isPresent !== false) present++;
            else absent++;
        }
    });
    const total = present + absent;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100;
    return { present, absent, percentage };
}

// --- Export Logic ---
function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Attendance Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Month: ${state.reportMonth}`, 14, 30);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 36);

    const tableData = state.students.map(s => {
        const stats = getMonthlyStats(s, state.reportMonth);
        return [s.registerNumber, s.name, s.section, stats.present, stats.absent, `${stats.percentage}%` ];
    });

    doc.autoTable({
        startY: 45,
        head: [['Reg No', 'Name', 'Section', 'Present', 'Absent', 'Percentage']],
        body: tableData,
    });

    doc.save(`Attendance_Report_${state.reportMonth}.pdf`);
}

function exportExcelReport() {
    const data = state.students.map(s => {
        const stats = getMonthlyStats(s, state.reportMonth);
        return {
            'Register Number': s.registerNumber,
            'Name': s.name,
            'Section': s.section,
            'Present Days': stats.present,
            'Absent Days': stats.absent,
            'Attendance %': stats.percentage
        };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
    XLSX.writeFile(wb, `Attendance_Report_${state.reportMonth}.xlsx`);
}

function handleExcelImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);

        jsonData.forEach(row => {
            const newStudent = {
                id: Math.random().toString(36).substr(2, 9),
                name: row.Name || row.name || 'Unknown',
                registerNumber: String(row.RegisterNumber || row.reg_no || Math.floor(Math.random() * 100000)),
                section: row.Section || row.section || 'A',
                attendancePercentage: 100,
                attendanceHistory: {},
                marks: { tamil: 0, english: 0, maths: 0, java: 0, nme: 0 }
            };
            state.students.push(newStudent);
        });

        saveData();
        renderStudents();
        alert(`Imported ${jsonData.length} students successfully!`);
    };
    reader.readAsArrayBuffer(file);
}

// --- Helper Functions ---
function saveData() {
    localStorage.setItem('students', JSON.stringify(state.students));
}

function applyTheme() {
    if (state.darkMode) {
        document.documentElement.classList.add('dark');
        document.getElementById('dark-mode-icon').setAttribute('data-lucide', 'sun');
    } else {
        document.documentElement.classList.remove('dark');
        document.getElementById('dark-mode-icon').setAttribute('data-lucide', 'moon');
    }
    lucide.createIcons();
}

function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    localStorage.setItem('theme', state.darkMode ? 'dark' : 'light');
    applyTheme();
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('-translate-x-full');
}

// --- Event Listeners ---
function setupEventListeners() {
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
    document.getElementById('student-form').addEventListener('submit', saveStudent);
    
    document.getElementById('dashboard-search').addEventListener('input', renderDashboard);
    document.getElementById('students-search').addEventListener('input', renderStudents);
    document.getElementById('filter-section').addEventListener('change', renderStudents);
    document.getElementById('sort-by').addEventListener('change', renderStudents);
    
    document.getElementById('attendance-search').addEventListener('input', renderAttendance);
    document.getElementById('attendance-date-picker').addEventListener('change', (e) => {
        state.attendanceDate = e.target.value;
        renderAttendance();
    });
    document.getElementById('attendance-section-select').addEventListener('change', (e) => {
        state.attendanceSection = e.target.value;
        renderAttendance();
    });

    document.getElementById('report-month-picker').addEventListener('change', (e) => {
        state.reportMonth = e.target.value;
        renderReports();
    });
    document.getElementById('report-section-select').addEventListener('change', (e) => {
        state.reportSection = e.target.value;
        renderReports();
    });
    document.getElementById('report-search').addEventListener('input', renderReports);
}

// Start the app
init();
