// Mock data
const mockTokens = [
  {
    symbol: 'ETH',
    name: 'Ethereum',
    balance: 12.5432,
    price: 2845.67,
    change24h: 5.23,
    chain: 'Ethereum',
    icon: '⟠'
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    balance: 245.891,
    price: 98.45,
    change24h: -2.15,
    chain: 'Solana',
    icon: '◎'
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    balance: 45.2341,
    price: 312.89,
    change24h: 1.87,
    chain: 'BSC',
    icon: '◆'
  },
  {
    symbol: 'MATIC',
    name: 'Polygon',
    balance: 1523.456,
    price: 0.89,
    change24h: 3.45,
    chain: 'Polygon',
    icon: '⬡'
  },
  {
    symbol: 'ARB',
    name: 'Arbitrum',
    balance: 678.234,
    price: 1.23,
    change24h: -1.23,
    chain: 'Arbitrum',
    icon: '▲'
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    balance: 5000.00,
    price: 1.00,
    change24h: 0.01,
    chain: 'Ethereum',
    icon: '●'
  },
  {
    symbol: 'LINK',
    name: 'Chainlink',
    balance: 189.567,
    price: 14.56,
    change24h: 4.67,
    chain: 'Ethereum',
    icon: '⬢'
  }
];

const mockTransactions = [
  {
    type: 'receive',
    token: 'ETH',
    amount: 2.5,
    from: '0x742d...9c4a',
    to: '0x1a2b...3c4d',
    time: '2 minutes ago',
    chain: 'Ethereum'
  },
  {
    type: 'send',
    token: 'SOL',
    amount: 50.0,
    from: '0x1a2b...3c4d',
    to: '0x9f8e...7d6c',
    time: '15 minutes ago',
    chain: 'Solana'
  },
  {
    type: 'receive',
    token: 'USDC',
    amount: 1000.0,
    from: '0x5e4f...2a1b',
    to: '0x1a2b...3c4d',
    time: '1 hour ago',
    chain: 'Ethereum'
  },
  {
    type: 'send',
    token: 'BNB',
    amount: 5.5,
    from: '0x1a2b...3c4d',
    to: '0x8c7d...6e5f',
    time: '3 hours ago',
    chain: 'BSC'
  },
  {
    type: 'receive',
    token: 'MATIC',
    amount: 500.0,
    from: '0x4d3c...2b1a',
    to: '0x1a2b...3c4d',
    time: '5 hours ago',
    chain: 'Polygon'
  }
];

let currentFilter = 'All Chains';
let allTokens = [...mockTokens];

// Calculate portfolio totals
function calculatePortfolio(tokens) {
  const totalValue = tokens.reduce((sum, token) => sum + (token.balance * token.price), 0);
  const pnl24h = tokens.reduce((sum, token) => {
    const value = token.balance * token.price;
    const pnlAmount = value * (token.change24h / 100);
    return sum + pnlAmount;
  }, 0);
  const pnlPercent = (pnl24h / (totalValue - pnl24h)) * 100;
  
  return { totalValue, pnl24h, pnlPercent };
}

