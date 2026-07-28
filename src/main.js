const { invoke } = window.__TAURI__.core;

let chart;
let currentFocus = 'CPU';
let isPaused = false;
let processFilterQuery = '';
let processSortBy = 'cpu';

async function initChart() {
  const ctx = document.getElementById('performanceChart').getContext('2d');
  
  const cpuGradient = ctx.createLinearGradient(0, 0, 0, 400);
  cpuGradient.addColorStop(0, '#4facfe');
  cpuGradient.addColorStop(1, '#00f2fe');

  const ramGradient = ctx.createLinearGradient(0, 0, 0, 400);
  ramGradient.addColorStop(0, '#ff0844');
  ramGradient.addColorStop(1, '#ffb199');

  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['CPU', 'Free CPU', 'RAM', 'Free RAM'],
      datasets: [
        {
          label: 'CPU Usage',
          data: [0, 100],
          backgroundColor: [cpuGradient, 'rgba(255,255,255,0.05)'],
          borderWidth: 0,
          borderRadius: 20,
          cutout: '80%',
          rotation: -90,
          circumference: 360,
        },
        {
          label: 'RAM Usage',
          data: [0, 100],
          backgroundColor: [ramGradient, 'rgba(255,255,255,0.02)'],
          borderWidth: 0,
          borderRadius: 20,
          cutout: '70%',
          rotation: -90,
          circumference: 360,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      animation: {
        animateScale: true,
        animateRotate: true,
        duration: 800,
        easing: 'easeOutQuart'
      }
    }
  });
}

function showConfirmModal(procName, pid) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    const procNameSpan = document.getElementById('modal-proc-name');
    const confirmBtn = document.getElementById('modal-confirm-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');

    procNameSpan.innerHTML = `<strong>${procName}</strong> (PID: ${pid})`;
    modal.classList.add('show');

    const handleConfirm = () => {
      cleanup();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      resolve(false);
    };

    const cleanup = () => {
      modal.classList.remove('show');
      confirmBtn.removeEventListener('click', handleConfirm);
      cancelBtn.removeEventListener('click', handleCancel);
    };

    confirmBtn.addEventListener('click', handleConfirm);
    cancelBtn.addEventListener('click', handleCancel);
  });
}

async function updateProcesses() {
  try {
    const listContainer = document.getElementById('process-list');
    let processes = await invoke('get_processes', { sortBy: processSortBy, limit: 15 });
    
    if (processFilterQuery) {
      processes = processes.filter(p => 
        p.name.toLowerCase().includes(processFilterQuery.toLowerCase()) || 
        p.pid.toString().includes(processFilterQuery)
      );
    }
    
    // Display top 5 matches
    processes = processes.slice(0, 5);

    if (processes.length === 0) {
      listContainer.innerHTML = '<div class="process-item-loading">Tidak ada proses yang sesuai</div>';
      return;
    }

    listContainer.innerHTML = '';
    processes.forEach(proc => {
      const memMB = (proc.memory / (1024 * 1024)).toFixed(0);
      
      const item = document.createElement('div');
      item.className = 'process-item';
      
      const infoCol = document.createElement('div');
      infoCol.className = 'process-info-col';
      
      const nameSpan = document.createElement('span');
      nameSpan.className = 'process-name';
      nameSpan.title = proc.name;
      nameSpan.innerText = proc.name;
      
      const pidSpan = document.createElement('span');
      pidSpan.className = 'process-pid';
      pidSpan.innerText = `PID: ${proc.pid}`;
      
      infoCol.appendChild(nameSpan);
      infoCol.appendChild(pidSpan);
      
      const statsCol = document.createElement('div');
      statsCol.className = 'process-stats-col';
      
      const valSpan = document.createElement('span');
      if (processSortBy === 'cpu') {
        valSpan.className = 'process-val cpu-val';
        valSpan.innerText = `${proc.cpu.toFixed(1)}%`;
      } else {
        valSpan.className = 'process-val ram-val';
        valSpan.innerText = `${memMB} MB`;
      }
      
      const killBtn = document.createElement('button');
      killBtn.className = 'kill-btn';
      killBtn.innerHTML = `
        <svg class="kill-icon" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="22" y1="12" x2="18" y2="12"></line>
          <line x1="6" y1="12" x2="2" y2="12"></line>
          <line x1="12" y1="6" x2="12" y2="2"></line>
          <line x1="12" y1="22" x2="12" y2="18"></line>
        </svg>
      `;
      killBtn.title = `Kill ${proc.name}`;
      killBtn.addEventListener('click', async () => {
        const confirmKill = await showConfirmModal(proc.name, proc.pid);
        if (confirmKill) {
          try {
            await invoke('kill_process', { pid: proc.pid });
            item.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            item.style.opacity = '0';
            item.style.transform = 'scale(0.9) translateX(-10px)';
            setTimeout(updateProcesses, 300);
          } catch (err) {
            alert(`Gagal mematikan proses: ${err}`);
          }
        }
      });
      
      statsCol.appendChild(valSpan);
      statsCol.appendChild(killBtn);
      
      item.appendChild(infoCol);
      item.appendChild(statsCol);
      listContainer.appendChild(item);
    });
  } catch (error) {
    console.error('Error fetching processes:', error);
  }
}

