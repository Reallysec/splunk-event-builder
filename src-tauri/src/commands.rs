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

// ─── HTTP client ──────────────────────────────────────────────────────────────

/// Certificates are only left unchecked when the user has turned verification off.
fn http_client(verify_ssl: bool, timeout_secs: u64) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .danger_accept_invalid_certs(!verify_ssl)
        .timeout(std::time::Duration::from_secs(timeout_secs))
        .build()
        .map_err(|e| e.to_string())
}

/// reqwest hides the TLS reason in the error's source chain, so include all of it.
fn describe_error(prefix: &str, err: reqwest::Error, verify_ssl: bool) -> String {
    let mut msg = format!("{}: {}", prefix, err);
    let mut source = std::error::Error::source(&err);
    while let Some(cause) = source {
        msg.push_str(&format!(": {}", cause));
        source = cause.source();
    }
    if verify_ssl && err.is_connect() && err.url().is_some_and(|u| u.scheme() == "https") {
        msg.push_str("。如果 Splunk 使用自签名证书，请将其 CA 加入系统信任，或在连接配置中关闭“验证 SSL 证书”");
    }
    msg
}

// ─── Commands ─────────────────────────────────────────────────────────────────

/// Test connectivity to Splunk REST API (port 8089)
#[tauri::command]
pub async fn test_splunk_connection(
    url: String,
    token: String,
    verify_ssl: bool,
) -> Result<ConnectionResult, String> {
    let client = http_client(verify_ssl, 10)?;

    let endpoint = format!("{}/services/server/info?output_mode=json", url.trim_end_matches('/'));

    let resp = client
        .get(&endpoint)
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| describe_error("连接失败", e, verify_ssl))?;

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

/// Test the HEC URL and token (port 8088) without indexing anything
#[tauri::command]
pub async fn test_hec_connection(url: String, token: String, verify_ssl: bool) -> Result<(), String> {
    let endpoint = format!("{}/services/collector/event", url.trim_end_matches('/'));
    let resp = http_client(verify_ssl, 10)?
        .post(&endpoint)
        .header("Authorization", format!("Splunk {}", token))
        .body("")
        .send()
        .await
        .map_err(|e| describe_error("连接失败", e, verify_ssl))?;

    let status = resp.status();
    let body = resp.text().await.unwrap_or_default();
    if accepts_token(&body) {
        Ok(())
    } else {
        Err(format!("HTTP {}: {}", status, body))
    }
}

/// HEC checks the token before the body, so an empty request with a valid token
/// is answered with code 5, "No data".
fn accepts_token(body: &str) -> bool {
    serde_json::from_str::<serde_json::Value>(body).is_ok_and(|v| v["code"] == 5)
}

/// Send a batch of events via HTTP Event Collector (port 8088)
#[tauri::command]
pub async fn send_hec_events(
    hec_url: String,
    hec_token: String,
    verify_ssl: bool,
    events: Vec<HecEvent>,
) -> Result<String, String> {
    let client = http_client(verify_ssl, 30)?;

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
        .map_err(|e| describe_error("HEC 发送失败", e, verify_ssl))?;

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

#[cfg(test)]
mod tests {
    use super::accepts_token;

    #[test]
    fn only_no_data_means_the_hec_token_is_accepted() {
        assert!(accepts_token(r#"{"text":"No data","code":5}"#));
        assert!(!accepts_token(r#"{"text":"Invalid token","code":4}"#));
        assert!(!accepts_token(r#"{"text":"Token disabled","code":1}"#));
        assert!(!accepts_token(r#"{"text":"Data channel is missing","code":10}"#));
        assert!(!accepts_token("<html>404 Not Found</html>"));
        assert!(!accepts_token(""));
    }
}
