/**
 * FitZone Dashboard Logic (Q5)
 * Controls Module 2: KPI, Charts, Filters, and Trainer Table.
 */

const DashboardLogic = {
  charts: {},

  init() {
    DataEngine.init().then(() => {
      this.updateKPIs();
      this.renderCharts();
      this.renderTrainerTable();
      this.setupFilters();
    });

    // Listen for data updates
    document.addEventListener('dataUpdate', () => {
      this.updateKPIs();
      this.updateCharts();
      this.renderTrainerTable();
    });
  },

  updateKPIs() {
    const kpis = DataEngine.getKPIs();
    document.getElementById('activeMembers').innerText = kpis.active;
    document.getElementById('renewalRate').innerText = kpis.renewal + '%';
    document.getElementById('monthlyRevenue').innerText = '₹' + kpis.revenue;
    document.getElementById('dropoutRate').innerText = kpis.dropout + '%';
  },

  renderCharts() {
    // 1. Bar Chart: Members by Branch
    const branchCtx = document.getElementById('branchBarChart').getContext('2d');
    const branchData = this.getBranchChartData();
    this.charts.branch = new Chart(branchCtx, {
      type: 'bar',
      data: {
        labels: branchData.labels,
        datasets: [{
          label: 'Total Active Members',
          data: branchData.values,
          backgroundColor: 'hsla(199, 89%, 48%, 0.8)',
          borderRadius: 8
        }]
      },
      options: this.getChartOptions()
    });

    // 2. Line Chart: Enrollment Velocity
    const lineCtx = document.getElementById('enrollmentLineChart').getContext('2d');
    const lineData = this.getEnrollmentChartData();
    this.charts.enrollment = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: lineData.labels,
        datasets: [{
          label: 'Enrollment Count',
          data: lineData.values,
          borderColor: 'hsl(199, 89%, 48%)',
          backgroundColor: 'hsla(199, 89%, 48%, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: this.getChartOptions()
    });

    // 3. Pie Chart: Membership Type
    const pieCtx = document.getElementById('membershipPieChart').getContext('2d');
    const pieData = this.getMembershipChartData();
    this.charts.membership = new Chart(pieCtx, {
      type: 'pie',
      data: {
        labels: pieData.labels,
        datasets: [{
          data: pieData.values,
          backgroundColor: ['hsl(199, 89%, 48%)', 'hsl(217, 91%, 60%)', 'hsl(240, 5%, 33%)']
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  },

  updateCharts() {
    const branchData = this.getBranchChartData();
    this.charts.branch.data.labels = branchData.labels;
    this.charts.branch.data.datasets[0].data = branchData.values;
    this.charts.branch.update();

    const lineData = this.getEnrollmentChartData();
    this.charts.enrollment.data.labels = lineData.labels;
    this.charts.enrollment.data.datasets[0].data = lineData.values;
    this.charts.enrollment.update();

    const pieData = this.getMembershipChartData();
    this.charts.membership.data.labels = pieData.labels;
    this.charts.membership.data.datasets[0].data = pieData.values;
    this.charts.membership.update();
  },

  renderTrainerTable() {
    const counts = {};
    DataEngine.filteredData.forEach(d => {
      counts[d.TrainerName] = (counts[d.TrainerName] || 0) + 1;
    });

    const topTrainers = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const tbody = document.querySelector('#trainerTable tbody');
    tbody.innerHTML = topTrainers.map(t => `
      <tr>
        <td class="font-bold text-foreground">${t[0]}</td>
        <td>${t[1]} Active Clients</td>
        <td><div class="status-low" style="width: 80%">Score: 9.4</div></td>
        <td><span class="badge badge-success">Optimized</span></td>
      </tr>
    `).join('');
  },

  setupFilters() {
    document.getElementById('branchFilter').addEventListener('change', (e) => {
      DataEngine.applyFilters({ branch: e.target.value });
    });
    document.getElementById('monthFilter').addEventListener('change', (e) => {
      DataEngine.applyFilters({ month: e.target.value });
    });
  },

  getBranchChartData() {
    const counts = {};
    DataEngine.filteredData.forEach(d => {
      counts[d.Branch] = (counts[d.Branch] || 0) + 1;
    });
    return { labels: Object.keys(counts), values: Object.values(counts) };
  },

  getEnrollmentChartData() {
    const months = ["January", "February", "March", "November", "December"];
    const counts = {};
    DataEngine.filteredData.forEach(d => {
      counts[d.Month] = (counts[d.Month] || 0) + 1;
    });
    return { labels: months, values: months.map(m => counts[m] || 0) };
  },

  getMembershipChartData() {
    const types = ["Premium", "Standard", "Basic"];
    const counts = {};
    DataEngine.filteredData.forEach(d => {
      counts[d.MembershipType] = (counts[d.MembershipType] || 0) + 1;
    });
    return { labels: types, values: types.map(t => counts[t] || 0) };
  },

  getChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
        x: { grid: { display: false } }
      }
    };
  }
};

DashboardLogic.init();
