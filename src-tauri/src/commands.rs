use serde::{Deserialize, Serialize};

// ─── Types ────────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct HecEvent {
    pub index: String,
    pub sourcetype: String,
    pub host: String,
    pub source: String,
    pub event: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ConnectionResult {
    pub success: bool,
    pub message: String,
    pub server_name: Option<String>,
    pub version: Option<String>,
}

// ─── Commands ─────────────────────────────────────────────────────────────────

/// Test connectivity to Splunk REST API (port 8089)
#[tauri::command]
pub async fn test_splunk_connection(url: String, token: String) -> Result<ConnectionResult, String> {
    let client = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let endpoint = format!("{}/services/server/info?output_mode=json", url.trim_end_matches('/'));

    let resp = client
        .get(&endpoint)
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| format!("连接失败: {}", e))?;

    if resp.status().is_success() {
        let body: serde_json::Value = resp.json().await.map_err(|e| e.to_string())?;
        let server_name = body["entry"][0]["content"]["serverName"]
            .as_str()
            .map(String::from);
        let version = body["entry"][0]["content"]["version"]
            .as_str()
            .map(String::from);
        Ok(ConnectionResult {
            success: true,
            message: "连接成功".into(),
            server_name,
            version,
        })
    } else {
        Err(format!("HTTP {}: 认证失败，请检查 Token", resp.status()))
    }
}

/// Send a batch of events via HTTP Event Collector (port 8088)
#[tauri::command]
pub async fn send_hec_events(
    hec_url: String,
    hec_token: String,
    events: Vec<HecEvent>,
) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .danger_accept_invalid_certs(true)
        .timeout(std::time::Duration::from_secs(30))
        .build()
        .map_err(|e| e.to_string())?;

    // HEC batch: newline-delimited JSON objects
    let batch = events
        .iter()
        .map(|e| serde_json::to_string(e).unwrap_or_default())
        .collect::<Vec<_>>()
        .join("\n");

    let endpoint = format!(
        "{}/services/collector/event",
        hec_url.trim_end_matches('/')
    );

    let resp = client
        .post(&endpoint)
        .header("Authorization", format!("Splunk {}", hec_token))
        .header("Content-Type", "application/json")
        .body(batch)
        .send()
        .await
        .map_err(|e| format!("HEC 发送失败: {}", e))?;

    if resp.status().is_success() {
        Ok(format!("已发送 {} 条事件", events.len()))
    } else {
        let status = resp.status();
        let body = resp.text().await.unwrap_or_default();
        Err(format!("HEC 错误 {}: {}", status, body))
    }
}

/// Read a file from disk (used to load local eventgen.conf)
#[tauri::command]
pub async fn read_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| format!("读取文件失败: {}", e))
}

/// Write content to a file (used to update local eventgen.conf)
#[tauri::command]
pub async fn write_file(path: String, content: String) -> Result<(), String> {
    std::fs::write(&path, content).map_err(|e| format!("写入文件失败: {}", e))
}
