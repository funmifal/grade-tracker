const STORAGE_KEY = 'gradeTrackerCourses';

let courses = [];

function loadCourses() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            courses = JSON.parse(stored);
        } catch {
            courses = [];
        }
    }
}

function saveCourses() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function getGrade(score) {
    if (score >= 70) return 'A';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C';
    if (score >= 45) return 'D';
    if (score >= 40) return 'E';
    return 'F';
}

function getGradeClass(score) {
    if (score >= 70) return 'grade-a';
    if (score >= 60) return 'grade-b';
    if (score >= 50) return 'grade-c';
    if (score >= 45) return 'grade-d';
    if (score >= 40) return 'grade-e';
    return 'grade-f';
}

function calculateAverage() {
    if (courses.length === 0) return null;
    const sum = courses.reduce((acc, c) => acc + c.score, 0);
    return sum / courses.length;
}

function renderAverage() {
    const display = document.getElementById('averageDisplay');
    const avg = calculateAverage();
    if (avg === null) {
        display.textContent = '--';
    } else {
        display.textContent = avg.toFixed(1) + '%';
    }
}

function renderList() {
    const list = document.getElementById('courseList');
    if (courses.length === 0) {
        list.innerHTML = '<p class="empty-msg">No courses added yet.</p>';
        return;
    }

    let html = '';
    for (let i = 0; i < courses.length; i++) {
        const c = courses[i];
        const grade = getGrade(c.score);
        html += `
            <div class="course-item" data-index="${i}">
                <div class="course-info">
                    <span class="course-name">${escapeHtml(c.name)}</span>
                    <span class="course-score">${c.score}</span>
                    <span class="course-grade">${grade}</span>
                </div>
                <button class="remove-btn" data-index="${i}" title="Remove course">&times;</button>
            </div>
        `;
    }
    list.innerHTML = html;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addCourse(name, score) {
    courses.push({ name: name.trim(), score: score });
    saveCourses();
    renderList();
    renderAverage();
}

function removeCourse(index) {
    courses.splice(index, 1);
    saveCourses();
    renderList();
    renderAverage();
}

function showError(msg) {
    const err = document.getElementById('errorMsg');
    err.textContent = msg;
    err.classList.remove('hidden');
}

function hideError() {
    document.getElementById('errorMsg').classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', function () {
    loadCourses();

    const nameInput = document.getElementById('courseName');
    const scoreInput = document.getElementById('courseScore');
    const addBtn = document.getElementById('addBtn');

    function handleAdd() {
        hideError();

        const name = nameInput.value.trim();
        const scoreRaw = scoreInput.value;

        if (!name) {
            showError('Please enter a course name.');
            nameInput.focus();
            return;
        }
        if (scoreRaw === '') {
            showError('Please enter a score.');
            scoreInput.focus();
            return;
        }

        const score = parseFloat(scoreRaw);
        if (isNaN(score) || score < 0 || score > 100) {
            showError('Score must be a number between 0 and 100.');
            scoreInput.focus();
            return;
        }

        addCourse(name, score);
        nameInput.value = '';
        scoreInput.value = '';
        nameInput.focus();
    }

    addBtn.addEventListener('click', handleAdd);

    nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            scoreInput.focus();
        }
    });

    scoreInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
        }
    });

    document.getElementById('courseList').addEventListener('click', function (e) {
        const btn = e.target.closest('.remove-btn');
        if (btn) {
            const idx = parseInt(btn.dataset.index, 10);
            if (!isNaN(idx)) {
                removeCourse(idx);
            }
        }
    });

    renderList();
    renderAverage();
});
