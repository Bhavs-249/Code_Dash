// --- Profile Dropdown Logout Logic ---
document.addEventListener('DOMContentLoaded', function() {
	const profileMenu = document.querySelector('.profile-menu');
	if (profileMenu) {
		const logoutLink = profileMenu.querySelector('a[href="#logout"]');
		if (logoutLink) {
			logoutLink.addEventListener('click', function(e) {
				e.preventDefault();
				profileMenu.innerHTML = `
					<a href="login.html">Login</a>
					<a href="signup.html">Sign Up</a>
				`;
			});
		}
	}
});
// --- Settings Dropdown Functionality ---
document.addEventListener('DOMContentLoaded', function() {
	// Theme Switch
	const themeToggle = document.getElementById('theme-toggle');
	const body = document.body;
	// Font Size
	const fontSizeSelect = document.getElementById('font-size');
	// Font Style
	const fontStyleSelect = document.getElementById('font-style');
	// Backspace Toggle
	const backspaceToggle = document.getElementById('backspace-toggle');

	// Load settings from localStorage
	if(localStorage.getItem('theme') === 'dark') {
		body.classList.add('dark-theme');
		themeToggle.checked = true;
	}
	if(localStorage.getItem('fontSize')) {
		document.documentElement.style.fontSize = localStorage.getItem('fontSize');
		fontSizeSelect.value = localStorage.getItem('fontSize');
	}
	if(localStorage.getItem('fontStyle')) {
		document.body.style.fontFamily = localStorage.getItem('fontStyle');
		fontStyleSelect.value = localStorage.getItem('fontStyle');
	}
	if(localStorage.getItem('backspaceAllowed') === 'false') {
		backspaceToggle.checked = false;
	}

	// Theme toggle
	themeToggle.addEventListener('change', function() {
		if(this.checked) {
			body.classList.add('dark-theme');
			localStorage.setItem('theme', 'dark');
		} else {
			body.classList.remove('dark-theme');
			localStorage.setItem('theme', 'light');
		}
	});

	// Font size change
	fontSizeSelect.addEventListener('change', function() {
		document.documentElement.style.fontSize = this.value;
		localStorage.setItem('fontSize', this.value);
	});

	// Font style change
	fontStyleSelect.addEventListener('change', function() {
		document.body.style.fontFamily = this.value;
		localStorage.setItem('fontStyle', this.value);
	});

	// Backspace toggle
	backspaceToggle.addEventListener('change', function() {
		localStorage.setItem('backspaceAllowed', this.checked ? 'true' : 'false');
	});

	// Restrict backspace globally if not allowed
	document.addEventListener('keydown', function(e) {
		if(e.key === 'Backspace' && localStorage.getItem('backspaceAllowed') === 'false') {
			// Allow backspace in input/textarea only if focused
			const tag = document.activeElement.tagName.toLowerCase();
			if(tag !== 'input' && tag !== 'textarea' && !document.activeElement.isContentEditable) {
				e.preventDefault();
			}
		}
	});
});

// --- Feature Slider Hover Logic ---
document.addEventListener('DOMContentLoaded', function() {
	const slides = document.querySelectorAll('.feature-slide');
	let activeIndex = 0;
	function setActiveSlide(index) {
		slides.forEach((slide, i) => {
			slide.classList.toggle('active', i === index);
		});
		activeIndex = index;
	}
	slides.forEach((slide, i) => {
		slide.addEventListener('mouseenter', () => setActiveSlide(i));
	});
	setActiveSlide(0);
});

