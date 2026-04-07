/**
 * FitZone BI Data Engine (Full-Stack Edition)
 * Synchronizes with Node.js/Express API and MongoDB.
 */

const DataEngine = {
  rawData: [],
  filteredData: [],
  isLoaded: false,
  
  filters: {
    branch: 'All',
    month: 'All',
    city: 'All',
    membershipType: 'All'
  },

  /**
   * Synchronize with Intelligence API (GET /api/members)
   */
  async init() {
    if (this.isLoaded) return Promise.resolve(this.rawData);

    console.log("DataEngine: Initiating Global Synchronization...");
    const dataLoader = document.getElementById('dataLoader');
    
    try {
      // Connect to the actual backend API
      const response = await fetch('/api/members');
      
      if (!response.ok) {
        throw new Error(`API Synchronization Failure: ${response.status}`);
      }

      const dbData = await response.json();
      console.log("DataEngine: DB Records Received:", dbData.length);

      this.rawData = this.processData(dbData);
      this.filteredData = [...this.rawData];
      this.isLoaded = true;
      
      console.log("DataEngine: Initialization Complete. Sync Successful.");
      return this.rawData;
    } catch (error) {
      console.error("DataEngine: Critical API Sync Failure.");
      console.error("FALLBACK: Reverting to Local Intelligence Buffers...");
      
      // Automatic Fallback to Local Data Store (Bypasses "No Records" states)
      if (typeof FIT_ZONE_DATA !== 'undefined') {
        this.rawData = this.processData(FIT_ZONE_DATA);
        this.filteredData = [...this.rawData];
        this.isLoaded = true;
        return this.rawData;
      }
      
      if(dataLoader) dataLoader.innerHTML = `<p style="color:var(--danger)">DATABASE SYNC FAILURE: ${error.message}</p>`;
      return Promise.reject(error);
    }
  },

  processData(data) {
    const today = new Date();
    return data.map(item => {
      const expiry = new Date(item.ExpiryDate);
      const diffTime = expiry - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let riskLevel = 'Stable';
      if (item.ClassesAttended < 4 && diffDays <= 30) {
        riskLevel = item.ClassesAttended < 2 ? 'High' : 'Medium';
      }

      return {
        ...item,
        DaysToExpiry: diffDays,
        RiskLevel: riskLevel,
        IsActive: expiry >= today
      };
    });
  },

  applyFilters(newFilters = {}) {
    this.filters = { ...this.filters, ...newFilters };
    
    this.filteredData = this.rawData.filter(item => {
      const branchMatch = this.filters.branch === 'All' || item.Branch === this.filters.branch;
      const monthMatch = this.filters.month === 'All' || item.Month === this.filters.month;
      const cityMatch = this.filters.city === 'All' || item.City === this.filters.city;
      const typeMatch = this.filters.membershipType === 'All' || item.MembershipType === this.filters.membershipType;
      
      return branchMatch && monthMatch && cityMatch && typeMatch;
    });

    console.log(`DataEngine: Applied Filter Context. Match: ${this.filteredData.length}`);
    document.dispatchEvent(new CustomEvent('dataUpdate', { detail: this.filteredData }));
  },

  getKPIs() {
    const total = this.filteredData.length;
    if (total === 0) return { active: 0, renewal: 0, revenue: 0, dropout: 0 };

    const activeCount = this.filteredData.filter(d => d.IsActive).length;
    const renewedCount = this.filteredData.filter(d => d.RenewalStatus === 'Renewed').length;
    const revenue = this.filteredData.reduce((sum, d) => sum + (d.MembershipFee || 0), 0);
    const avgDropout = this.filteredData.reduce((sum, d) => sum + (d.DropoutCount || 0), 0) / total;

    return {
      active: activeCount,
      renewal: ((renewedCount / total) * 100).toFixed(1),
      revenue: revenue.toLocaleString(),
      dropout: avgDropout.toFixed(1)
    };
  }
};

const Components = {
  renderSidebar(activePage) {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    sidebar.innerHTML = `
      <div class="sidebar-header">
        <div class="flex items-center gap-4">
           <img src="assets/logo.png" style="width: 44px; height: 44px; border-radius: 50%;" alt="FitZone">
           <div style="flex-shrink: 0;">
             <h2 class="font-display text-2xl text-primary leading-none" style="letter-spacing: -0.02em;">FITZONE BI</h2>
             <p class="text-[9px] font-bold tracking-[0.2em] opacity-40 uppercase">Executive Suite</p>
           </div>
        </div>
      </div>
      <nav class="nav-list">
        <a href="dashboard.html" class="nav-item ${activePage === 'dashboard' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg>
          Strategic Dashboard
        </a>
        <a href="reports.html" class="nav-item ${activePage === 'reports' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg>
          Membership Audit
        </a>
        <a href="at-risk.html" class="nav-item ${activePage === 'at-risk' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>
          Retention Alerts
        </a>
        <a href="analytics.html" class="nav-item ${activePage === 'analytics' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-3 3"></path></svg>
          Performance Matrix
        </a>
        <a href="exploration.html" class="nav-item ${activePage === 'exploration' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
          Insights Discovery
        </a>
        <a href="story.html" class="nav-item ${activePage === 'story' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2a2.5 2.5 0 0 1 2.5 2.5v15"></path><path d="M21 19.5v-15a2.5 2.5 0 0 0-2.5-2.5a2.5 2.5 0 0 0-2.5 2.5v15"></path><path d="M2 19.5A2.5 2.5 0 0 1 4.5 17H21"></path><path d="M12 2v11"></path><path d="m15 10-3 3-3-3"></path></svg>
          Strategic Narrative
        </a>
      </nav>
      <div class="p-6 border-t border-border">
         <a href="index.html" class="btn btn-outline w-full block text-center" style="font-size: 0.85rem;">Log Out System</a>
      </div>
    `;
  },

  renderTopbar(title) {
    const topbar = document.querySelector('.topbar');
    if (!topbar) return;

    topbar.innerHTML = `
      <div style="flex: 1; min-width: 0;">
        <h2 class="font-display text-3xl text-foreground" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${title}</h2>
        <p class="text-[10px] text-muted-foreground font-bold tracking-[0.2em] uppercase">Executive Intelligence Session: ${new Date().toLocaleDateString()}</p>
      </div>
      <div class="flex items-center gap-6" style="flex-shrink: 0;">
        <div id="themeToggle" class="theme-toggle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="sun-icon"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path></svg>
        </div>
      </div>
    `;
  }
};
