document.addEventListener('DOMContentLoaded', () => {
    // State management
    let releases = [];
    let filteredReleases = [];
    let selectedRelease = null;
    let currentFilter = 'all';
    let searchQuery = '';

    // DOM Elements
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshIcon = refreshBtn.querySelector('.spinner');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const searchInput = document.getElementById('search-input');
    const filterPills = document.getElementById('filter-pills');
    const resultsCount = document.getElementById('results-count');
    const lastUpdated = document.getElementById('last-updated');
    const loadingState = document.getElementById('loading-state');
    const emptyState = document.getElementById('empty-state');
    const updatesList = document.getElementById('updates-list');
    
    // Details DOM Elements
    const detailPanel = document.getElementById('detail-panel');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const detailDefault = document.getElementById('detail-default');
    const detailActive = document.getElementById('detail-active');
    const detailBadge = document.getElementById('detail-badge');
    const detailDate = document.getElementById('detail-date');
    const detailTitle = document.getElementById('detail-title');
    const detailLink = document.getElementById('detail-link');
    const detailBody = document.getElementById('detail-body');
    
    // Composer DOM Elements
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCounter = document.getElementById('char-counter');
    const tweetBtn = document.getElementById('tweet-btn');

    // Theme Switcher Logic
    const sunIcon = themeToggleBtn.querySelector('.sun-icon');
    const moonIcon = themeToggleBtn.querySelector('.moon-icon');

    // Set initial theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    function setTheme(theme) {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
            sunIcon.classList.remove('hidden');
            moonIcon.classList.add('hidden');
            localStorage.setItem('theme', 'dark');
        }
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        setTheme(currentTheme);
    }

    // Fetch data from Flask API
    async function fetchReleases(silent = false) {
        if (!silent) {
            loadingState.classList.remove('hidden');
            updatesList.classList.add('hidden');
            emptyState.classList.add('hidden');
            resultsCount.textContent = 'Loading updates...';
        }
        
        refreshIcon.classList.add('spinning');
        refreshBtn.disabled = true;

        try {
            const response = await fetch('/api/releases');
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            
            if (data.status === 'success') {
                releases = data.releases;
                updateLastUpdatedTimestamp();
                applyFiltersAndRender();
            } else {
                throw new Error(data.message || 'Unknown server error');
            }
        } catch (error) {
            console.error('Error fetching release notes:', error);
            resultsCount.textContent = 'Failed to load';
            if (releases.length === 0) {
                emptyState.classList.remove('hidden');
                emptyState.querySelector('h3').textContent = 'Error loading feed';
                emptyState.querySelector('p').textContent = 'Please check your internet connection and try again.';
            }
        } finally {
            refreshIcon.classList.remove('spinning');
            refreshBtn.disabled = false;
            loadingState.classList.add('hidden');
        }
    }

    // Update the visual sync timestamp
    function updateLastUpdatedTimestamp() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        lastUpdated.textContent = `Synced at ${timeStr}`;
    }

    // Apply active filter and keyword search
    function applyFiltersAndRender() {
        const query = searchQuery.toLowerCase().trim();
        
        filteredReleases = releases.filter(item => {
            // 1. Check type filter
            const matchesFilter = currentFilter === 'all' || 
                                  item.type.toLowerCase() === currentFilter;
            
            // 2. Check search query
            const matchesSearch = !query || 
                                  item.text.toLowerCase().includes(query) || 
                                  item.type.toLowerCase().includes(query) || 
                                  item.date.toLowerCase().includes(query);
            
            return matchesFilter && matchesSearch;
        });

        renderList();
    }

    // Render cards to list panel
    function renderList() {
        updatesList.innerHTML = '';
        
        // Update results counter
        resultsCount.textContent = `${filteredReleases.length} Update${filteredReleases.length === 1 ? '' : 's'} Found`;

        if (filteredReleases.length === 0) {
            updatesList.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        updatesList.classList.remove('hidden');

        filteredReleases.forEach(item => {
            const card = document.createElement('div');
            card.className = `update-card ${item.type.toLowerCase()}`;
            if (selectedRelease && selectedRelease.id === item.id) {
                card.classList.add('selected');
            }

            card.innerHTML = `
                <div class="update-card-header">
                    <span class="badge">${item.type}</span>
                    <div class="card-actions-wrapper">
                        <span class="update-card-date">${item.date}</span>
                        <button class="copy-card-btn" title="Copy text to clipboard">
                            <svg class="icon btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="update-card-excerpt">${item.text}</div>
            `;

            // Card click selects it
            card.addEventListener('click', () => {
                selectRelease(item);
                document.querySelectorAll('.update-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
            });

            // Clipboard Copy handler
            const copyBtn = card.querySelector('.copy-card-btn');
            copyBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Stop selection on copy click
                navigator.clipboard.writeText(item.text).then(() => {
                    copyBtn.classList.add('copied');
                    const originalHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = `
                        <svg class="icon btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    `;
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.innerHTML = originalHTML;
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy: ', err);
                });
            });

            updatesList.appendChild(card);
        });
    }

    // Select release note and display in details panel
    function selectRelease(item) {
        selectedRelease = item;
        
        // Open slide-in drawer on mobile
        detailPanel.classList.add('open');

        // Hide default placeholder, show detailed layout
        detailDefault.classList.add('hidden');
        detailActive.classList.remove('hidden');

        // Populate detail header
        detailBadge.className = `badge`;
        detailBadge.textContent = item.type;
        // Dynamically style detail badge
        detailBadge.closest('.detail-active').className = `detail-active ${item.type.toLowerCase()}`;
        
        detailDate.textContent = item.date;
        detailTitle.textContent = `${item.type} Update`;
        detailLink.href = item.link;
        
        // Populate rendered HTML
        detailBody.innerHTML = item.html;
        
        // Scroll details panel back to top
        document.querySelector('.detail-body-container').scrollTop = 0;

        // Generate Tweet template text
        generateTweet(item);
    }

    // Tweet Composer: Generate preset text
    function generateTweet(item) {
        const typeHashtag = item.type.replace(/\s+/g, '');
        // Format snippet
        const maxSnippetLen = 140;
        let snippet = item.text;
        if (snippet.length > maxSnippetLen) {
            snippet = snippet.substring(0, maxSnippetLen).trim() + '...';
        }

        // Build default tweet structure
        const tweetText = `🚀 New #BigQuery #${typeHashtag} update (${item.date}):\n\n"${snippet}"\n\nRead details here: ${item.link}`;
        
        tweetTextarea.value = tweetText;
        updateCharCount();
    }

    // Live Tweet Character Count logic
    function updateCharCount() {
        const currentLen = tweetTextarea.value.length;
        const remaining = 280 - currentLen;
        
        charCounter.textContent = remaining;

        // Visual warnings based on character usage
        charCounter.className = 'char-counter';
        if (remaining < 0) {
            charCounter.classList.add('danger');
            tweetBtn.disabled = true;
            tweetBtn.style.opacity = 0.5;
            tweetBtn.style.cursor = 'not-allowed';
        } else {
            tweetBtn.disabled = false;
            tweetBtn.style.opacity = 1;
            tweetBtn.style.cursor = 'pointer';
            if (remaining <= 30) {
                charCounter.classList.add('warning');
            }
        }
    }

    // CSV Exporter logic
    function exportToCSV() {
        if (filteredReleases.length === 0) {
            alert("No release notes found to export.");
            return;
        }

        // Define headers
        const headers = ["Date", "Type", "Link", "Content"];
        
        // Escape quotes/commas and create rows
        const rows = filteredReleases.map(item => [
            item.date,
            item.type,
            item.link,
            item.text
        ].map(val => `"${val.replace(/"/g, '""')}"`).join(','));

        const csvContent = [headers.join(','), ...rows].join('\n');
        
        // Trigger browser download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const dateStr = new Date().toISOString().split('T')[0];
        
        link.setAttribute("href", url);
        link.setAttribute("download", `bigquery_releases_${dateStr}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // ==========================================================================
    // Event Listeners
    // ==========================================================================

    // Refresh button
    refreshBtn.addEventListener('click', () => fetchReleases(false));

    // Export CSV button
    exportCsvBtn.addEventListener('click', exportToCSV);

    // Theme Toggle button
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Close Drawer button (Mobile)
    closeDrawerBtn.addEventListener('click', () => {
        detailPanel.classList.remove('open');
    });

    // Keyword search filter (with debounce-like feel)
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyFiltersAndRender();
    });

    // Filtering tabs
    filterPills.addEventListener('click', (e) => {
        if (e.target.classList.contains('pill')) {
            // Toggle active styling
            filterPills.querySelectorAll('.pill').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            
            // Set current filter and render
            currentFilter = e.target.dataset.filter;
            applyFiltersAndRender();
        }
    });

    // Live character counting for text editor
    tweetTextarea.addEventListener('input', updateCharCount);

    // Tweet click trigger (redirect to web intent in new window)
    tweetBtn.addEventListener('click', () => {
        if (tweetBtn.disabled) return;
        const text = tweetTextarea.value;
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(twitterIntentUrl, '_blank', 'width=550,height=420');
    });

    // Initial load
    fetchReleases();
});
