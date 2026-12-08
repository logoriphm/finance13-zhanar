// 12-апта сандары
const BASE = { revenue: 500000, variable: 280000, other: 70000, ad: 30000 };
const VAR_RATE = BASE.variable / BASE.revenue; // өзгермелі шығын түсімнің үлесі (56%)
const fmt = n => Math.round(n).toLocaleString("ru-RU").replace(/\u00a0/g, " ") + " ₸";

function profit(revenue, ad) {
  return revenue - revenue * VAR_RATE - BASE.other - ad;
}

let chart = null;

function calculate() {
  const ad = Math.max(0, parseFloat(document.getElementById("ad").value) || 0);
  const g = parseFloat(document.getElementById("growth").value) || 0;

  const baseProfit = profit(BASE.revenue, BASE.ad);
  const newRev = BASE.revenue * (1 + g / 100);
  const newVar = newRev * VAR_RATE;
  const newProfit = profit(newRev, ad);

  const set = (id, v) => { document.getElementById(id).textContent = fmt(v); };
  set("b-rev", BASE.revenue); set("b-var", BASE.variable);
  set("b-oth", BASE.other); set("b-ad", BASE.ad); set("b-profit", baseProfit);
  set("n-rev", newRev); set("n-var", newVar);
  set("n-oth", BASE.other); set("n-ad", ad); set("n-profit", newProfit);
  const np = document.getElementById("n-profit");
  np.className = newProfit >= baseProfit ? "pos" : "neg";

  // Шекті өсім: жаңа жарнамамен нәтиже бастапқы нәтижеге тең болу үшін қажет түсім
  const margin = 1 - VAR_RATE;
  const needRev = (baseProfit + BASE.other + ad) / margin;
  const needGrowth = (needRev / BASE.revenue - 1) * 100;
  const th = document.getElementById("threshold");
  if (needGrowth <= 0) {
    th.textContent = "Түсім өспесе де, нәтиже бастапқыдан кем болмайды (ең аз қажетті өсім: 0%).";
  } else {
    th.textContent = "Бастапқы нәтижеге (" + fmt(baseProfit) + ") жету үшін түсімнің ең аз қажетті өсімі: " +
      needGrowth.toFixed(2) + "% (түсім ≈ " + fmt(needRev) + ").";
  }

  drawChart(baseProfit, newProfit);
}

function drawChart(baseProfit, newProfit) {
  const msg = document.getElementById("chart-msg");
  if (typeof Chart === "undefined") { msg.hidden = false; return; }
  msg.hidden = true;
  const data = [baseProfit, newProfit];
  if (chart) {
    chart.data.datasets[0].data = data;
    chart.update();
    return;
  }
  chart = new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: ["Бастапқы сценарий", "Жаңа сценарий"],
      datasets: [{ label: "Қаржылық нәтиже, ₸", data: data, backgroundColor: ["#8aa6d6", "#2455a4"] }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });
}

document.getElementById("calc").addEventListener("click", calculate);
document.getElementById("ad").addEventListener("input", calculate);
document.getElementById("growth").addEventListener("input", calculate);
calculate();

const st = document.getElementById("status");
function updateStatus() { st.textContent = navigator.onLine ? "Желі: онлайн" : "Желі: офлайн режим"; }
window.addEventListener("online", updateStatus);
window.addEventListener("offline", updateStatus);
updateStatus();