async function updateMetrics() {
  if (isPaused) return;

  try {
    const metrics = await invoke('get_system_metrics');
    
    // Update Chart
    chart.data.datasets[0].data = [metrics.cpu, Math.max(0, 100 - metrics.cpu)];
    chart.data.datasets[1].data = [metrics.ram, Math.max(0, 100 - metrics.ram)];
    chart.update();

    // Update Label
    document.getElementById('val-cpu').innerText = `${metrics.cpu.toFixed(1)}%`;
    document.getElementById('val-ram').innerText = `${metrics.ram.toFixed(1)}%`;

    // Update RAM Capacity Text
    const usedMB = metrics.used_ram_mb || 0;
    const totalMB = metrics.total_ram_mb || 0;
    const ramCapElem = document.getElementById('ram-capacity');
    if (ramCapElem) {
      if (totalMB > 1024) {
        ramCapElem.innerText = `Memori: ${(usedMB / 1024).toFixed(1)} GB / ${(totalMB / 1024).toFixed(1)} GB`;
      } else {
        ramCapElem.innerText = `Memori: ${usedMB} MB / ${totalMB} MB`;
      }
    }

    // Update Center Text
    const centerVal = currentFocus === 'CPU' ? metrics.cpu : metrics.ram;
    document.querySelector('.center-text .value').innerText = `${centerVal.toFixed(0)}%`;
    
    // Update Processes
    await updateProcesses();
    
  } catch (error) {
    console.error('Error fetching system metrics:', error);
  }
}

async function setupAutostart() {
  try {
    const isAutostartEnabled = await invoke('plugin:autostart|is_enabled');
    if (!isAutostartEnabled) {
      await invoke('plugin:autostart|enable');
      console.log('Autostart berhasil diaktifkan secara otomatis!');
    }
  } catch (err) {
    console.error('Gagal mengatur autostart:', err);
  }
}

// Window control handlers
async function minimizeWindow() {
  try {
    if (window.__TAURI__ && window.__TAURI__.window && window.__TAURI__.window.getCurrentWindow) {
      await window.__TAURI__.window.getCurrentWindow().minimize();
    } else {
      await invoke('minimize_window');
    }
  } catch (err) {
    console.error('Minimize error:', err);
  }
}

async function closeWindow() {
  try {
    if (window.__TAURI__ && window.__TAURI__.window && window.__TAURI__.window.getCurrentWindow) {
      await window.__TAURI__.window.getCurrentWindow().close();
    } else {
      await invoke('close_window');
    }
  } catch (err) {
    console.error('Close error:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initChart();
  setupAutostart();
  
  // Window controls event binding
  const minBtn = document.getElementById('btn-minimize');
  if (minBtn) minBtn.addEventListener('click', minimizeWindow);

  const closeBtn = document.getElementById('btn-close');
  if (closeBtn) closeBtn.addEventListener('click', closeWindow);

  // Pause / Resume toggle
  const pauseBtn = document.getElementById('btn-pause-refresh');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      pauseBtn.classList.toggle('active', isPaused);
      pauseBtn.title = isPaused ? 'Lanjutkan Pemantauan' : 'Jeda Pemantauan';
    });
  }

  // Process search binding
  const searchInput = document.getElementById('process-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      processFilterQuery = e.target.value;
      updateProcesses();
    });
  }

  // Perbarui grafik & proses setiap 1 detik
  setInterval(updateMetrics, 1000);
  updateMetrics();

  // Tab interaction (CPU/RAM Global)
  document.getElementById('stat-cpu').addEventListener('click', () => {
    currentFocus = 'CPU';
    document.getElementById('stat-cpu').classList.add('active');
    document.getElementById('stat-ram').classList.remove('active');
    document.querySelector('.center-text .label').innerText = 'CPU';
  });

  document.getElementById('stat-ram').addEventListener('click', () => {
    currentFocus = 'RAM';
    document.getElementById('stat-ram').classList.add('active');
    document.getElementById('stat-cpu').classList.remove('active');
    document.querySelector('.center-text .label').innerText = 'RAM';
  });

  // Toggle filter proses teratas (CPU/RAM Toggle)
  const toggleCpuBtn = document.getElementById('toggle-cpu');
  const toggleRamBtn = document.getElementById('toggle-ram');

  toggleCpuBtn.addEventListener('click', () => {
    processSortBy = 'cpu';
    toggleCpuBtn.classList.add('active');
    toggleRamBtn.classList.remove('active');
    updateProcesses();
  });

  toggleRamBtn.addEventListener('click', () => {
    processSortBy = 'ram';
    toggleRamBtn.classList.add('active');
    toggleCpuBtn.classList.remove('active');
    updateProcesses();
  });
});

