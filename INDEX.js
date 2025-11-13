
// --- FETCH RFID LOGS ---
// --- Initialize Supabase ---
const SUPABASE_URL = "https://cowpzexbrjweypyxrsko.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvd3B6ZXhicmp3ZXlweXhyc2tvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5ODg2NDQsImV4cCI6MjA3NzU2NDY0NH0.BJeIBGylFZ9pQY8XON7OqLYePsSpgOoQO9_gwf-nnCo";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Fetch RFID Logs ---
async function fetchLogs() {
  try {
    const { data: logs, error } = await supabaseClient
      .from("rfid_logs")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(20);

    if (error) throw error;

    const tbody = document.getElementById("logs-body");
    tbody.innerHTML = "";

    logs.forEach(log => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${log.user_name || "Unknown"}</td>
        <td>${log.rfid_uid}</td>
        <td class="${log.status?.toLowerCase() === 'in' ? 'status-in' : 'status-out'}">${log.status}</td>
        <td class="timestamp">${new Date(log.timestamp).toLocaleString()}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Error fetching logs:", err);
  }
}

// --- Realtime updates ---
supabaseClient
  .channel("rfid_logs_changes")
  .on("postgres_changes", { event: "*", schema: "public", table: "rfid_logs" }, payload => {
    console.log("Realtime update:", payload);
    fetchLogs();
  })
  .subscribe();

// --- Auto refresh ---
setInterval(fetchLogs, 3000);
fetchLogs();
