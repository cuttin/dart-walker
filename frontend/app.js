async function runForecast() {
  const source = document.getElementById("source").value.trim();
  const date = document.getElementById("forecast_date").value;

  if (!source || !date) {
    alert("Please fill all inputs.");
    return;
  }

  const loading = document.getElementById("loading");
  const results = document.getElementById("results");

  loading.classList.remove("hidden");
  results.innerHTML = "";

  try {
    const response = await fetch(`${window.DART_CONFIG.API_BASE_URL}/api/forecast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        iso: "ERCOT",
        source: source,
        forecast_date: date
      })
    });

    if (!response.ok) {
      throw new Error("API error");
    }

    const data = await response.json();
    renderResults(data);

  } catch (err) {
    results.innerHTML = `
      <p class="muted">
        Error running forecast. Please try again.
      </p>
    `;
  } finally {
    loading.classList.add("hidden");
  }
}

function renderResults(data) {
  const results = document.getElementById("results");

  let html = `
    <p><strong>Mean EV:</strong> $${data.summary.mean_ev.toFixed(2)}</p>
    <p><strong>Peak Hours:</strong> ${data.summary.peak_hours}</p>

    <table>
      <thead>
        <tr>
          <th>Hour</th>
          <th>DART Prob</th>
          <th>EV ($/MWh)</th>
          <th>Peak</th>
        </tr>
      </thead>
      <tbody>
  `;

  data.hours.forEach(h => {
    html += `
      <tr>
        <td>${h.hour}</td>
        <td>${h.dart_prob.toFixed(2)}</td>
        <td>${h.dart_ev.toFixed(2)}</td>
        <td>${h.is_peak ? "Yes" : "No"}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  results.innerHTML = html;
}