// --- Practice page logic ---
document.addEventListener('DOMContentLoaded', function() {
	const codeDisplay = document.getElementById('code-display');
	const typingArea = document.getElementById('typing-area');
	const startBtn = document.getElementById('start-typing');
	const resetBtn = document.getElementById('reset-typing');
	const finalResultEl = document.getElementById('final-result');
	const timedSelect = document.getElementById('timed-select');
	const timerEl = document.getElementById('timer');
	const wpmEl = document.getElementById('wpm');
	const accuracyEl = document.getElementById('accuracy');
	const scoreList = document.getElementById('score-list');

	if(!codeDisplay || !typingArea || !startBtn) return; // not on practice page

	const samples = [
		`function greet(name) {\n    return 'Hello, ' + name + '!';\n}\n\nconsole.log(greet('CodeDash'));`,
		`for (let i = 0; i < 5; i++) {\n    console.log(i);\n}`,
		`const arr = [1,2,3,4];\nconst doubled = arr.map(n => n * 2);\nconsole.log(doubled);`
	];

	let currentSample = '';
	let startTime = null;
	let timerInterval = null;

	function renderSampleText(text) {
		codeDisplay.innerHTML = '';
		for (let i = 0; i < text.length; i++) {
			const span = document.createElement('span');
			span.className = 'char';
			span.dataset.index = i;
			// preserve whitespace
			span.textContent = text[i];
			codeDisplay.appendChild(span);
		}
	}

	function loadSample(idx = 0) {
		currentSample = samples[idx % samples.length];
		renderSampleText(currentSample);
		typingArea.value = '';
		typingArea.removeAttribute('disabled');
		typingArea.style.borderColor = '';
		resetTimer();
	}

	function startTimer(durationSec = 0) {
		startTime = Date.now();
		if (timerInterval) clearInterval(timerInterval);
		if (!durationSec || durationSec <= 0) {
			// count-up
			timerEl.textContent = '00:00';
			timerInterval = setInterval(() => {
				const diff = Date.now() - startTime;
				const s = Math.floor(diff / 1000);
				const mm = String(Math.floor(s / 60)).padStart(2,'0');
				const ss = String(s % 60).padStart(2,'0');
				timerEl.textContent = `${mm}:${ss}`;
				updateWPM();
			}, 500);
		} else {
			// countdown
			timerInterval = setInterval(() => {
				const diff = Date.now() - startTime;
				const elapsed = Math.floor(diff / 1000);
				const remaining = Math.max(0, durationSec - elapsed);
				const mm = String(Math.floor(remaining / 60)).padStart(2,'0');
				const ss = String(remaining % 60).padStart(2,'0');
				timerEl.textContent = `${mm}:${ss}`;
				updateWPM();
				if (remaining <= 0) {
					clearInterval(timerInterval);
					// auto-submit when time's up
					submitAttempt(true);
				}
			}, 250);
		}
	}

	function resetTimer() {
		if (timerInterval) clearInterval(timerInterval);
		startTime = null;
		timerEl.textContent = '00:00';
		wpmEl.textContent = '0';
		accuracyEl.textContent = '0%';
	}

	function updateWPM() {
		if (!startTime) return;
		const elapsedMs = Date.now() - startTime;
		const minutes = elapsedMs / 60000;
		const typed = typingArea.value || '';
		// count correct characters
		let correctChars = 0;
		for (let i = 0; i < typed.length; i++) {
			if (typed[i] === currentSample[i]) correctChars++;
		}
		const words = correctChars / 5;
		const wpm = minutes > 0 ? Math.round(words / minutes) : 0;
		wpmEl.textContent = String(wpm);
		const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 0;
		accuracyEl.textContent = `${accuracy}%`;
	}

	// handle start
	startBtn.addEventListener('click', function() {
		const duration = timedSelect ? parseInt(timedSelect.value, 10) : 0;
		loadSample( Math.floor(Math.random() * samples.length) );
		typingArea.focus();
		startTimer(duration);
	});

	// reset
	resetBtn.addEventListener('click', function() {
		typingArea.value = '';
		typingArea.focus();
		renderSampleText(currentSample);
		resetTimer();
	});

	// submit/save
	function submitAttempt(fromAuto=false) {
		if (!currentSample) return;
		if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
		const endTime = Date.now();
		const elapsedMs = startTime ? (endTime - startTime) : 0;
		// if timed mode and elapsedMs === 0, use selected duration
		const selectedDuration = timedSelect ? parseInt(timedSelect.value,10) || 0 : 0;
		const minutes = (selectedDuration > 0) ? (selectedDuration / 60) : (elapsedMs / 60000 || 0.001);
		const typed = typingArea.value || '';
		let correctChars = 0;
		for (let i = 0; i < typed.length; i++) {
			if (typed[i] === currentSample[i]) correctChars++;
		}
		const words = correctChars / 5;
		const wpm = Math.round(words / minutes);
		const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 0;

		// save to localStorage
		const scores = JSON.parse(localStorage.getItem('practiceScores') || '[]');
		const entry = { time: new Date().toISOString(), wpm, accuracy, correctChars, totalTyped: typed.length };
		scores.unshift(entry);
		localStorage.setItem('practiceScores', JSON.stringify(scores.slice(0,10)));
		renderScores();

		// show final
		wpmEl.textContent = String(wpm);
		accuracyEl.textContent = `${accuracy}%`;
		// disable typing after submit
		if (typingArea) typingArea.setAttribute('disabled', 'true');
		// display on-page instead of alert
		if (finalResultEl) {
			// compute display time
			let displayTime = '';
			if (selectedDuration > 0) {
				const mm = String(Math.floor(selectedDuration/60)).padStart(2,'0');
				const ss = String(selectedDuration%60).padStart(2,'0');
				displayTime = `${mm}:${ss}`;
			} else {
				const s = Math.floor(elapsedMs/1000);
				const mm = String(Math.floor(s/60)).padStart(2,'0');
				const ss = String(s%60).padStart(2,'0');
				displayTime = `${mm}:${ss}`;
			}
			finalResultEl.innerHTML = `Result — WPM: <strong>${wpm}</strong> &nbsp; Time: <strong>${displayTime}</strong> &nbsp; Accuracy: <strong>${accuracy}%</strong>`;
		}
	}

	// per-character highlighting and backspace restriction inside typing area
	typingArea.addEventListener('input', function(e) {
		const typed = typingArea.value;
		const spans = codeDisplay.querySelectorAll('.char');
		for (let i = 0; i < spans.length; i++) {
			spans[i].classList.remove('correct','wrong','current');
			const ch = typed[i];
			if (typeof ch === 'undefined') continue;
			if (ch === spans[i].textContent) spans[i].classList.add('correct');
			else spans[i].classList.add('wrong');
		}
		// mark current position
		const pos = typed.length;
		if (spans[pos]) spans[pos].classList.add('current');

		// start timer on first input if not started
		if (!startTime) startTimer();

		updateWPM();
		// auto-submit when completed full sample exactly
		if (typed.length >= currentSample.length && typed === currentSample) {
			submitAttempt(false);
		}
	});

	// Prevent backspace in typing area if global setting disallows
	typingArea.addEventListener('keydown', function(e) {
		if (e.key === 'Backspace') {
			const backAllowed = localStorage.getItem('backspaceAllowed');
			if (backAllowed === 'false') {
				e.preventDefault();
			}
		}
	});

	function renderScores() {
		const scores = JSON.parse(localStorage.getItem('practiceScores') || '[]');
		scoreList.innerHTML = '';
		scores.forEach(s => {
			const li = document.createElement('li');
			li.textContent = `${new Date(s.time).toLocaleString()} — WPM: ${s.wpm}, Accuracy: ${s.accuracy}%`;
			scoreList.appendChild(li);
		});
	}

	// initial load
	renderScores();
});
