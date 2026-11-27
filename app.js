const products = {
  stocks: {
    title: 'Stocks', kind: 'Company shares', image: 'howToSelect.png',
    description: 'A stock represents a small ownership stake in a company. Its price can rise or fall as investors reassess what the company is worth.',
    guide: 'stocks'
  },
  funds: {
    title: 'Mutual funds', kind: 'Pooled investments', image: 'beginning.png',
    description: 'A mutual fund pools money from many investors and holds securities according to a stated objective. Funds vary in what they own, what they charge, and how much risk they take.',
    guide: 'funds'
  },
  deposits: {
    title: 'Fixed deposits', kind: 'Fixed term savings', image: 'fd.png',
    description: 'A fixed deposit earns interest at an agreed rate for a set term. Check when interest is paid and what happens if you withdraw early.'
  },
  us: {
    title: 'US stocks', kind: 'International shares', image: 'USStock.png',
    description: 'US stocks give investors exposure to companies listed in the United States. Exchange rates can change the value of those holdings when measured in rupees.',
    guide: 'diversity'
  },
  ipo: {
    title: 'IPOs', kind: 'Public offerings', image: 'IPO.svg',
    description: 'An initial public offering is when a company first offers shares to the public. The offering documents describe the business, its finances, and key risks.'
  },
  derivatives: {
    title: 'Futures & options', kind: 'Derivatives', image: 'Futuresoptions.svg',
    description: 'Futures and options are contracts whose value depends on another asset. Leverage can amplify gains and losses, and some positions can lose more than the initial amount put in.'
  }
};

const guides = {
  stocks: {
    title: 'How to evaluate a stock', topic: 'Stocks', image: 'howToSelect.png',
    paragraphs: [
      'Start with the business. Find out what the company sells, who its competitors are, and whether revenue and profit have changed over several years.',
      'Look at cash flow and debt alongside profit. Then compare the share price with measures such as earnings, keeping in mind that the price reflects expectations about the future.'
    ]
  },
  funds: {
    title: 'A beginner’s guide to funds', topic: 'Mutual funds', image: 'beginning.png',
    paragraphs: [
      'A mutual fund lets you hold a share of a pool of investments. Its objective explains which assets it can buy, such as company shares or bonds.',
      'The fund factsheet usually lists its holdings, expenses, benchmark, and risk level. A systematic investment plan, or SIP, schedules regular contributions. The fund’s holdings still determine how the investment behaves.'
    ]
  },
  diversity: {
    title: 'What diversification does', topic: 'Portfolio basics', image: 'Diversify.png',
    paragraphs: [
      'Diversification spreads your exposure across investments so the movement of a single holding has less effect on your portfolio.',
      'Check for overlap across funds and companies. Holdings with different names can still move together when they share similar sectors or markets. A diversified portfolio can still lose value.'
    ]
  }
};

const monthly = document.querySelector('#monthly');
const chart = document.querySelector('#chart');
const chartBars = Array.from({ length: 12 }, () => document.createElement('span'));
chart.append(...chartBars);
const formatRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
});

function updatePlanner() {
  const contribution = Number(monthly.value);
  const years = Number(document.querySelector('input[name="years"]:checked').value);
  const months = years * 12;
  const monthlyRate = 0.06 / 12;
  const balanceAt = month => contribution * Math.expm1(month * Math.log1p(monthlyRate)) / monthlyRate;
  const total = balanceAt(months);
  document.querySelector('#projected').value = formatRupees.format(total);
  document.querySelector('#monthly-label').value = formatRupees.format(contribution);
  monthly.setAttribute('aria-valuetext', formatRupees.format(contribution));
  document.querySelector('#chart-end').textContent = 'Year ' + years;
  chartBars.forEach((bar, index) => {
    const balance = balanceAt(months * (index + 1) / chartBars.length);
    bar.style.setProperty('--bar-height', balance / total * 100 + '%');
  });
}

monthly.addEventListener('input', updatePlanner);
document.querySelector('.periods').addEventListener('change', updatePlanner);
updatePlanner();

const productButtons = [...document.querySelectorAll('[data-product]')];
const productLink = document.querySelector('#product-link');
const productImage = document.querySelector('#product-image');
let selectedProduct = 'stocks';

function selectProduct(key) {
  selectedProduct = key;
  const product = products[key];
  productButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.product === key));
  });
  document.querySelector('#product-kind').textContent = product.kind;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-description').textContent = product.description;
  productImage.src = product.image;
  productImage.alt = '';
  productImage.classList.toggle('product-icon', product.image.endsWith('.svg'));
  productLink.textContent = product.guide ? 'Read the related guide' : 'Explore the learning guides';
}

productButtons.forEach(button => {
  button.addEventListener('click', () => selectProduct(button.dataset.product));
});
selectProduct(selectedProduct);

const guideDialog = document.querySelector('#guide-dialog');

function openGuide(key) {
  const guide = guides[key];
  document.querySelector('#guide-image').src = guide.image;
  document.querySelector('#guide-topic').textContent = guide.topic;
  document.querySelector('#guide-title').textContent = guide.title;
  const paragraphs = guide.paragraphs.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  });
  document.querySelector('#guide-body').replaceChildren(...paragraphs);
  guideDialog.showModal();
}

productLink.addEventListener('click', event => {
  const guide = products[selectedProduct].guide;
  if (guide) {
    event.preventDefault();
    openGuide(guide);
  }
});
document.querySelectorAll('[data-guide]').forEach(button => {
  button.addEventListener('click', () => openGuide(button.dataset.guide));
});

const searchDialog = document.querySelector('#search-dialog');
const searchInput = document.querySelector('#topic-search');
const searchResults = document.querySelector('#search-results');
const searchable = [
  ...Object.entries(products).map(([key, item]) => ({ key, item, type: 'Investment' })),
  ...Object.entries(guides).map(([key, item]) => ({ key, item, type: 'Guide' }))
];

function renderSearch() {
  const terms = searchInput.value.toLowerCase().trim().split(/\s+/u);
  const matches = searchable.filter(({ item, type }) => {
    const keywords = [item.title, item.kind, item.topic, type].join(' ').toLowerCase();
    return terms.every(term => keywords.includes(term));
  });

  if (!matches.length) {
    const feedback = document.createElement('p');
    feedback.setAttribute('role', 'status');
    feedback.textContent = 'No matching topics.';
    searchResults.replaceChildren(feedback);
    return;
  }

  searchResults.replaceChildren(...matches.map(({ key, item, type }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.title + ' · ' + type;
    button.addEventListener('click', () => {
      searchDialog.close();
      if (type === 'Guide') {
        openGuide(key);
        return;
      }
      selectProduct(key);
      productButtons.find(button => button.dataset.product === key).focus({ preventScroll: true });
      document.querySelector('#products').scrollIntoView();
    });
    return button;
  }));
}

function openSearch() {
  searchInput.value = '';
  renderSearch();
  searchDialog.showModal();
}

document.querySelector('#open-search').addEventListener('click', openSearch);
searchInput.addEventListener('input', renderSearch);
searchInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') searchResults.querySelector('button')?.click();
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    searchResults.querySelector('button')?.focus();
  }
});
document.addEventListener('keydown', event => {
  const typing = event.target instanceof HTMLElement &&
    (event.target.matches('input, textarea, select') || event.target.isContentEditable);
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !typing && !searchDialog.open && !guideDialog.open) {
    event.preventDefault();
    openSearch();
  }
});