// Animate number counting
function animateValue(element, start, end, duration, prefix = '$', decimals = 2) {
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    const current = start + (end - start) * easeOutQuart(progress);
    const formatted = prefix + current.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    
    element.textContent = formatted;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

function easeOutQuart(x) {
  return 1 - Math.pow(1 - x, 4);
}

// Update portfolio summary
function updatePortfolioSummary() {
  const filteredTokens = currentFilter === 'All Chains' 
    ? allTokens 
    : allTokens.filter(t => t.chain === currentFilter);
  
  const { totalValue, pnl24h, pnlPercent } = calculatePortfolio(filteredTokens);
  
  const portfolioValueEl = document.getElementById('portfolioValue');
  const pnlValueEl = document.getElementById('pnlValue');
  const pnlPercentEl = document.getElementById('pnlPercent');
  
  animateValue(portfolioValueEl, 0, totalValue, 1200, '$', 2);
  
  const pnlSign = pnl24h >= 0 ? '+' : '';
  animateValue(pnlValueEl, 0, Math.abs(pnl24h), 1000, pnlSign + '$', 2);
  
  pnlValueEl.className = pnl24h >= 0 ? 'text-2xl font-semibold mono positive' : 'text-2xl font-semibold mono negative';
  pnlPercentEl.className = pnl24h >= 0 ? 'text-lg mono positive' : 'text-lg mono negative';
  pnlPercentEl.textContent = `(${pnlSign}${pnlPercent.toFixed(2)}%)`;
  
  document.getElementById('tokenCount').textContent = filteredTokens.length;
  
  const uniqueChains = new Set(filteredTokens.map(t => t.chain));
  document.getElementById('chainCount').textContent = uniqueChains.size;
}

// Render token table
function renderTokenTable() {
  const tbody = document.getElementById('tokenTableBody');
  const filteredTokens = currentFilter === 'All Chains' 
    ? allTokens 
    : allTokens.filter(t => t.chain === currentFilter);
  
  tbody.innerHTML = filteredTokens.map((token, index) => {
    const value = token.balance * token.price;
    const changeClass = token.change24h >= 0 ? 'positive' : 'negative';
    const changeSign = token.change24h >= 0 ? '+' : '';
    
    return `
      <tr class="token-row border-b border-white/5" style="animation-delay: ${index * 0.05}s">
        <td class="py-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center text-xl border border-emerald-500/30">
              ${token.icon}
            </div>
            <div>
              <div class="font-semibold">${token.symbol}</div>
              <div class="text-xs text-gray-500">${token.name}</div>
            </div>
          </div>
        </td>
        <td class="text-right py-4">
          <div class="font-semibold mono">${token.balance.toFixed(4)}</div>
          <div class="text-xs text-gray-500">${token.chain}</div>
        </td>
        <td class="text-right py-4 mono">$${token.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td class="text-right py-4 mono ${changeClass}">${changeSign}${token.change24h.toFixed(2)}%</td>
        <td class="text-right py-4 font-semibold mono">$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    `;
  }).join('');
}

// Render transaction history
function renderTransactions() {
  const list = document.getElementById('transactionList');
  
  const filteredTxs = currentFilter === 'All Chains'
    ? mockTransactions
    : mockTransactions.filter(tx => tx.chain === currentFilter);
  
  list.innerHTML = filteredTxs.map((tx, index) => {
    const isReceive = tx.type === 'receive';
    const icon = isReceive ? '↓' : '↑';
    const iconClass = isReceive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400';
    const typeText = isReceive ? 'Received' : 'Sent';
    
    return `
      <div class="glass p-4 rounded-xl flex items-center justify-between hover:bg-white/5 transition-all" style="animation-delay: ${index * 0.05}s">
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-full ${iconClass} flex items-center justify-center font-bold text-lg">
            ${icon}
          </div>
          <div>
            <div class="font-semibold">${typeText} ${tx.token}</div>
            <div class="text-sm text-gray-500 mono">
              ${tx.from} → ${tx.to}
            </div>
          </div>
        </div>
        <div class="text-right">
          <div class="font-semibold mono">${isReceive ? '+' : '-'}${tx.amount} ${tx.token}</div>
          <div class="text-xs text-gray-500">${tx.time}</div>
        </div>
      </div>
    `;
  }).join('');
}

// Create allocation donut chart
function createAllocationChart() {
  const filteredTokens = currentFilter === 'All Chains'
    ? allTokens
    : allTokens.filter(t => t.chain === currentFilter);
  
  const tokenValues = filteredTokens.map(token => ({
    symbol: token.symbol,
    value: token.balance * token.price,
    color: getTokenColor(token.symbol)
  }));
  
  tokenValues.sort((a, b) => b.value - a.value);
  const top5 = tokenValues.slice(0, 5);
  const othersValue = tokenValues.slice(5).reduce((sum, t) => sum + t.value, 0);
  
  if (othersValue > 0) {
    top5.push({ symbol: 'Others', value: othersValue, color: '#404040' });
  }
  
  const ctx = document.getElementById('allocationChart').getContext('2d');
  
  if (window.allocationChartInstance) {
    window.allocationChartInstance.destroy();
  }
  
  window.allocationChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: top5.map(t => t.symbol),
      datasets: [{
        data: top5.map(t => t.value),
        backgroundColor: top5.map(t => t.color),
        borderColor: '#0a0a0a',
        borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(20, 20, 20, 0.95)',
          titleColor: '#e5e5e5',
          bodyColor: '#10b981',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          padding: 12,
          bodyFont: {
            family: 'JetBrains Mono',
            size: 13
          },
          titleFont: {
            family: 'Inter',
            size: 12
          },
          callbacks: {
            label: function(context) {
              const value = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${percentage}%)`;
            }
          }
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 1000,
        easing: 'easeOutQuart'
      }
    }
  });
  
  // Update legend
  const legendEl = document.getElementById('chartLegend');
  const total = top5.reduce((sum, t) => sum + t.value, 0);
  
  legendEl.innerHTML = top5.map(token => {
    const percentage = ((token.value / total) * 100).toFixed(1);
    return `
      <div class="flex items-center justify-between text-sm">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full" style="background: ${token.color}"></div>
          <span class="text-gray-300">${token.symbol}</span>
        </div>
        <span class="mono font-medium">${percentage}%</span>
      </div>
    `;
  }).join('');
}

function getTokenColor(symbol) {
  const colors = {
    'ETH': '#627eea',
    'SOL': '#14f195',
    'BNB': '#f3ba2f',
    'MATIC': '#8247e5',
    'ARB': '#28a0f0',
    'USDC': '#2775ca',
    'LINK': '#375bd2'
  };
  return colors[symbol] || '#10b981';
}

// Chain filter functionality
function initializeChainFilters() {
  const filterButtons = document.querySelectorAll('.chain-pill');
  
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      currentFilter = button.textContent.trim();
      
      updatePortfolioSummary();
      renderTokenTable();
      renderTransactions();
      createAllocationChart();
    });
  });
}

// Update last sync time
function updateLastSync() {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  document.getElementById('lastSync').textContent = `${hours}:${minutes}`;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updatePortfolioSummary();
  renderTokenTable();
  renderTransactions();
  createAllocationChart();
  initializeChainFilters();
  updateLastSync();
  
  // Update sync time every minute
  setInterval(updateLastSync, 60000);
});